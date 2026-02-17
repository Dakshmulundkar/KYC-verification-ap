/**
 * Fraud Detection Service
 * Analyzes device fingerprint, location, and behavioral patterns
 */

export interface DeviceData {
  device_id: string;
  device_type: string;
  os: string;
  os_version: string;
  app_version: string;
  ip_address: string;
  location?: {
    latitude: number;
    longitude: number;
    city?: string;
    state?: string;
  };
  is_vpn?: boolean;
  is_proxy?: boolean;
}

export interface FraudAnalysisResult {
  fraud_score: number; // 0-1, where 1 is highest risk
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  device_trust_score: number; // 0-100
  indicators: {
    vpn_detected: boolean;
    proxy_detected: boolean;
    location_mismatch: boolean;
    suspicious_device: boolean;
    multiple_accounts: boolean;
  };
  details: any;
}

export class FraudDetectionService {
  
  /**
   * Analyze device and session for fraud indicators
   */
  async analyzeFraud(
    userId: string,
    deviceData: DeviceData
  ): Promise<FraudAnalysisResult> {
    try {
      // Initialize indicators
      const indicators = {
        vpn_detected: deviceData.is_vpn || false,
        proxy_detected: deviceData.is_proxy || false,
        location_mismatch: false,
        suspicious_device: false,
        multiple_accounts: false
      };
      
      // Calculate device trust score
      let deviceTrustScore = 100;
      
      if (indicators.vpn_detected) deviceTrustScore -= 30;
      if (indicators.proxy_detected) deviceTrustScore -= 30;
      if (indicators.suspicious_device) deviceTrustScore -= 20;
      if (indicators.multiple_accounts) deviceTrustScore -= 15;
      if (indicators.location_mismatch) deviceTrustScore -= 10;
      
      deviceTrustScore = Math.max(0, deviceTrustScore);
      
      // Calculate overall fraud score (0-1)
      const fraudScore = (100 - deviceTrustScore) / 100;
      
      // Determine risk level
      let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
      if (fraudScore < 0.3) {
        riskLevel = 'LOW';
      } else if (fraudScore < 0.6) {
        riskLevel = 'MEDIUM';
      } else {
        riskLevel = 'HIGH';
      }
      
      return {
        fraud_score: fraudScore,
        risk_level: riskLevel,
        device_trust_score: deviceTrustScore,
        indicators,
        details: {
          device_id: deviceData.device_id,
          ip_address: deviceData.ip_address,
          location: deviceData.location
        }
      };
      
    } catch (error: any) {
      console.error('Fraud analysis error:', error);
      throw new Error('Failed to analyze fraud indicators');
    }
  }
  
  /**
   * Check if device is trusted
   */
  async isDeviceTrusted(deviceId: string): Promise<boolean> {
    // In production, check against database of trusted devices
    // For now, return true
    return true;
  }
  
  /**
   * Check for multiple accounts from same device
   */
  async checkMultipleAccounts(deviceId: string): Promise<boolean> {
    // In production, query database for multiple users with same device_id
    // For now, return false
    return false;
  }
}
