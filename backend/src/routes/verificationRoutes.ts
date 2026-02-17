import express from 'express';
import { VerificationController } from '../controllers/verificationController';

const router = express.Router();
const verificationController = new VerificationController();

router.post('/start', verificationController.startVerification.bind(verificationController));
router.get('/status', verificationController.getVerificationStatus.bind(verificationController));

export default router;
