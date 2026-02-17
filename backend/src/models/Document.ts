/**
 * Document Model for MongoDB
 * Stores document metadata and quality metrics
 */

import { ObjectId } from 'mongodb';

export interface QualityChecks {
  brightness: {
    passed: boolean;
    score: number;
  };
  blur: {
    passed: boolean;
    score: number;
  };
  corners: {
    passed: boolean;
    score: number;
  };
  text_readable: {
    passed: boolean;
    score: number;
  };
  rotation_angle: number;
}

export interface PANData {
  pan_number: string | null;
  name: string | null;
  dob: string | null;
  signature_detected: boolean;
}

export interface AadhaarData {
  aadhaar_number: string | null;
  name: string | null;
  dob: string | null;
  gender: string | null;
  address: string | null;
}

export type ExtractedData = PANData | AadhaarData | null;

export type DocumentType = 
  | 'pan' 
  | 'aadhaar_front' 
  | 'aadhaar_back' 
  | 'selfie' 
  | 'signature' 
  | 'income_proof' 
  | 'employment_letter'
  | 'bank_statement';

export type DocumentStatus = 'uploaded' | 'processing' | 'validated' | 'rejected';

export interface Document {
  _id?: ObjectId;
  document_id: string;
  user_id: string;
  document_type: DocumentType;
  
  // File storage
  file_path: string;
  encrypted_file_path: string;
  encryption_key_id: string;
  
  // Quality metrics
  quality_score: number;
  quality_checks: QualityChecks;
  issues: string[];
  can_proceed: boolean;
  
  // OCR extracted data
  extracted_data: ExtractedData;
  ocr_confidence: number;
  ocr_engine: string;
  
  // Status
  status: DocumentStatus;
  
  // Metadata
  uploaded_at: Date;
  validated_at?: Date;
  file_size: number;
  mime_type: string;
  dimensions: {
    width: number;
    height: number;
  };
  
  // Offline mode
  synced: boolean;
  sync_attempts: number;
  last_sync_at?: Date;
}

export const DOCUMENT_COLLECTION = 'documents';

// Index definitions for MongoDB
export const DOCUMENT_INDEXES = [
  { key: { user_id: 1 }, name: 'user_id_idx' },
  { key: { document_id: 1 }, name: 'document_id_idx', unique: true },
  { key: { document_type: 1 }, name: 'document_type_idx' },
  { key: { status: 1 }, name: 'status_idx' },
  { key: { user_id: 1, document_type: 1 }, name: 'user_document_type_idx' },
  { key: { uploaded_at: -1 }, name: 'uploaded_at_idx' },
];
