# Implementation Tasks: KYC Modules A & B

## Module A: Document Upload & Management

### 1. Backend Setup and Infrastructure

- [x] 1.1 Set up Python FastAPI service for AI/ML operations
  - [x] 1.1.1 Create FastAPI project structure in `backend/python-services/`
  - [x] 1.1.2 Install dependencies: opencv-python, pytesseract, numpy, fastapi, uvicorn
  - [x] 1.1.3 Configure CORS for React Native app
  - [x] 1.1.4 Set up environment variables for API keys

- [x] 1.2 Enhance MongoDB schema for documents collection
  - [x] 1.2.1 Create Document model with all required fields
  - [x] 1.2.2 Add indexes for user_id, document_type, status
  - [x] 1.2.3 Create migration script if needed

- [x] 1.3 Set up AWS S3 integration for encrypted storage
  - [x] 1.3.1 Configure S3 client with encryption
  - [x] 1.3.2 Create bucket structure for documents
  - [x] 1.3.3 Implement AES-256 encryption utilities

### 2. Document Quality Check Service

- [x] 2.1 Implement QualityCheckService in Python
  - [x] 2.1.1 Create brightness check algorithm
  - [x] 2.1.2 Implement blur detection using Laplacian variance
  - [x] 2.1.3 Add corner detection using Canny edge detection
  - [x] 2.1.4 Implement rotation angle detection
  - [x] 2.1.5 Create overall quality scoring algorithm
  - [ ] 2.1.6 Add unit tests for quality checks

- [x] 2.2 Create quality check API endpoint
  - [x] 2.2.1 POST /api/quality/check endpoint
  - [x] 2.2.2 Handle image preprocessing
  - [x] 2.2.3 Return quality metrics in < 2 seconds
  - [x] 2.2.4 Add error handling

### 3. OCR Service Implementation

- [x] 3.1 Implement OCRService in Python
  - [x] 3.1.1 Set up Tesseract OCR with eng+hin languages
  - [x] 3.1.2 Create PAN card data extraction
  - [x] 3.1.3 Create Aadhaar card data extraction
  - [x] 3.1.4 Implement image preprocessing for better OCR
  - [x] 3.1.5 Add PAN format validation regex
  - [x] 3.1.6 Calculate OCR confidence scores
  - [ ] 3.1.7 Add unit tests for OCR extraction

- [x] 3.2 Create OCR API endpoints
  - [x] 3.2.1 POST /api/ocr/extract endpoint
  - [x] 3.2.2 Support multiple document types
  - [x] 3.2.3 Return extracted data with confidence
  - [x] 3.2.4 Complete extraction in < 3 seconds

### 4. Document Upload API

- [x] 4.1 Enhance documentController in Node.js
  - [x] 4.1.1 Implement POST /api/documents/upload
  - [x] 4.1.2 Integrate with quality check service
  - [x] 4.1.3 Integrate with OCR service
  - [x] 4.1.4 Implement file encryption
  - [x] 4.1.5 Upload to S3 with encryption
  - [x] 4.1.6 Save metadata to MongoDB
  - [x] 4.1.7 Return document_id and extracted data

- [x] 4.2 Implement POST /api/documents/validate
  - [x] 4.2.1 Deep validation with all quality checks
  - [x] 4.2.2 Fraud indicator detection
  - [x] 4.2.3 Calculate final score

- [x] 4.3 Implement GET /api/documents/list
  - [x] 4.3.1 Fetch all documents for user
  - [x] 4.3.2 Include quality scores and status
  - [x] 4.3.3 Add pagination support

- [x] 4.4 Implement POST /api/documents/request-more
  - [x] 4.4.1 Accept additional document requests from Module 3
  - [x] 4.4.2 Send notification to user
  - [x] 4.4.3 Update document requirements list

### 5. Voice Assistant Integration

- [ ] 5.1 Implement voice command processing
  - [ ] 5.1.1 Create POST /api/voice/command endpoint
  - [ ] 5.1.2 Integrate Google Speech-to-Text API or use Expo Speech
  - [ ] 5.1.3 Parse voice commands (Upload PAN, Take selfie, etc.)
  - [ ] 5.1.4 Return intent and action

- [ ] 5.2 Implement text-to-speech for guidance
  - [ ] 5.2.1 Create TTS service using Google TTS or Expo Speech
  - [ ] 5.2.2 Support English and Hindi
  - [ ] 5.2.3 Generate context-aware guidance messages

### 6. Frontend: Document Upload Screen Enhancement

- [ ] 6.1 Enhance DocumentUploadScreen component
  - [ ] 6.1.1 Add tab-based interface for document types
  - [ ] 6.1.2 Implement camera preview with alignment guides
  - [ ] 6.1.3 Add real-time quality feedback overlay
  - [ ] 6.1.4 Show quality metrics during capture
  - [ ] 6.1.5 Implement document review after capture
  - [ ] 6.1.6 Add retake and accept buttons
  - [ ] 6.1.7 Display document progress (3/7 completed)

- [ ] 6.2 Integrate voice assistant UI
  - [ ] 6.2.1 Add voice assistant button
  - [ ] 6.2.2 Create voice assistant sidebar
  - [ ] 6.2.3 Implement voice command recognition
  - [ ] 6.2.4 Add TTS for guidance
  - [ ] 6.2.5 Support language switching

- [ ] 6.3 Implement offline mode
  - [ ] 6.3.1 Save documents to AsyncStorage when offline
  - [ ] 6.3.2 Display offline indicator
  - [ ] 6.3.3 Auto-sync when connection restored
  - [ ] 6.3.4 Show sync status for each document
  - [ ] 6.3.5 Retry failed uploads (max 3 attempts)

- [ ] 6.4 Implement dynamic document requirements
  - [ ] 6.4.1 Fetch base document requirements
  - [ ] 6.4.2 Fetch bank-specific requirements
  - [ ] 6.4.3 Display required/optional indicators
  - [ ] 6.4.4 Validate all required docs before verification

### 7. Testing Module A

- [ ] 7.1 Unit tests for quality check service
- [ ] 7.2 Unit tests for OCR service
- [ ] 7.3 Integration tests for document upload API
- [ ] 7.4 E2E tests for document upload flow
- [ ] 7.5 Test offline mode functionality
- [ ] 7.6 Test voice assistant integration

## Module B: AI Verification & Cross-Validation Engine

### 8. Verification Infrastructure

- [x] 8.1 Set up verification database schema
  - [x] 8.1.1 Create Verification model in MongoDB
  - [x] 8.1.2 Add indexes for verification_id, user_id, status
  - [x] 8.1.3 Create VerificationCheck sub-schema

- [x] 8.2 Create VerificationOrchestrator service
  - [x] 8.2.1 Implement verification workflow coordinator
  - [x] 8.2.2 Set up parallel check execution
  - [x] 8.2.3 Implement status tracking
  - [x] 8.2.4 Add error handling and retry logic

### 9. Government API Integration (Mock)

- [x] 9.1 Implement Mock NSDL PAN Verification
  - [x] 9.1.1 Create MockNSDLAPI class
  - [x] 9.1.2 Simulate PAN validation
  - [x] 9.1.3 Return mock verification results
  - [x] 9.1.4 Add realistic delays (2-5 seconds)

- [x] 9.2 Implement Mock UIDAI Aadhaar Verification
  - [x] 9.2.1 Create MockUIDAIAPI class
  - [x] 9.2.2 Implement OTP generation and storage
  - [x] 9.2.3 Implement OTP verification
  - [x] 9.2.4 Return mock Aadhaar data with photo

- [x] 9.3 Implement Mock CKYC Registry
  - [x] 9.3.1 Create MockCKYCAPI class
  - [x] 9.3.2 Simulate CKYC lookup
  - [x] 9.3.3 Return mock CKYC data

- [x] 9.4 Implement Mock AML/PEP Screening
  - [x] 9.4.1 Create MockAMLPEPAPI class
  - [x] 9.4.2 Simulate screening checks
  - [x] 9.4.3 Calculate mock risk scores

### 10. PAN Verification Service

- [x] 10.1 Implement PANVerificationService
  - [x] 10.1.1 Create service class
  - [x] 10.1.2 Integrate with Mock NSDL API
  - [x] 10.1.3 Verify PAN status (E = valid)
  - [x] 10.1.4 Compare name with OCR data
  - [x] 10.1.5 Verify DOB match
  - [x] 10.1.6 Calculate confidence score
  - [x] 10.1.7 Implement retry logic (3 attempts)

- [x] 10.2 Implement PAN-Aadhaar linkage check
  - [x] 10.2.1 Check linkage status with NSDL
  - [x] 10.2.2 Return linkage verification result

- [x] 10.3 Create API endpoint
  - [x] 10.3.1 POST /api/verification/pan
  - [x] 10.3.2 Complete verification in < 10 seconds

### 11. Aadhaar Verification Service

- [x] 11.1 Implement AadhaarVerificationService
  - [x] 11.1.1 Create service class
  - [x] 11.1.2 Integrate with Mock UIDAI API

- [x] 11.2 Implement OTP flow
  - [x] 11.2.1 POST /api/verification/aadhaar-otp endpoint
  - [x] 11.2.2 Send OTP to mobile (mock)
  - [x] 11.2.3 Return transaction ID
  - [x] 11.2.4 Set 180 second expiry

- [x] 11.3 Implement OTP verification
  - [x] 11.3.1 POST /api/verification/aadhaar-verify-otp endpoint
  - [x] 11.3.2 Verify OTP with UIDAI (mock)
  - [x] 11.3.3 Retrieve Aadhaar data including photo
  - [x] 11.3.4 Allow 3 retry attempts
  - [x] 11.3.5 Complete in < 30 seconds after OTP entry

### 12. Name Matching Service

- [x] 12.1 Implement NameMatchingService
  - [x] 12.1.1 Create service class with Indian name patterns
  - [x] 12.1.2 Implement name normalization (remove honorifics)
  - [x] 12.1.3 Implement initial pattern matching (R K = Rajesh Kumar)
  - [x] 12.1.4 Add Levenshtein distance calculation
  - [x] 12.1.5 Add Jaro-Winkler similarity
  - [x] 12.1.6 Add phonetic similarity (Soundex)
  - [x] 12.1.7 Calculate weighted average score
  - [x] 12.1.8 Classify match level (EXACT, HIGH, MEDIUM, LOW)
  - [x] 12.1.9 Generate explanation for match decision

- [x] 12.2 Create API endpoint
  - [x] 12.2.1 POST /api/verification/name-match
  - [x] 12.2.2 Return match score and level

- [ ] 12.3 Add unit tests
  - [ ] 12.3.1 Test exact matches
  - [ ] 12.3.2 Test initial patterns
  - [ ] 12.3.3 Test spelling variations
  - [ ] 12.3.4 Test edge cases

### 13. Face Recognition Service

- [x] 13.1 Set up face recognition dependencies
  - [x] 13.1.1 Install deepface or face_recognition library
  - [x] 13.1.2 Download FaceNet model
  - [x] 13.1.3 Configure GPU support if available

- [x] 13.2 Implement FaceRecognitionService
  - [x] 13.2.1 Create service class
  - [x] 13.2.2 Implement face embedding extraction
  - [x] 13.2.3 Implement face comparison
  - [x] 13.2.4 Calculate similarity scores
  - [x] 13.2.5 Compare PAN, Aadhaar, and Selfie photos
  - [x] 13.2.6 Determine if same person (threshold 70%)
  - [x] 13.2.7 Complete matching in < 15 seconds

- [x] 13.3 Create API endpoint
  - [x] 13.3.1 POST /api/verification/face-match
  - [x] 13.3.2 Accept multiple face images
  - [x] 13.3.3 Return similarity scores for all pairs

### 14. Liveness Detection Service

- [x] 14.1 Implement LivenessDetectionService
  - [x] 14.1.1 Create service class
  - [x] 14.1.2 Implement blink detection (if video frames available)
  - [x] 14.1.3 Implement micro-movement analysis
  - [x] 14.1.4 Implement depth analysis
  - [x] 14.1.5 Implement texture analysis
  - [x] 14.1.6 Calculate overall liveness confidence
  - [x] 14.1.7 Confirm live person if confidence > 75%
  - [x] 14.1.8 Complete detection in < 10 seconds

- [x] 14.2 Create API endpoint
  - [x] 14.2.1 POST /api/verification/liveness
  - [x] 14.2.2 Accept image and optional video frames
  - [x] 14.2.3 Return liveness result with indicators

### 15. Cross-Document Consistency Checks

- [x] 15.1 Implement DOB consistency check
  - [x] 15.1.1 Extract DOB from all documents
  - [x] 15.1.2 Verify exact match across documents
  - [x] 15.1.3 Flag inconsistencies

- [x] 15.2 Implement address normalization
  - [x] 15.2.1 Normalize address formats
  - [x] 15.2.2 Calculate address similarity score
  - [x] 15.2.3 Confirm match if similarity > 85%

### 16. CKYC Registry Check

- [x] 16.1 Implement CKYCService
  - [x] 16.1.1 Create service class
  - [x] 16.1.2 Integrate with Mock CKYC API
  - [x] 16.1.3 Query registry with PAN number
  - [x] 16.1.4 Retrieve existing KYC data if found
  - [x] 16.1.5 Complete check in < 5 seconds

- [x] 16.2 Create API endpoint
  - [x] 16.2.1 POST /api/verification/ckyc
  - [x] 16.2.2 Handle API unavailability gracefully

### 17. AML/PEP Screening Service

- [x] 17.1 Implement AMLPEPScreeningService
  - [x] 17.1.1 Create service class
  - [x] 17.1.2 Integrate with Mock AML/PEP databases
  - [x] 17.1.3 Screen against PEP database
  - [x] 17.1.4 Screen against sanctions lists
  - [x] 17.1.5 Screen against watchlists
  - [x] 17.1.6 Calculate risk score (0-100)
  - [x] 17.1.7 Classify risk level (LOW, MEDIUM, HIGH)
  - [x] 17.1.8 Complete screening in < 10 seconds

- [x] 17.2 Create API endpoint
  - [x] 17.2.1 POST /api/verification/aml-pep
  - [x] 17.2.2 Return screening results

### 18. Fraud Detection Service

- [x] 18.1 Implement FraudDetectionService
  - [x] 18.1.1 Create service class in Node.js
  - [x] 18.1.2 Analyze device fingerprint
  - [x] 18.1.3 Detect VPN/proxy usage
  - [x] 18.1.4 Verify location consistency
  - [x] 18.1.5 Calculate device trust score
  - [x] 18.1.6 Calculate overall fraud score (0-1)
  - [x] 18.1.7 Classify risk level

- [x] 18.2 Create API endpoint
  - [x] 18.2.1 POST /api/verification/fraud-check
  - [x] 18.2.2 Accept device and session data
  - [x] 18.2.3 Return fraud analysis

### 19. Verification Orchestration

- [x] 19.1 Implement verification workflow
  - [x] 19.1.1 POST /api/verification/start endpoint
  - [x] 19.1.2 Fetch documents from Module A
  - [x] 19.1.3 Create verification record
  - [x] 19.1.4 Execute checks in parallel groups
  - [x] 19.1.5 Update status in real-time
  - [x] 19.1.6 Calculate overall confidence score
  - [x] 19.1.7 Generate final report

- [x] 19.2 Implement status polling
  - [x] 19.2.1 GET /api/verification/status endpoint
  - [x] 19.2.2 Return real-time status of all checks
  - [x] 19.2.3 Update every 2 seconds
  - [x] 19.2.4 Include estimated time remaining

- [x] 19.3 Implement report generation
  - [x] 19.3.1 Create comprehensive verification report
  - [x] 19.3.2 Include all check results
  - [x] 19.3.3 Include extracted and verified data
  - [x] 19.3.4 Include risk assessment
  - [x] 19.3.5 Add timestamps and audit trail
  - [ ] 19.3.6 Generate PDF report
  - [ ] 19.3.7 Add digital signature

### 20. Frontend: Verification Progress Screen

- [x] 20.1 Enhance VerificationProgressScreen
  - [x] 20.1.1 Display overall confidence score
  - [x] 20.1.2 Show progress bar (X/10 checks complete)
  - [x] 20.1.3 Display status for each of 10 checks
  - [x] 20.1.4 Show confidence score for each check
  - [x] 20.1.5 Display estimated time remaining
  - [x] 20.1.6 Poll status every 2 seconds

- [x] 20.2 Implement completion view
  - [x] 20.2.1 Show final confidence score
  - [x] 20.2.2 Display verification summary
  - [x] 20.2.3 Show all passed checks
  - [x] 20.2.4 Add download report button
  - [x] 20.2.5 Add continue to bank selection button

- [x] 20.3 Implement issue handling view
  - [x] 20.3.1 Display issues detected
  - [x] 20.3.2 Show specific error messages
  - [x] 20.3.3 Provide corrective action suggestions
  - [x] 20.3.4 Add re-upload documents button
  - [x] 20.3.5 Add proceed anyway option (if score 70-80%)

### 21. Testing Module B

- [ ] 21.1 Unit tests for name matching service
- [ ] 21.2 Unit tests for face recognition service
- [ ] 21.3 Unit tests for liveness detection
- [ ] 21.4 Integration tests for verification APIs
- [ ] 21.5 E2E tests for complete verification flow
- [ ] 21.6 Test parallel check execution
- [ ] 21.7 Test error handling and retry logic

## Integration and Final Testing

### 22. Module A & B Integration

- [x] 22.1 Test Module A → Module B data flow
  - [x] 22.1.1 Verify GET /api/documents/list works correctly
  - [x] 22.1.2 Test document retrieval for verification

- [x] 22.2 Test Module B → Module A communication
  - [x] 22.2.1 Test POST /api/documents/request-more
  - [x] 22.2.2 Verify additional document requests work

- [x] 22.3 End-to-end integration testing
  - [x] 22.3.1 Complete flow: upload → verify → report
  - [x] 22.3.2 Test with various document combinations
  - [x] 22.3.3 Test error scenarios

### 23. Performance Optimization

- [ ] 23.1 Optimize quality check performance (< 2 seconds)
- [ ] 23.2 Optimize OCR extraction (< 3 seconds)
- [ ] 23.3 Optimize face recognition (< 15 seconds)
- [ ] 23.4 Optimize overall verification (< 2 minutes)
- [ ] 23.5 Add caching where appropriate
- [ ] 23.6 Optimize database queries

### 24. Security Hardening

- [ ] 24.1 Verify AES-256 encryption implementation
- [ ] 24.2 Implement secure key management
- [ ] 24.3 Add rate limiting to APIs
- [ ] 24.4 Implement JWT authentication
- [ ] 24.5 Add input validation and sanitization
- [ ] 24.6 Implement audit logging
- [ ] 24.7 Security testing and penetration testing

### 25. Documentation

- [ ] 25.1 API documentation for Module A endpoints
- [ ] 25.2 API documentation for Module B endpoints
- [ ] 25.3 Developer setup guide
- [ ] 25.4 Deployment guide
- [ ] 25.5 User guide for mobile app
- [ ] 25.6 Troubleshooting guide

### 26. Deployment Preparation

- [ ] 26.1 Set up production environment variables
- [ ] 26.2 Configure production MongoDB
- [ ] 26.3 Configure production S3 bucket
- [ ] 26.4 Set up real Google Cloud APIs (STT/TTS)
- [ ] 26.5 Deploy Python FastAPI service
- [ ] 26.6 Deploy Node.js backend
- [ ] 26.7 Build and deploy React Native app
- [ ] 26.8 Set up monitoring and logging
- [ ] 26.9 Set up error tracking (Sentry)
- [ ] 26.10 Configure CI/CD pipeline
