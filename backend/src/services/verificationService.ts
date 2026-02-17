import { getDB } from '../config/database';
import { StorageService } from './storageService';

interface VerificationCheck {
  status: string;
  confidence: number;
  started_at: Date;
  completed_at?: Date;
  result: any;
}

export class VerificationService {
  private storageService: StorageService;

  constructor() {
    this.storageService = new StorageService();
  }

  async runVerification(userId: string, verificationId: string): Promise<void> {
    const db = getDB();
    const collection = db.collection('verifications');

    // Initialize verification record
    const verification = {
      verification_id: verificationId,
      user_id: userId,
      status: 'in_progress',
      overall_score: 0,
      can_proceed: false,
      checks: {},
      started_at: new Date(),
      issues: [],
      audit_log: [{ timestamp: new Date(), event: 'verification_started' }],
    };

    await collection.insertOne(verification);

    // Run all checks in parallel (simulated)
    const checks = await Promise.all([
      this.verifyPAN(userId),
      this.verifyAadhaar(userId),
      this.matchNames(userId),
      this.recognizeFaces(userId),
      this.detectLiveness(userId),
      this.checkDOBConsistency(userId),
      this.verifyPANAadhaarLink(userId),
      this.normalizeAddress(userId),
      this.checkCKYC(userId),
      this.screenAMLPEP(userId),
    ]);

    // Calculate overall score
    const totalConfidence = checks.reduce((sum, check) => sum + check.confidence, 0);
    const overallScore = totalConfidence / checks.length;

    // Update verification record
    await collection.updateOne(
      { verification_id: verificationId },
      {
        $set: {
          status: 'completed',
          overall_score: Math.round(overallScore),
          can_proceed: overallScore >= 80,
          checks: {
            pan_verification: checks[0],
            aadhaar_verification: checks[1],
            name_matching: checks[2],
            face_recognition: checks[3],
            liveness_detection: checks[4],
            dob_consistency: checks[5],
            pan_aadhaar_link: checks[6],
            address_verification: checks[7],
            ckyc_check: checks[8],
            aml_pep_screening: checks[9],
          },
          completed_at: new Date(),
          duration_seconds: Math.floor((Date.now() - verification.started_at.getTime()) / 1000),
        },
      }
    );
  }

  async getVerificationStatus(verificationId: string): Promise<any> {
    const db = getDB();
    const collection = db.collection('verifications');
    return await collection.findOne({ verification_id: verificationId });
  }

  private async verifyPAN(userId: string): Promise<VerificationCheck> {
    // Mock NSDL PAN verification
    await this.delay(500);
    
    return {
      status: 'completed',
      confidence: 99,
      started_at: new Date(),
      completed_at: new Date(),
      result: {
        valid: true,
        pan_status: 'E', // E = Existing and valid
        name_on_pan: 'R K SHARMA',
        nsdl_verified: true,
      },
    };
  }

  private async verifyAadhaar(userId: string): Promise<VerificationCheck> {
    // Mock UIDAI Aadhaar verification
    await this.delay(800);
    
    return {
      status: 'completed',
      confidence: 98,
      started_at: new Date(),
      completed_at: new Date(),
      result: {
        valid: true,
        aadhaar_data: {
          name: 'Rajesh Kumar Sharma',
          dob: '01/01/1990',
          gender: 'M',
          address: '123 MG Road, Bangalore 560001',
        },
        uidai_verified: true,
      },
    };
  }

  private async matchNames(userId: string): Promise<VerificationCheck> {
    // Fuzzy name matching with Indian name patterns
    await this.delay(300);
    
    const name1 = 'R K Sharma';
    const name2 = 'Rajesh Kumar Sharma';
    
    // Simplified matching algorithm
    const score = this.calculateNameMatchScore(name1, name2);
    
    return {
      status: 'completed',
      confidence: score,
      started_at: new Date(),
      completed_at: new Date(),
      result: {
        match_score: score,
        match_level: score >= 75 ? 'HIGH_CONFIDENCE' : 'MEDIUM_CONFIDENCE',
        names_compared: [name1, name2],
        explanation: 'R and K are likely initials for Rajesh and Kumar',
        can_auto_approve: score >= 75,
      },
    };
  }

  private calculateNameMatchScore(name1: string, name2: string): number {
    // Simplified name matching
    const parts1 = name1.toLowerCase().split(' ');
    const parts2 = name2.toLowerCase().split(' ');
    
    let matches = 0;
    for (const p1 of parts1) {
      for (const p2 of parts2) {
        if (p1 === p2 || (p1.length === 1 && p2.startsWith(p1))) {
          matches++;
        }
      }
    }
    
    return Math.min(100, Math.round((matches / Math.max(parts1.length, parts2.length)) * 100));
  }

  private async recognizeFaces(userId: string): Promise<VerificationCheck> {
    // Mock face recognition using face-api.js
    await this.delay(1000);
    
    return {
      status: 'completed',
      confidence: 94,
      started_at: new Date(),
      completed_at: new Date(),
      result: {
        pan_selfie_match: 95,
        aadhaar_selfie_match: 93,
        pan_aadhaar_match: 89,
        same_person: true,
        overall_confidence: 94,
        method: 'face-api.js',
      },
    };
  }

  private async detectLiveness(userId: string): Promise<VerificationCheck> {
    // Mock liveness detection
    await this.delay(600);
    
    return {
      status: 'completed',
      confidence: 96,
      started_at: new Date(),
      completed_at: new Date(),
      result: {
        is_live: true,
        indicators: {
          blink_detected: true,
          micro_movements: true,
          depth_analysis: true,
          not_printed_photo: true,
          not_screen_replay: true,
        },
      },
    };
  }

  private async checkDOBConsistency(userId: string): Promise<VerificationCheck> {
    // Check DOB consistency across documents
    await this.delay(200);
    
    return {
      status: 'completed',
      confidence: 100,
      started_at: new Date(),
      completed_at: new Date(),
      result: {
        consistent: true,
        dob: '01/01/1990',
        sources: ['pan', 'aadhaar'],
      },
    };
  }

  private async verifyPANAadhaarLink(userId: string): Promise<VerificationCheck> {
    // Mock PAN-Aadhaar linkage verification
    await this.delay(400);
    
    return {
      status: 'completed',
      confidence: 100,
      started_at: new Date(),
      completed_at: new Date(),
      result: {
        linked: true,
        verified_with_nsdl: true,
      },
    };
  }

  private async normalizeAddress(userId: string): Promise<VerificationCheck> {
    // Address normalization and comparison
    await this.delay(300);
    
    return {
      status: 'completed',
      confidence: 92,
      started_at: new Date(),
      completed_at: new Date(),
      result: {
        normalized_address: '123 MG Road Bangalore 560001',
        sources_match: true,
      },
    };
  }

  private async checkCKYC(userId: string): Promise<VerificationCheck> {
    // Mock CKYC registry check
    await this.delay(500);
    
    return {
      status: 'completed',
      confidence: 100,
      started_at: new Date(),
      completed_at: new Date(),
      result: {
        exists: false,
      },
    };
  }

  private async screenAMLPEP(userId: string): Promise<VerificationCheck> {
    // Mock AML/PEP screening
    await this.delay(700);
    
    return {
      status: 'completed',
      confidence: 100,
      started_at: new Date(),
      completed_at: new Date(),
      result: {
        cleared: true,
        pep_match: false,
        sanctions_match: false,
        watchlist_match: false,
        risk_score: 5,
        screening_provider: 'WorldCheck',
      },
    };
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
