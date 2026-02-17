import express from 'express';
import { VerificationController } from '../controllers/verificationController';

const router = express.Router();
const verificationController = new VerificationController();

router.post('/start', verificationController.startVerification.bind(verificationController));
router.get('/status', verificationController.getVerificationStatus.bind(verificationController));
router.get('/report', verificationController.getVerificationReport.bind(verificationController));
router.post('/aadhaar-otp', verificationController.sendAadhaarOTP.bind(verificationController));
router.post('/aadhaar-verify-otp', verificationController.verifyAadhaarOTP.bind(verificationController));
router.post('/pan', verificationController.verifyPAN.bind(verificationController));

export default router;
