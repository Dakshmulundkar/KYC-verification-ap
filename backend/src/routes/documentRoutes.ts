import express from 'express';
import { DocumentController } from '../controllers/documentController';

const router = express.Router();
const documentController = new DocumentController();

router.post('/upload', documentController.uploadDocument.bind(documentController));
router.post('/validate', documentController.validateDocument.bind(documentController));
router.get('/list', documentController.listDocuments.bind(documentController));
router.post('/sync', documentController.syncOfflineDocuments.bind(documentController));
router.post('/requirements', documentController.getRequirements.bind(documentController));

export default router;
