/**
 * Verification Model for MongoDB
 * Stores verification results and check statuses
 */

import { ObjectId } from 'mongodb';

export type VerificationStatus = 'pending' | 'in_progress' | 'completed' | 'failed';
export type CheckStatus = 'pending' | 'in_progress' | 'completed' | 'failed';
export type IssueSeverity = 'low' | 'medium' | 'high';

export interface VerificationCheck {
  status: CheckStatus;
  confidence: number;
  started_at?: Date;
  completed_at?: Date;
  result: any; // Check-specific result data
}

export interface Issue {
  check_name: string;
  severity: IssueSeverity;
  message: string;
  suggestion: string;
}

export interface AuditEntry {
  timestamp: Date;
  event: string;
  details: any;
}

export interface Verification {
  _id?: ObjectId;
  verification_id: string;
  user_id: string;
  
  // Overall status
  status: VerificationStatus;
  overall_score: number;
  can_proceed: boolean;
  
  // Individual checks
  checks: {
    pan_verification: VerificationCheck;
    aadhaar_verification: VerificationCheck;
    name_matching: VerificationCheck;
    face_recognition: VerificationCheck;
    liveness_detection: VerificationCheck;
    dob_consistency: VerificationCheck;
    pan_aadhaar_link: VerificationCheck;
    address_verification: VerificationCheck;
    ckyc_check: VerificationCheck;
    aml_pep_screening: VerificationCheck;
    fraud_check: VerificationCheck;
  };
  
  // Timestamps
  started_at: Date;
  completed_at?: Date;
  duration_seconds?: number;
  
  // Issues detected
  issues: Issue[];
  
  // Audit trail
  audit_log: AuditEntry[];
}

export const VERIFICATION_COLLECTION = 'verifications';

// Index definitions for MongoDB
export const VERIFICATION_INDEXES = [
  { key: { user_id: 1 }, name: 'user_id_idx' },
  { key: { verification_id: 1 }, name: 'verification_id_idx', unique: true },
  { key: { status: 1 }, name: 'status_idx' },
  { key: { started_at: -1 }, name: 'started_at_idx' },
];
