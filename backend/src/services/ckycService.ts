/**
 * CKYC Service
 * Handles CKYC registry checks
 */

import axios from 'axios';

const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';

export interface CKYCResult {
  found: boolean;
  ckyc_number?: string;
  kyc_date?: string;
  kyc_type?: string;
  message: string;
}

export class CKYCService {
  
  /**
   * Check CKYC registry
   */
  async checkCKYC(panNumber: string): Promise<CKYCResult> {
    try {
      const response = await axios.post(
        `${PYTHON_SERVICE_URL}/api/government/ckyc/check`,
        { pan_number: panNumber },
        { timeout: 10000 }
      );
      
      return response.data;
    } catch (error: any) {
      console.error('CKYC check error:', error);
      throw new Error('Failed to check CKYC registry');
    }
  }
}
