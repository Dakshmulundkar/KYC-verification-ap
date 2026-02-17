/**
 * AML/PEP Screening Service
 * Handles AML and PEP screening checks
 */

import axios from 'axios';

const PYTHON_SERVICE_URL = process.env.PYTHON_SERVICE_URL || 'http://localhost:8000';

export interface AMLPEPResult {
  cleared: boolean;
  risk_score: number;
  risk_level: 'LOW' | 'MEDIUM' | 'HIGH';
  pep_match: boolean;
  sanctions_match: boolean;
  watchlist_match: boolean;
  details: any;
}

export class AMLPEPService {
  
  /**
   * Screen person against AML/PEP databases
   */
  async screenPerson(
    name: string,
    dob: string,
    country: string = 'IN'
  ): Promise<AMLPEPResult> {
    try {
      const response = await axios.post(
        `${PYTHON_SERVICE_URL}/api/government/aml-pep/screen`,
        { name, dob, country },
        { timeout: 15000 }
      );
      
      return response.data;
    } catch (error: any) {
      console.error('AML/PEP screening error:', error);
      throw new Error('Failed to screen against AML/PEP databases');
    }
  }
}
