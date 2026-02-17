import { Request, Response } from 'express';
import { QualityCheckService } from '../services/qualityCheckService';
import { OCRService } from '../services/ocrService';
import { StorageService } from '../services/storageService';
import crypto from 'crypto';

export class DocumentController {
  private qualityCheckService: QualityCheckService;
  private ocrService: OCRService;
  private storageService: StorageService;

  constructor() {
    this.qualityCheckService = new QualityCheckService();
    this.ocrService = new OCRService();
    this.storageService = new StorageService();
  }

  async uploadDocument(req: Request, res: Response): Promise<void> {
    try {
      const { user_id, document_type, image, captured_at } = req.body;

      if (!user_id || !document_type || !image) {
        res.status(400).json({
          error: {
            code: 'MISSING_PARAMETERS',
            message: 'user_id, document_type, and image are required',
          },
        });
        return;
      }

      // Convert base64 to buffer
      const imageBuffer = Buffer.from(image.replace(/^data:image\/\w+;base64,/, ''), 'base64');

      // Generate document ID
      const document_id = `doc_${crypto.randomBytes(16).toString('hex')}`;

      // 1. Quality Check
      const qualityResult = await this.qualityCheckService.checkQuality(imageBuffer);

      // 2. OCR Extraction (if quality is acceptable)
      let ocrResult: any = { extracted_data: {}, confidence: 0, fields_detected: [] };
      if (qualityResult.can_proceed) {
        if (document_type === 'pan' || document_type === 'pan_card') {
          ocrResult = await this.ocrService.extractPANData(imageBuffer);
        } else if (document_type === 'aadhaar_front' || document_type === 'aadhaar_back' || document_type === 'aadhaar_card') {
          ocrResult = await this.ocrService.extractAadhaarData(imageBuffer);
        } else if (document_type === 'passport' || document_type === 'driving_license' || document_type === 'voter_id') {
          // Generic OCR for other documents
          ocrResult = await this.ocrService.extractPANData(imageBuffer); // Reuse PAN OCR for now
        }
      }

      // 3. Upload to S3 (encrypted)
      const s3Path = await this.storageService.uploadToS3(
        imageBuffer,
        user_id,
        document_type,
        document_id
      );

      // 4. Save metadata to MongoDB
      const metadata = {
        document_id,
        user_id,
        document_type,
        file_path: s3Path,
        encrypted_file_path: s3Path,
        encryption_key_id: `key_${user_id}_${Date.now()}`,
        quality_score: qualityResult.quality_score,
        quality_checks: qualityResult.detailed_checks,
        issues: qualityResult.issues,
        can_proceed: qualityResult.can_proceed,
        extracted_data: ocrResult.extracted_data,
        ocr_confidence: ocrResult.confidence,
        ocr_engine: 'tesseract_5.0',
        status: qualityResult.can_proceed ? 'validated' : 'rejected',
        uploaded_at: captured_at || new Date().toISOString(),
        validated_at: new Date().toISOString(),
        file_size: imageBuffer.length,
        mime_type: 'image/jpeg',
        synced: true,
        sync_attempts: 0,
      };

      await this.storageService.saveMetadata(metadata);

      // 5. Return response
      res.json({
        document_id,
        quality_score: qualityResult.quality_score,
        issues: qualityResult.issues,
        can_proceed: qualityResult.can_proceed,
        extracted_data: ocrResult.extracted_data,
        ocr_confidence: ocrResult.confidence,
      });
    } catch (error: any) {
      console.error('Upload error:', error);
      res.status(500).json({
        error: {
          code: 'UPLOAD_FAILED',
          message: 'Failed to upload document',
          details: error.message,
        },
      });
    }
  }

  async validateDocument(req: Request, res: Response): Promise<void> {
    try {
      const { document_id } = req.body;

      if (!document_id) {
        res.status(400).json({
          error: {
            code: 'MISSING_PARAMETER',
            message: 'document_id is required',
          },
        });
        return;
      }

      const metadata = await this.storageService.getDocumentMetadata(document_id);

      if (!metadata) {
        res.status(404).json({
          error: {
            code: 'DOCUMENT_NOT_FOUND',
            message: 'Document not found',
          },
        });
        return;
      }

      res.json({
        valid: metadata.can_proceed,
        checks: metadata.quality_checks,
        fraud_indicators: [],
        final_score: metadata.quality_score,
      });
    } catch (error: any) {
      console.error('Validation error:', error);
      res.status(500).json({
        error: {
          code: 'VALIDATION_FAILED',
          message: 'Failed to validate document',
          details: error.message,
        },
      });
    }
  }

  async listDocuments(req: Request, res: Response): Promise<void> {
    try {
      const { user_id } = req.query;

      if (!user_id) {
        res.status(400).json({
          error: {
            code: 'MISSING_PARAMETER',
            message: 'user_id is required',
          },
        });
        return;
      }

      const documents = await this.storageService.getUserDocuments(user_id as string);

      res.json({
        documents: documents.map(doc => ({
          document_id: doc.document_id,
          type: doc.document_type,
          status: doc.status,
          quality_score: doc.quality_score,
          uploaded_at: doc.uploaded_at,
          file_url: doc.file_path,
        })),
      });
    } catch (error: any) {
      console.error('List documents error:', error);
      res.status(500).json({
        error: {
          code: 'LIST_FAILED',
          message: 'Failed to list documents',
          details: error.message,
        },
      });
    }
  }

  async syncOfflineDocuments(req: Request, res: Response): Promise<void> {
    try {
      const { user_id, documents } = req.body;

      if (!user_id || !documents || !Array.isArray(documents)) {
        res.status(400).json({
          error: {
            code: 'INVALID_REQUEST',
            message: 'user_id and documents array are required',
          },
        });
        return;
      }

      const syncResults = [];
      let syncedCount = 0;
      let failedCount = 0;

      for (const doc of documents) {
        try {
          // Process each document
          const imageBuffer = Buffer.from(doc.image_base64.replace(/^data:image\/\w+;base64,/, ''), 'base64');
          const document_id = `doc_${crypto.randomBytes(16).toString('hex')}`;

          // Quality check
          const qualityResult = await this.qualityCheckService.checkQuality(imageBuffer);

          // OCR if quality is good
          let ocrResult: any = { extracted_data: {}, confidence: 0, fields_detected: [] };
          if (qualityResult.can_proceed) {
            if (doc.document_type === 'pan' || doc.document_type === 'pan_card') {
              ocrResult = await this.ocrService.extractPANData(imageBuffer);
            } else if (doc.document_type === 'aadhaar_front' || doc.document_type === 'aadhaar_back' || doc.document_type === 'aadhaar_card') {
              ocrResult = await this.ocrService.extractAadhaarData(imageBuffer);
            } else if (doc.document_type === 'passport' || doc.document_type === 'driving_license' || doc.document_type === 'voter_id') {
              ocrResult = await this.ocrService.extractPANData(imageBuffer); // Reuse for now
            }
          }

          // Upload to S3
          const s3Path = await this.storageService.uploadToS3(
            imageBuffer,
            user_id,
            doc.document_type,
            document_id
          );

          // Save metadata
          await this.storageService.saveMetadata({
            document_id,
            user_id,
            document_type: doc.document_type,
            file_path: s3Path,
            encrypted_file_path: s3Path,
            encryption_key_id: `key_${user_id}_${Date.now()}`,
            quality_score: qualityResult.quality_score,
            quality_checks: qualityResult.detailed_checks,
            issues: qualityResult.issues,
            can_proceed: qualityResult.can_proceed,
            extracted_data: ocrResult.extracted_data,
            ocr_confidence: ocrResult.confidence,
            ocr_engine: 'tesseract_5.0',
            status: qualityResult.can_proceed ? 'validated' : 'rejected',
            uploaded_at: doc.captured_at || new Date().toISOString(),
            validated_at: new Date().toISOString(),
            file_size: imageBuffer.length,
            mime_type: 'image/jpeg',
            synced: true,
            sync_attempts: 1,
          });

          syncedCount++;
          syncResults.push({ document_type: doc.document_type, status: 'synced' });
        } catch (error) {
          console.error('Sync document error:', error);
          failedCount++;
          syncResults.push({ document_type: doc.document_type, status: 'failed' });
        }
      }

      res.json({
        synced_count: syncedCount,
        failed_count: failedCount,
        sync_status: syncResults,
      });
    } catch (error: any) {
      console.error('Sync error:', error);
      res.status(500).json({
        error: {
          code: 'SYNC_FAILED',
          message: 'Failed to sync offline documents',
          details: error.message,
        },
      });
    }
  }

  async getRequirements(req: Request, res: Response): Promise<void> {
    try {
      const { bank_id, account_type } = req.body;

      // Base documents (always required)
      const baseDocuments = [
        { type: 'passport', label: 'Passport', required: true },
        { type: 'driving_license', label: 'Driving License', required: true },
        { type: 'voter_id', label: 'Voter ID', required: true },
        { type: 'aadhaar_card', label: 'Aadhaar Card', required: true },
        { type: 'pan_card', label: 'PAN Card', required: true },
      ];

      // Bank-specific documents (mock data)
      const bankSpecificDocs: any = {
        hdfc: {
          savings: [],
          loan: [
            { type: 'income_proof', label: 'Salary Slip / ITR', required: true },
            { type: 'bank_statement', label: '6 Month Bank Statement', required: true },
          ],
        },
        icici: {
          savings: [],
          loan: [
            { type: 'income_proof', label: 'Income Proof', required: true },
            { type: 'employment_letter', label: 'Employment Letter', required: false },
          ],
        },
      };

      const additionalDocs = bankSpecificDocs[bank_id]?.[account_type] || [];

      res.json({
        documents: [...baseDocuments, ...additionalDocs],
      });
    } catch (error: any) {
      console.error('Get requirements error:', error);
      res.status(500).json({
        error: {
          code: 'REQUIREMENTS_FAILED',
          message: 'Failed to get document requirements',
          details: error.message,
        },
      });
    }
  }
}
