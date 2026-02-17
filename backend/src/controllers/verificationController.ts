import { Request, Response } from 'express';
import { VerificationService } from '../services/verificationService';
import crypto from 'crypto';

export class VerificationController {
  private verificationService: VerificationService;

  constructor() {
    this.verificationService = new VerificationService();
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

      const verification_id = `verify_${crypto.randomBytes(16).toString('hex')}`;

      // Start verification process (async)
      this.verificationService.runVerification(user_id, verification_id);

      res.json({
        verification_id,
        status: 'in_progress',
        estimated_time: '2 minutes',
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

      const status = await this.verificationService.getVerificationStatus(verification_id as string);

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
}
