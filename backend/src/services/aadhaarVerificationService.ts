/**
 * Aadhaar Verification Service
 * Handles Aadhaar verification with UIDAI mock API
 */

import axios from 'axios';

const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';

export interface AadhaarOTPResponse {
  success: boolean;
  transaction_id: string;
  message: string;
  otp_sent_to: string;
}

export interface AadhaarVerificationResult {
  valid: boolean;
  uidai_verified: boolean;
  data: {
    name: string;
    dob: string;
    gender: string;
    address: string;
    photo_base64?: string;
  };
  confidence: number;
}

export class AadhaarVerificationService {
  
  /**
   * Send OTP to Aadhaar registered mobile
   */
  async sendOTP(aadhaarNumber: string): Promise<AadhaarOTPResponse> {
    try {
      const response = await axios.post(
        `${PYTHON_SERVICE_URL}/api/government/aadhaar/send-otp`,
        { aadhaar_number: aadhaarNumber },
        { timeout: 10000 }
      );
      
      return response.data;
    } catch (error: any) {
      console.error('Aadhaar OTP send error:', error);
      throw new Error('Failed to send Aadhaar OTP');
    }
  }
  
  /**
   * Verify OTP and get Aadhaar data
   */
  async verifyOTP(
    transactionId: string,
    otp: string
  ): Promise<AadhaarVerificationResult> {
    try {
      const response = await axios.post(
        `${PYTHON_SERVICE_URL}/api/government/aadhaar/verify-otp`,
        { transaction_id: transactionId, otp },
        { timeout: 30000 }
      );
      
      return response.data;
    } catch (error: any) {
      console.error('Aadhaar OTP verification error:', error);
      throw new Error('Failed to verify Aadhaar OTP');
    }
  }
}
