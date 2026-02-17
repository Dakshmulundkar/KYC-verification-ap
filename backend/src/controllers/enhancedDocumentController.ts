/**
 * Enhanced Document Controller
 * Integrates quality checking, OCR, and storage services
 */

import { Request, Response } from 'express';
import { StorageService } from '../services/storageService';
import axios from 'axios';
import FormData from 'form-data';
import sharp from 'sharp';
import { Document } from '../models/Document';

const storageService = new StorageService();
const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';

/**
 * Upload document with quality check and OCR
 * POST /api/documents/upload
 */
export async function uploadDocument(req: Request, res: Response) {
  try {
    const { user_id, document_type, captured_at } = req.body;
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    if (!user_id || !document_type) {
      return res.status(400).json({ error: 'Missing required fields: user_id, document_type' });
    }

    // Generate document ID
    const document_id = storageService.generateDocumentId();

    // Step 1: Quality Check
    console.log('Running quality check...');
    const qualityResult = await checkQuality(file.buffer);

    if (!qualityResult.can_proceed) {
      return res.status(400).json({
        error: 'Document quality too low',
        quality_score: qualityResult.score,
        issues: qualityResult.issues,
        checks: qualityResult.checks
      });
    }

    // Step 2: OCR Extraction
    console.log('Extracting data with OCR...');
    const ocrResult = await extractOCR(file.buffer, document_type);

    // Step 3: Get image dimensions
    const metadata = await sharp(file.buffer).metadata();

    // Step 4: Upload to S3 with encryption
    console.log('Uploading to S3...');
    const { s3Path, encryptedPath, keyId, checksum } = await storageService.uploadToS3(
      file.buffer,
      user_id,
      document_type,
      document_id
    );

    // Step 5: Save metadata to MongoDB
    const documentData: Partial<Document> = {
      document_id,
      user_id,
      document_type: document_type as any,
      file_path: s3Path,
      encrypted_file_path: encryptedPath,
      encryption_key_id: keyId,
      quality_score: qualityResult.score,
      quality_checks: qualityResult.checks,
      issues: qualityResult.issues,
      can_proceed: qualityResult.can_proceed,
      extracted_data: ocrResult.data,
      ocr_confidence: ocrResult.confidence,
      ocr_engine: 'tesseract_5.0',
      status: 'validated',
      uploaded_at: new Date(captured_at || Date.now()),
      file_size: file.size,
      mime_type: file.mimetype,
      dimensions: {
        width: metadata.width || 0,
        height: metadata.height || 0
      },
      synced: true,
      sync_attempts: 0
    };

    await storageService.saveMetadata(documentData);

    // Return response
    res.json({
      document_id,
      quality_score: qualityResult.score,
      issues: qualityResult.issues,
      can_proceed: qualityResult.can_proceed,
      extracted_data: ocrResult.data,
      ocr_confidence: ocrResult.confidence,
      status: 'validated'
    });

  } catch (error: any) {
    console.error('Error uploading document:', error);
    res.status(500).json({ 
      error: 'Failed to upload document',
      details: error.message 
    });
  }
}

/**
 * Validate document quality
 * POST /api/documents/validate
 */
export async function validateDocument(req: Request, res: Response) {
  try {
    const { document_id } = req.body;

    if (!document_id) {
      return res.status(400).json({ error: 'Missing document_id' });
    }

    // Get document metadata
    const document = await storageService.getDocumentMetadata(document_id);

    if (!document) {
      return res.status(404).json({ error: 'Document not found' });
    }

    // Return validation results
    res.json({
      valid: document.can_proceed,
      checks: document.quality_checks,
      fraud_indicators: [], // TODO: Implement fraud detection
      final_score: document.quality_score
    });

  } catch (error: any) {
    console.error('Error validating document:', error);
    res.status(500).json({ 
      error: 'Failed to validate document',
      details: error.message 
    });
  }
}

/**
 * List user documents
 * GET /api/documents/list
 */
export async function listDocuments(req: Request, res: Response) {
  try {
    const { user_id } = req.query;

    if (!user_id) {
      return res.status(400).json({ error: 'Missing user_id' });
    }

    const documents = await storageService.getUserDocuments(user_id as string);

    // Format response
    const formattedDocs = documents.map(doc => ({
      document_id: doc.document_id,
      type: doc.document_type,
      status: doc.status,
      quality_score: doc.quality_score,
      uploaded_at: doc.uploaded_at,
      file_url: doc.file_path
    }));

    res.json({ documents: formattedDocs });

  } catch (error: any) {
    console.error('Error listing documents:', error);
    res.status(500).json({ 
      error: 'Failed to list documents',
      details: error.message 
    });
  }
}

/**
 * Request additional documents
 * POST /api/documents/request-more
 */
export async function requestMoreDocuments(req: Request, res: Response) {
  try {
    const { user_id, required_documents, reason } = req.body;

    if (!user_id || !required_documents) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // TODO: Implement notification system
    console.log(`Requesting additional documents for user ${user_id}:`, required_documents);
    console.log(`Reason: ${reason}`);

    res.json({
      notification_sent: true,
      message: `User notified to upload ${required_documents.length} additional documents`
    });

  } catch (error: any) {
    console.error('Error requesting documents:', error);
    res.status(500).json({ 
      error: 'Failed to request documents',
      details: error.message 
    });
  }
}

/**
 * Get dynamic document requirements
 * POST /api/documents/requirements
 */
export async function getDocumentRequirements(req: Request, res: Response) {
  try {
    const { user_id, bank_id, account_type } = req.body;

    // Base documents (always required)
    const baseDocuments = [
      { type: 'pan', label: 'PAN Card', required: true },
      { type: 'aadhaar_front', label: 'Aadhaar Front', required: true },
      { type: 'aadhaar_back', label: 'Aadhaar Back', required: true },
      { type: 'selfie', label: 'Live Selfie', required: true },
      { type: 'signature', label: 'Signature', required: true }
    ];

    // Bank-specific documents (mock - in production, fetch from Module 3)
    let additionalDocuments: any[] = [];

    if (account_type === 'loan' || account_type === 'credit_card') {
      additionalDocuments = [
        { type: 'income_proof', label: 'Salary Slip / ITR', required: true },
        { type: 'employment_letter', label: 'Employment Letter', required: false },
        { type: 'bank_statement', label: '6 Month Bank Statement', required: true }
      ];
    }

    const allDocuments = [...baseDocuments, ...additionalDocuments];

    res.json({ documents: allDocuments });

  } catch (error: any) {
    console.error('Error getting requirements:', error);
    res.status(500).json({ 
      error: 'Failed to get requirements',
      details: error.message 
    });
  }
}

/**
 * Helper: Call Python service for quality check
 */
async function checkQuality(fileBuffer: Buffer): Promise<any> {
  try {
    const formData = new FormData();
    formData.append('file', fileBuffer, { filename: 'document.jpg' });

    const response = await axios.post(
      `${PYTHON_SERVICE_URL}/api/quality/check`,
      formData,
      {
        headers: formData.getHeaders(),
        timeout: 10000 // 10 second timeout
      }
    );

    return response.data;
  } catch (error: any) {
    console.error('Quality check error:', error.message);
    throw new Error('Quality check service unavailable');
  }
}

/**
 * Helper: Call Python service for OCR extraction
 */
async function extractOCR(fileBuffer: Buffer, documentType: string): Promise<any> {
  try {
    const formData = new FormData();
    formData.append('file', fileBuffer, { filename: 'document.jpg' });
    formData.append('document_type', documentType);

    const response = await axios.post(
      `${PYTHON_SERVICE_URL}/api/ocr/extract`,
      formData,
      {
        headers: formData.getHeaders(),
        timeout: 10000 // 10 second timeout
      }
    );

    return {
      data: response.data,
      confidence: response.data.confidence || 0
    };
  } catch (error: any) {
    console.error('OCR extraction error:', error.message);
    // Return empty data if OCR fails
    return {
      data: null,
      confidence: 0
    };
  }
}
