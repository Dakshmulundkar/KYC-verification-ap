import { Request, Response } from 'express';
import { VerificationOrchestrator } from '../services/verificationOrchestrator';
import { ReportService } from '../services/reportService';
import { AadhaarVerificationService } from '../services/aadhaarVerificationService';
import { PANVerificationService } from '../services/panVerificationService';

export class VerificationController {
  private orchestrator: VerificationOrchestrator;
  private reportService: ReportService;
  private aadhaarService: AadhaarVerificationService;
  private panService: PANVerificationService;

  constructor() {
    this.orchestrator = new VerificationOrchestrator();
    this.reportService = new ReportService();
    this.aadhaarService = new AadhaarVerificationService();
    this.panService = new PANVerificationService();
  }

  async startVerification(req: Request, res: Response): Promise<void> {
    try {
      const { user_id } = req.body;

      if (!user_id) {
        res.status(400).json({
          error: {
            code: 'MISSING_PARAMETER',
            message: 'user_id is required',
          },
        });
        return;
      }

      // Start verification using orchestrator
      const verification_id = await this.orchestrator.startVerification(user_id);

      res.json({
        verification_id,
        status: 'in_progress',
        estimated_time: '2 minutes',
        message: 'Verification started successfully'
      });
    } catch (error: any) {
      console.error('Start verification error:', error);
      res.status(500).json({
        error: {
          code: 'VERIFICATION_START_FAILED',
          message: 'Failed to start verification',
          details: error.message,
        },
      });
    }
  }

  async getVerificationStatus(req: Request, res: Response): Promise<void> {
    try {
      const { verification_id } = req.query;

      if (!verification_id) {
        res.status(400).json({
          error: {
            code: 'MISSING_PARAMETER',
            message: 'verification_id is required',
          },
        });
        return;
      }

      const status = await this.orchestrator.getStatus(verification_id as string);

      if (!status) {
        res.status(404).json({
          error: {
            code: 'VERIFICATION_NOT_FOUND',
            message: 'Verification not found',
          },
        });
        return;
      }

      res.json(status);
    } catch (error: any) {
      console.error('Get verification status error:', error);
      res.status(500).json({
        error: {
          code: 'STATUS_FETCH_FAILED',
          message: 'Failed to fetch verification status',
          details: error.message,
        },
      });
    }
  }

  async getVerificationReport(req: Request, res: Response): Promise<void> {
    try {
      const { verification_id } = req.query;

      if (!verification_id) {
        res.status(400).json({
          error: {
            code: 'MISSING_PARAMETER',
            message: 'verification_id is required',
          },
        });
        return;
      }

      const verification = await this.orchestrator.getStatus(verification_id as string);

      if (!verification) {
        res.status(404).json({
          error: {
            code: 'VERIFICATION_NOT_FOUND',
            message: 'Verification not found',
          },
        });
        return;
      }

      if (verification.status !== 'completed') {
        res.status(400).json({
          error: {
            code: 'VERIFICATION_NOT_COMPLETE',
            message: 'Verification is not yet complete',
          },
        });
        return;
      }

      // Generate PDF report
      const pdfBuffer = await this.reportService.generatePDFReport(verification);

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="verification_${verification_id}.pdf"`);
      res.send(pdfBuffer);
    } catch (error: any) {
      console.error('Get verification report error:', error);
      res.status(500).json({
        error: {
          code: 'REPORT_GENERATION_FAILED',
          message: 'Failed to generate verification report',
          details: error.message,
        },
      });
    }
  }

  async sendAadhaarOTP(req: Request, res: Response): Promise<void> {
    try {
      const { aadhaar_number } = req.body;

      if (!aadhaar_number) {
        res.status(400).json({
          error: {
            code: 'MISSING_PARAMETER',
            message: 'aadhaar_number is required',
          },
        });
        return;
      }

      const result = await this.aadhaarService.sendOTP(aadhaar_number);

      res.json(result);
    } catch (error: any) {
      console.error('Send Aadhaar OTP error:', error);
      res.status(500).json({
        error: {
          code: 'OTP_SEND_FAILED',
          message: 'Failed to send Aadhaar OTP',
          details: error.message,
        },
      });
    }
  }

  async verifyAadhaarOTP(req: Request, res: Response): Promise<void> {
    try {
      const { transaction_id, otp } = req.body;

      if (!transaction_id || !otp) {
        res.status(400).json({
          error: {
            code: 'MISSING_PARAMETER',
            message: 'transaction_id and otp are required',
          },
        });
        return;
      }

      const result = await this.aadhaarService.verifyOTP(transaction_id, otp);

      res.json(result);
    } catch (error: any) {
      console.error('Verify Aadhaar OTP error:', error);
      res.status(500).json({
        error: {
          code: 'OTP_VERIFICATION_FAILED',
          message: 'Failed to verify Aadhaar OTP',
          details: error.message,
        },
      });
    }
  }

  async verifyPAN(req: Request, res: Response): Promise<void> {
    try {
      const { pan_number, name, dob } = req.body;

      if (!pan_number || !name) {
        res.status(400).json({
          error: {
            code: 'MISSING_PARAMETER',
            message: 'pan_number and name are required',
          },
        });
        return;
      }

      const result = await this.panService.verifyPAN(pan_number, name, dob);

      res.json(result);
    } catch (error: any) {
      console.error('Verify PAN error:', error);
      res.status(500).json({
        error: {
          code: 'PAN_VERIFICATION_FAILED',
          message: 'Failed to verify PAN',
          details: error.message,
        },
      });
    }
  }
}
