/**
 * Enhanced Document Routes
 * Routes for document upload with quality check and OCR integration
 */

import express from 'express';
import multer from 'multer';
import {
  uploadDocument,
  validateDocument,
  listDocuments,
  requestMoreDocuments,
  getDocumentRequirements
} from '../controllers/enhancedDocumentController';

const router = express.Router();

// Configure multer for file uploads (memory storage)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images only
    if (!file.mimetype.startsWith('image/')) {
      return cb(new Error('Only image files are allowed'));
    }
    cb(null, true);
  }
});

// Document upload with quality check and OCR
router.post('/upload', upload.single('file'), uploadDocument);

// Validate document quality
router.post('/validate', validateDocument);

// List user documents
router.get('/list', listDocuments);

// Request additional documents
router.post('/request-more', requestMoreDocuments);

// Get dynamic document requirements
router.post('/requirements', getDocumentRequirements);

export default router;
