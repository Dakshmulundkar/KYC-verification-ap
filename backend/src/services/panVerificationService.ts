/**
 * PAN Verification Service
 * Handles PAN verification with NSDL mock API
 */

import axios from 'axios';

const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';

export interface PANVerificationResult {
  valid: boolean;
  status: string;
  name_match: boolean;
  dob_match: boolean;
  confidence: number;
  details: any;
}

export class PANVerificationService {
  
  /**
   * Verify PAN with NSDL
   */
  async verifyPAN(
    panNumber: string,
    name: string,
    dob?: string
  ): Promise<PANVerificationResult> {
    try {
      const response = await axios.post(
        `${PYTHON_SERVICE_URL}/api/government/pan/verify`,
        { pan_number: panNumber, name, dob },
        { timeout: 15000 }
      );
      
      return response.data;
    } catch (error: any) {
      console.error('PAN verification error:', error);
      throw new Error('Failed to verify PAN');
    }
  }
  
  /**
   * Check PAN-Aadhaar linkage
   */
  async checkPANAadhaarLink(
    panNumber: string,
    aadhaarNumber: string
  ): Promise<{ linked: boolean; message: string }> {
    try {
      const response = await axios.post(
        `${PYTHON_SERVICE_URL}/api/government/pan/check-aadhaar-link`,
        { pan_number: panNumber, aadhaar_number: aadhaarNumber },
        { timeout: 10000 }
      );
      
      return response.data;
    } catch (error: any) {
      console.error('PAN-Aadhaar link check error:', error);
      throw new Error('Failed to check PAN-Aadhaar linkage');
    }
  }
}
