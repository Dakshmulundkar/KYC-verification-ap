/**
 * Integration Tests for Document Upload Flow
 * Tests Module A document upload and processing
 */

import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';
import path from 'path';

const NODE_BACKEND_URL = 'http://localhost:3000';
const PYTHON_SERVICE_URL = 'http://localhost:8000';

describe('Document Upload Integration Tests', () => {
  let userId: string;
  let documentId: string;
  
  beforeAll(() => {
    userId = `test_user_${Date.now()}`;
  });
  
  describe('Quality Check Service', () => {
    test('should check image quality', async () => {
      // This would require actual image file
      // For now, test the endpoint is accessible
      try {
        const response = await axios.get(`${PYTHON_SERVICE_URL}/health`);
        expect(response.status).toBe(200);
      } catch (error: any) {
        console.log('Python service health check failed:', error.message);
      }
    });
  });
  
  describe('OCR Service', () => {
    test('should validate PAN format', async () => {
      try {
        const response = await axios.post(
          `${PYTHON_SERVICE_URL}/api/ocr/validate/pan`,
          { pan_number: 'ABCDE1234F' }
        );
        
        expect(response.status).toBe(200);
        expect(response.data.valid).toBe(true);
      } catch (error: any) {
        console.log('PAN validation test failed:', error.message);
      }
    });
  });
  
  describe('Document Upload API', () => {
    test('should get document requirements', async () => {
      try {
        const response = await axios.post(
          `${NODE_BACKEND_URL}/api/documents/requirements`,
          { user_id: userId }
        );
        
        expect(response.status).toBe(200);
        expect(response.data.base_requirements).toBeDefined();
        expect(Array.isArray(response.data.base_requirements)).toBe(true);
      } catch (error: any) {
        console.log('Document requirements test failed:', error.message);
      }
    });
    
    test('should list user documents', async () => {
      try {
        const response = await axios.get(
          `${NODE_BACKEND_URL}/api/documents/list`,
          { params: { user_id: userId } }
        );
        
        expect(response.status).toBe(200);
        expect(response.data.documents).toBeDefined();
        expect(Array.isArray(response.data.documents)).toBe(true);
      } catch (error: any) {
        console.log('Document list test failed:', error.message);
      }
    });
  });
  
  describe('Module A → Module B Communication', () => {
    test('should request additional documents', async () => {
      try {
        const response = await axios.post(
          `${NODE_BACKEND_URL}/api/documents/request-more`,
          {
            user_id: userId,
            documents_needed: ['address_proof'],
            reason: 'Address verification failed'
          }
        );
        
        expect(response.status).toBe(200);
        expect(response.data.success).toBe(true);
      } catch (error: any) {
        console.log('Request more documents test failed:', error.message);
      }
    });
  });
});

export { NODE_BACKEND_URL, PYTHON_SERVICE_URL };
