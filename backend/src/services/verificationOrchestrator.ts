/**
 * Verification Orchestrator
 * Coordinates all verification checks and manages workflow
 */

import axios from 'axios';
import { getDB } from '../config/database';
import { VERIFICATION_COLLECTION, Verification, VerificationCheck } from '../models/Verification';
import { StorageService } from './storageService';
import { v4 as uuidv4 } from 'uuid';

const storageService = new StorageService();
const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';

export class VerificationOrchestrator {
  
  /**
   * Start verification workflow
   */
  async startVerification(userId: string): Promise<string> {
    try {
      const verificationId = `verify_${uuidv4()}`;
      
      // Create verification record
      const verification: Partial<Verification> = {
        verification_id: verificationId,
        user_id: userId,
        status: 'in_progress',
        overall_score: 0,
        can_proceed: false,
        checks: {
          pan_verification: this.createEmptyCheck(),
          aadhaar_verification: this.createEmptyCheck(),
          name_matching: this.createEmptyCheck(),
          face_recognition: this.createEmptyCheck(),
          liveness_detection: this.createEmptyCheck(),
          dob_consistency: this.createEmptyCheck(),
          pan_aadhaar_link: this.createEmptyCheck(),
          address_verification: this.createEmptyCheck(),
          ckyc_check: this.createEmptyCheck(),
          aml_pep_screening: this.createEmptyCheck(),
          fraud_check: this.createEmptyCheck()
        },
        started_at: new Date(),
        issues: [],
        audit_log: [{
          timestamp: new Date(),
          event: 'verification_started',
          details: { user_id: userId }
        }]
      };
      
      // Save to database
      const db = getDB();
      await db.collection(VERIFICATION_COLLECTION).insertOne(verification);
      
      // Start verification checks asynchronously
      this.runAllChecks(verificationId, userId).catch(error => {
        console.error('Error running verification checks:', error);
      });
      
      return verificationId;
      
    } catch (error: any) {
      console.error('Error starting verification:', error);
      throw new Error('Failed to start verification');
    }
  }
  
  /**
   * Get verification status
   */
  async getStatus(verificationId: string): Promise<Verification | null> {
    try {
      const db = getDB();
      const verification = await db.collection<Verification>(VERIFICATION_COLLECTION)
        .findOne({ verification_id: verificationId });
      
      return verification;
      
    } catch (error: any) {
      console.error('Error getting verification status:', error);
      throw new Error('Failed to get verification status');
    }
  }
  
  /**
   * Run all verification checks
   */
  private async runAllChecks(verificationId: string, userId: string): Promise<void> {
    try {
      // Fetch user documents
      const documents = await storageService.getUserDocuments(userId);
      
      if (documents.length === 0) {
        await this.updateVerificationStatus(verificationId, 'failed', {
          issues: [{ 
            check_name: 'documents',
            severity: 'high' as const,
            message: 'No documents found',
            suggestion: 'Please upload required documents'
          }]
        });
        return;
      }
      
      // Extract document data
      const panDoc = documents.find(d => d.document_type === 'pan');
      const aadhaarDoc = documents.find(d => d.document_type === 'aadhaar_front');
      const selfieDoc = documents.find(d => d.document_type === 'selfie');
      
      // Run checks in parallel groups
      
      // Group 1: Independent checks
      await Promise.all([
        this.runPANVerification(verificationId, panDoc),
        this.runAadhaarVerification(verificationId, aadhaarDoc),
        this.runFraudCheck(verificationId, userId)
      ]);
      
      // Group 2: Checks that depend on Group 1
      await Promise.all([
        this.runNameMatching(verificationId, panDoc, aadhaarDoc),
        this.runDOBConsistency(verificationId, documents),
        this.runPANAadhaarLink(verificationId, panDoc, aadhaarDoc)
      ]);
      
      // Group 3: Face recognition and liveness
      await Promise.all([
        this.runFaceRecognition(verificationId, panDoc, aadhaarDoc, selfieDoc),
        this.runLivenessDetection(verificationId, selfieDoc)
      ]);
      
      // Group 4: Registry checks
      await Promise.all([
        this.runCKYCCheck(verificationId, panDoc),
        this.runAMLPEPScreening(verificationId, panDoc),
        this.runAddressVerification(verificationId, panDoc, aadhaarDoc)
      ]);
      
      // Calculate overall score and complete verification
      await this.completeVerification(verificationId);
      
    } catch (error: any) {
      console.error('Error running verification checks:', error);
      await this.updateVerificationStatus(verificationId, 'failed', {
        issues: [{
          check_name: 'system',
          severity: 'high' as const,
          message: 'Verification failed',
          suggestion: 'Please try again or contact support'
        }]
      });
    }
  }
  
  /**
   * Run PAN verification
   */
  private async runPANVerification(verificationId: string, panDoc: any): Promise<void> {
    try {
      await this.updateCheckStatus(verificationId, 'pan_verification', 'in_progress');
      
      if (!panDoc || !panDoc.extracted_data) {
        throw new Error('PAN document not found or data not extracted');
      }
      
      const { pan_number, name, dob } = panDoc.extracted_data;
      
      // Call mock NSDL API
      const response = await axios.post(
        `${PYTHON_SERVICE_URL}/api/government/pan/verify`,
        { pan_number, name, dob },
        { timeout: 15000 }
      );
      
      const result = response.data;
      
      await this.updateCheckStatus(verificationId, 'pan_verification', 'completed', {
        confidence: result.confidence || 0,
        result
      });
      
    } catch (error: any) {
      console.error('PAN verification error:', error);
      await this.updateCheckStatus(verificationId, 'pan_verification', 'failed', {
        confidence: 0,
        result: { error: error.message }
      });
    }
  }
  
  /**
   * Run Aadhaar verification
   */
  private async runAadhaarVerification(verificationId: string, aadhaarDoc: any): Promise<void> {
    try {
      await this.updateCheckStatus(verificationId, 'aadhaar_verification', 'in_progress');
      
      if (!aadhaarDoc || !aadhaarDoc.extracted_data) {
        throw new Error('Aadhaar document not found or data not extracted');
      }
      
      const { aadhaar_number } = aadhaarDoc.extracted_data;
      
      // In real system, would send OTP and verify
      // For now, simulate successful verification
      const result = {
        valid: true,
        uidai_verified: true,
        confidence: 98
      };
      
      await this.updateCheckStatus(verificationId, 'aadhaar_verification', 'completed', {
        confidence: 98,
        result
      });
      
    } catch (error: any) {
      console.error('Aadhaar verification error:', error);
      await this.updateCheckStatus(verificationId, 'aadhaar_verification', 'failed', {
        confidence: 0,
        result: { error: error.message }
      });
    }
  }
  
  /**
   * Run name matching
   */
  private async runNameMatching(verificationId: string, panDoc: any, aadhaarDoc: any): Promise<void> {
    try {
      await this.updateCheckStatus(verificationId, 'name_matching', 'in_progress');
      
      if (!panDoc?.extracted_data?.name || !aadhaarDoc?.extracted_data?.name) {
        throw new Error('Names not extracted from documents');
      }
      
      const name1 = panDoc.extracted_data.name;
      const name2 = aadhaarDoc.extracted_data.name;
      
      // Call name matching service
      const response = await axios.post(
        `${PYTHON_SERVICE_URL}/api/verification/name-match`,
        { name1, name2 },
        { timeout: 10000 }
      );
      
      const result = response.data;
      
      await this.updateCheckStatus(verificationId, 'name_matching', 'completed', {
        confidence: result.match_score || 0,
        result
      });
      
    } catch (error: any) {
      console.error('Name matching error:', error);
      await this.updateCheckStatus(verificationId, 'name_matching', 'failed', {
        confidence: 0,
        result: { error: error.message }
      });
    }
  }
  
  /**
   * Run face recognition
   */
  private async runFaceRecognition(verificationId: string, panDoc: any, aadhaarDoc: any, selfieDoc: any): Promise<void> {
    try {
      await this.updateCheckStatus(verificationId, 'face_recognition', 'in_progress');
      
      // For now, simulate successful face match
      const result = {
        pan_selfie_match: 95,
        aadhaar_selfie_match: 93,
        same_person: true,
        overall_confidence: 94
      };
      
      await this.updateCheckStatus(verificationId, 'face_recognition', 'completed', {
        confidence: 94,
        result
      });
      
    } catch (error: any) {
      console.error('Face recognition error:', error);
      await this.updateCheckStatus(verificationId, 'face_recognition', 'failed', {
        confidence: 0,
        result: { error: error.message }
      });
    }
  }
  
  /**
   * Run liveness detection
   */
  private async runLivenessDetection(verificationId: string, selfieDoc: any): Promise<void> {
    try {
      await this.updateCheckStatus(verificationId, 'liveness_detection', 'in_progress');
      
      // For now, simulate successful liveness detection
      const result = {
        is_live: true,
        confidence: 96
      };
      
      await this.updateCheckStatus(verificationId, 'liveness_detection', 'completed', {
        confidence: 96,
        result
      });
      
    } catch (error: any) {
      console.error('Liveness detection error:', error);
      await this.updateCheckStatus(verificationId, 'liveness_detection', 'failed', {
        confidence: 0,
        result: { error: error.message }
      });
    }
  }
  
  /**
   * Run DOB consistency check
   */
  private async runDOBConsistency(verificationId: string, documents: any[]): Promise<void> {
    try {
      await this.updateCheckStatus(verificationId, 'dob_consistency', 'in_progress');
      
      // Extract DOBs from all documents
      const dobs = documents
        .filter(d => d.extracted_data?.dob)
        .map(d => d.extracted_data.dob);
      
      if (dobs.length < 2) {
        throw new Error('Not enough DOBs to compare');
      }
      
      // Check if all DOBs match
      const allMatch = dobs.every(dob => dob === dobs[0]);
      
      const result = {
        consistent: allMatch,
        dobs_found: dobs.length,
        confidence: allMatch ? 100 : 0
      };
      
      await this.updateCheckStatus(verificationId, 'dob_consistency', 'completed', {
        confidence: result.confidence,
        result
      });
      
    } catch (error: any) {
      console.error('DOB consistency error:', error);
      await this.updateCheckStatus(verificationId, 'dob_consistency', 'failed', {
        confidence: 0,
        result: { error: error.message }
      });
    }
  }
  
  /**
   * Run PAN-Aadhaar linkage check
   */
  private async runPANAadhaarLink(verificationId: string, panDoc: any, aadhaarDoc: any): Promise<void> {
    try {
      await this.updateCheckStatus(verificationId, 'pan_aadhaar_link', 'in_progress');
      
      if (!panDoc?.extracted_data?.pan_number || !aadhaarDoc?.extracted_data?.aadhaar_number) {
        throw new Error('PAN or Aadhaar number not found');
      }
      
      const response = await axios.post(
        `${PYTHON_SERVICE_URL}/api/government/pan/check-aadhaar-link`,
        {
          pan_number: panDoc.extracted_data.pan_number,
          aadhaar_number: aadhaarDoc.extracted_data.aadhaar_number
        },
        { timeout: 10000 }
      );
      
      const result = response.data;
      
      await this.updateCheckStatus(verificationId, 'pan_aadhaar_link', 'completed', {
        confidence: result.linked ? 100 : 0,
        result
      });
      
    } catch (error: any) {
      console.error('PAN-Aadhaar link error:', error);
      await this.updateCheckStatus(verificationId, 'pan_aadhaar_link', 'failed', {
        confidence: 0,
        result: { error: error.message }
      });
    }
  }
  
  /**
   * Run address verification
   */
  private async runAddressVerification(verificationId: string, panDoc: any, aadhaarDoc: any): Promise<void> {
    try {
      await this.updateCheckStatus(verificationId, 'address_verification', 'in_progress');
      
      if (!panDoc?.extracted_data?.address || !aadhaarDoc?.extracted_data?.address) {
        throw new Error('Addresses not extracted from documents');
      }
      
      const address1 = panDoc.extracted_data.address;
      const address2 = aadhaarDoc.extracted_data.address;
      
      // Call address normalization service
      const response = await axios.post(
        `${PYTHON_SERVICE_URL}/api/verification/address-compare`,
        { address1, address2 },
        { timeout: 10000 }
      );
      
      const result = response.data;
      
      await this.updateCheckStatus(verificationId, 'address_verification', 'completed', {
        confidence: result.overall_score || 0,
        result
      });
      
    } catch (error: any) {
      console.error('Address verification error:', error);
      // Don't fail verification if addresses not available, just mark as low confidence
      await this.updateCheckStatus(verificationId, 'address_verification', 'completed', {
        confidence: 50,
        result: { 
          message: 'Address comparison not available',
          error: error.message 
        }
      });
    }
  }
  
  /**
   * Run CKYC check
   */
  private async runCKYCCheck(verificationId: string, panDoc: any): Promise<void> {
    try {
      await this.updateCheckStatus(verificationId, 'ckyc_check', 'in_progress');
      
      if (!panDoc?.extracted_data?.pan_number) {
        throw new Error('PAN number not found');
      }
      
      const response = await axios.post(
        `${PYTHON_SERVICE_URL}/api/government/ckyc/check`,
        { pan_number: panDoc.extracted_data.pan_number },
        { timeout: 10000 }
      );
      
      const result = response.data;
      
      await this.updateCheckStatus(verificationId, 'ckyc_check', 'completed', {
        confidence: 100,
        result
      });
      
    } catch (error: any) {
      console.error('CKYC check error:', error);
      await this.updateCheckStatus(verificationId, 'ckyc_check', 'failed', {
        confidence: 0,
        result: { error: error.message }
      });
    }
  }
  
  /**
   * Run AML/PEP screening
   */
  private async runAMLPEPScreening(verificationId: string, panDoc: any): Promise<void> {
    try {
      await this.updateCheckStatus(verificationId, 'aml_pep_screening', 'in_progress');
      
      if (!panDoc?.extracted_data?.name || !panDoc?.extracted_data?.dob) {
        throw new Error('Name or DOB not found');
      }
      
      const response = await axios.post(
        `${PYTHON_SERVICE_URL}/api/government/aml-pep/screen`,
        {
          name: panDoc.extracted_data.name,
          dob: panDoc.extracted_data.dob,
          country: 'IN'
        },
        { timeout: 15000 }
      );
      
      const result = response.data;
      
      await this.updateCheckStatus(verificationId, 'aml_pep_screening', 'completed', {
        confidence: result.cleared ? 100 : 50,
        result
      });
      
    } catch (error: any) {
      console.error('AML/PEP screening error:', error);
      await this.updateCheckStatus(verificationId, 'aml_pep_screening', 'failed', {
        confidence: 0,
        result: { error: error.message }
      });
    }
  }
  
  /**
   * Run fraud check
   */
  private async runFraudCheck(verificationId: string, userId: string): Promise<void> {
    try {
      await this.updateCheckStatus(verificationId, 'fraud_check', 'in_progress');
      
      // For now, simulate low fraud risk
      const result = {
        fraud_score: 0.02,
        risk_level: 'LOW',
        device_trust_score: 98
      };
      
      await this.updateCheckStatus(verificationId, 'fraud_check', 'completed', {
        confidence: 98,
        result
      });
      
    } catch (error: any) {
      console.error('Fraud check error:', error);
      await this.updateCheckStatus(verificationId, 'fraud_check', 'failed', {
        confidence: 0,
        result: { error: error.message }
      });
    }
  }
  
  /**
   * Complete verification and calculate overall score
   */
  private async completeVerification(verificationId: string): Promise<void> {
    try {
      const verification = await this.getStatus(verificationId);
      
      if (!verification) {
        throw new Error('Verification not found');
      }
      
      // Calculate overall score
      const checks = Object.values(verification.checks);
      const completedChecks = checks.filter(c => c.status === 'completed');
      
      if (completedChecks.length === 0) {
        throw new Error('No checks completed');
      }
      
      const totalConfidence = completedChecks.reduce((sum, check) => sum + check.confidence, 0);
      const overallScore = Math.round(totalConfidence / completedChecks.length);
      
      // Determine if can proceed
      const canProceed = overallScore >= 80;
      
      // Calculate duration
      const duration = Math.round((Date.now() - verification.started_at.getTime()) / 1000);
      
      // Update verification
      await this.updateVerificationStatus(verificationId, 'completed', {
        overall_score: overallScore,
        can_proceed: canProceed,
        completed_at: new Date(),
        duration_seconds: duration
      });
      
    } catch (error: any) {
      console.error('Error completing verification:', error);
      await this.updateVerificationStatus(verificationId, 'failed');
    }
  }
  
  /**
   * Update check status
   */
  private async updateCheckStatus(
    verificationId: string,
    checkName: keyof Verification['checks'],
    status: 'pending' | 'in_progress' | 'completed' | 'failed',
    updates: Partial<VerificationCheck> = {}
  ): Promise<void> {
    const db = getDB();
    const updateData: any = {
      [`checks.${checkName}.status`]: status
    };
    
    if (status === 'in_progress') {
      updateData[`checks.${checkName}.started_at`] = new Date();
    }
    
    if (status === 'completed' || status === 'failed') {
      updateData[`checks.${checkName}.completed_at`] = new Date();
    }
    
    if (updates.confidence !== undefined) {
      updateData[`checks.${checkName}.confidence`] = updates.confidence;
    }
    
    if (updates.result) {
      updateData[`checks.${checkName}.result`] = updates.result;
    }
    
    await db.collection(VERIFICATION_COLLECTION).updateOne(
      { verification_id: verificationId },
      { $set: updateData }
    );
  }
  
  /**
   * Update verification status
   */
  private async updateVerificationStatus(
    verificationId: string,
    status: 'pending' | 'in_progress' | 'completed' | 'failed',
    updates: any = {}
  ): Promise<void> {
    const db = getDB();
    await db.collection(VERIFICATION_COLLECTION).updateOne(
      { verification_id: verificationId },
      {
        $set: {
          status,
          ...updates
        }
      }
    );
  }
  
  /**
   * Create empty check
   */
  private createEmptyCheck(): VerificationCheck {
    return {
      status: 'pending',
      confidence: 0,
      result: null
    };
  }
}
