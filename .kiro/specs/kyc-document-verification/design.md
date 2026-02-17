# Design Document: KYC Document Verification

## Overview

This mobile application is built using React Native with Expo Go, providing a streamlined KYC verification experience. The architecture consists of a React Native frontend with a single main dashboard screen containing multiple pages/tabs, a Python FastAPI backend for AI processing, and integration with government APIs for document verification.

The system follows a two-module approach:
1. **Document Upload & Management Module**: Handles document capture, quality validation, OCR extraction, and encrypted storage
2. **AI Verification Engine Module**: Performs automated verification checks, cross-validation, and government API integration

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Mobile App (React Native + Expo)"
        A[Main Dashboard Screen]
        B[Document Upload Page]
        C[Verification Progress Page]
        D[Results Page]
        E[Settings Page]
        A --> B
        A --> C
        A --> D
        A --> E
    end
    
    subgraph "Backend Services"
        F[FastAPI Gateway]
        G[Document Upload Service]
        H[Quality Check Service]
        I[OCR Service]
        J[AI Verification Engine]
        K[Government API Integrator]
        F --> G
        F --> H
        F --> I
        F --> J
        F --> K
    end
    
    subgraph "External Services"
        L[NSDL PAN API]
        M[UIDAI Aadhaar API]
        N[CKYC Registry]
        O[AML/PEP Database]
    end
    
    subgraph "Storage"
        P[MongoDB]
        Q[AWS S3 Encrypted Storage]
        R[Local Device Storage]
    end
    
    B --> F
    C --> F
    G --> Q
    G --> P
    H --> P
    I --> P
    J --> P
    K --> L
    K --> M
    K --> N
    K --> O
    B --> R
    R --> F
```

### Technology Stack

**Frontend:**
- React Native with Expo Go
- React Navigation for screen management
- Expo Camera for document capture
- Expo File System for offline storage
- i18next for multilingual support (Hindi, Telugu, English, Marathi)
- React Native Voice for speech recognition
- Expo Speech for text-to-speech

**Backend:**
- Python FastAPI for REST APIs
- OpenCV for image quality analysis
- Tesseract OCR for text extraction
- TensorFlow Lite for on-device quality checks
- FaceNet for face recognition
- MongoDB for metadata storage
- AWS S3 for encrypted document storage
- RabbitMQ for async task processing

**External Integrations:**
- NSDL API for PAN verification
- UIDAI API for Aadhaar verification
- CKYC Registry API
- Google Cloud Speech-to-Text and Text-to-Speech

## Components and Interfaces

### Frontend Components

#### 1. Main Dashboard Screen
- **Purpose**: Single entry point with navigation to all app features
- **State**: User profile, language preference, verification status
- **Navigation**: Tab-based navigation to Document Upload, Verification Progress, Results, and Settings pages

#### 2. Document Upload Page
- **Purpose**: Capture and upload documents with real-time quality feedback
- **Components**:
  - Document Type Tabs (PAN, Aadhaar Front, Aadhaar Back, Selfie, Signature, Bank-specific)
  - Camera Preview with Alignment Guides
  - Quality Score Display (real-time)
  - Capture/Upload Buttons
  - Document Progress Tracker
  - Voice Assistant Button
- **State**: Current document type, captured images, quality scores, OCR results, upload progress

#### 3. Verification Progress Page
- **Purpose**: Display real-time status of AI verification checks
- **Components**:
  - Overall Confidence Score Progress Bar
  - List of 10 Verification Checks with Status Icons
  - Estimated Time Remaining
  - Detailed Check Results (expandable)
- **State**: Verification ID, check statuses, confidence scores, issues detected

#### 4. Results Page
- **Purpose**: Show final verification results and next steps
- **Components**:
  - Final Confidence Score
  - Verification Summary
  - Issue Details (if any)
  - Action Buttons (Download Report, Continue, Fix Issues)
- **State**: Verification results, user data summary, report URL

#### 5. Settings Page
- **Purpose**: Configure language, voice assistant, and app preferences
- **Components**:
  - Language Selector
  - Voice Assistant Toggle
  - Offline Mode Status
  - Privacy Settings
- **State**: User preferences

#### 6. Voice Assistant Component
- **Purpose**: Provide voice guidance and accept voice commands
- **Features**:
  - Speech-to-text for commands
  - Text-to-speech for guidance
  - Context-aware instructions
  - Multilingual support
- **Commands**: "Upload PAN", "Take selfie", "Check quality", "What's next"

### Backend Services

#### 1. Document Upload Service
- **Endpoint**: `POST /api/documents/upload`
- **Input**: user_id, document_type, image (base64), captured_at
- **Output**: document_id, quality_score, issues, extracted_data, ocr_confidence
- **Process**:
  1. Receive document image
  2. Trigger quality check service
  3. If quality acceptable, trigger OCR service
  4. Encrypt image with AES-256
  5. Upload to S3
  6. Store metadata in MongoDB
  7. Return results

#### 2. Quality Check Service
- **Endpoint**: `POST /api/quality/check`
- **Input**: image (base64), document_type
- **Output**: quality_score, issues[], can_proceed, detailed_checks{}
- **Checks**:
  - Brightness analysis (40-200 range)
  - Blur detection (Laplacian variance > 100)
  - Corner detection (4 corners visible)
  - Rotation angle (< 5 degrees)
  - Text region detection
- **Processing Time**: < 2 seconds

#### 3. OCR Service
- **Endpoint**: `POST /api/ocr/extract`
- **Input**: document_id, document_type
- **Output**: extracted_data{}, confidence, fields_detected[]
- **Extraction Logic**:
  - **PAN**: Regex pattern `[A-Z]{5}[0-9]{4}[A-Z]`, name, DOB
  - **Aadhaar**: 12-digit number, name, address, DOB
  - Preprocessing: grayscale, thresholding, noise removal
  - Tesseract OCR with language hints (eng+hin)
  - Post-processing: validation, formatting

#### 4. AI Verification Engine
- **Endpoint**: `POST /api/verification/start`
- **Input**: user_id
- **Output**: verification_id, status, estimated_time
- **Process**: Triggers 10 parallel verification checks via RabbitMQ

#### 5. Verification Status Service
- **Endpoint**: `GET /api/verification/status`
- **Input**: verification_id
- **Output**: overall_status, overall_score, checks{}, can_proceed, issues[]
- **Polling**: Frontend polls every 2 seconds for updates

#### 6. Individual Verification Services

**PAN Verification Service**
- **Endpoint**: `POST /api/verification/pan`
- **Input**: pan_number, name, dob
- **Output**: valid, pan_status, name_on_pan, dob_match, nsdl_verified, confidence
- **External API**: NSDL PAN Verification API

**Aadhaar Verification Service**
- **Endpoint**: `POST /api/verification/aadhaar-otp`
- **Input**: aadhaar_number, mobile
- **Output**: otp_sent, txn_id, expires_in
- **Endpoint**: `POST /api/verification/aadhaar-verify-otp`
- **Input**: txn_id, otp
- **Output**: valid, aadhaar_data{}, uidai_verified, confidence
- **External API**: UIDAI Aadhaar OTP API

**Name Matching Service**
- **Endpoint**: `POST /api/verification/name-match`
- **Input**: name1, name2
- **Output**: match_score, match_level, explanation, can_auto_approve
- **Algorithm**: Custom fuzzy matching with Indian name patterns (initials, honorifics)

**Face Recognition Service**
- **Endpoint**: `POST /api/verification/face-match`
- **Input**: faces[] (source, image_id)
- **Output**: pan_selfie_match, aadhaar_selfie_match, same_person, overall_confidence
- **Algorithm**: FaceNet with cosine distance metric

**Liveness Detection Service**
- **Endpoint**: `POST /api/verification/liveness`
- **Input**: image_id, video_frames[]
- **Output**: is_live, confidence, indicators{}
- **Checks**: Blink detection, micro-movements, depth analysis, texture analysis

**CKYC Check Service**
- **Endpoint**: `POST /api/verification/ckyc`
- **Input**: pan_number
- **Output**: exists, ckyc_id, kyc_date, bank_name
- **External API**: CKYC Registry API

**AML/PEP Screening Service**
- **Endpoint**: `POST /api/verification/aml-pep`
- **Input**: name, dob, country
- **Output**: cleared, pep_match, sanctions_match, watchlist_match, risk_score
- **External API**: WorldCheck or similar screening provider

**Fraud Detection Service**
- **Endpoint**: `POST /api/verification/fraud-check`
- **Input**: user_id, device_id, ip_address, location, session_data
- **Output**: fraud_score, risk_level, flags[], device_trust_score
- **Checks**: Multiple accounts same device, VPN detection, location mismatch

#### 7. Voice Command Service
- **Endpoint**: `POST /api/voice/command`
- **Input**: audio (base64), language
- **Output**: transcript, intent, parameters{}, action
- **Process**: Google Speech-to-Text → Intent recognition → Action mapping

#### 8. Offline Sync Service
- **Endpoint**: `POST /api/documents/sync`
- **Input**: user_id, documents[] (from local storage)
- **Output**: synced_count, failed_count, sync_status[]
- **Process**: Batch upload with retry logic (3 attempts, exponential backoff)

## Data Models

### Document Model (MongoDB)
```javascript
{
  _id: ObjectId,
  document_id: String (unique),
  user_id: String,
  document_type: String, // "pan", "aadhaar_front", "aadhaar_back", "selfie", "signature", etc.
  
  // File storage
  file_path: String, // S3 path
  encrypted_file_path: String,
  encryption_key_id: String,
  
  // Quality metrics
  quality_score: Number, // 0-100
  quality_checks: {
    brightness: { passed: Boolean, score: Number },
    blur: { passed: Boolean, score: Number },
    corners: { passed: Boolean, score: Number },
    text_readable: { passed: Boolean, score: Number },
    rotation_angle: Number
  },
  issues: [String],
  can_proceed: Boolean,
  
  // OCR extracted data
  extracted_data: Object, // Varies by document type
  ocr_confidence: Number, // 0-100
  ocr_engine: String,
  
  // Status
  status: String, // "uploaded", "processing", "validated", "rejected"
  
  // Metadata
  uploaded_at: Date,
  validated_at: Date,
  file_size: Number,
  mime_type: String,
  dimensions: { width: Number, height: Number },
  
  // Offline mode
  synced: Boolean,
  sync_attempts: Number,
  last_sync_at: Date
}
```

### Verification Model (MongoDB)
```javascript
{
  _id: ObjectId,
  verification_id: String (unique),
  user_id: String,
  
  // Overall status
  status: String, // "pending", "in_progress", "completed", "failed"
  overall_score: Number, // 0-100
  can_proceed: Boolean,
  
  // Individual checks (10 checks)
  checks: {
    pan_verification: {
      status: String,
      confidence: Number,
      started_at: Date,
      completed_at: Date,
      result: Object
    },
    aadhaar_verification: { /* same structure */ },
    name_matching: { /* same structure */ },
    face_recognition: { /* same structure */ },
    liveness_detection: { /* same structure */ },
    dob_consistency: { /* same structure */ },
    pan_aadhaar_link: { /* same structure */ },
    address_verification: { /* same structure */ },
    ckyc_check: { /* same structure */ },
    aml_pep_screening: { /* same structure */ },
    fraud_check: { /* same structure */ }
  },
  
  // Timestamps
  started_at: Date,
  completed_at: Date,
  duration_seconds: Number,
  
  // Issues detected
  issues: [String],
  
  // Audit trail
  audit_log: [{
    timestamp: Date,
    event: String,
    details: Object
  }]
}
```

### User Preferences Model (Local Storage)
```javascript
{
  user_id: String,
  language: String, // "en", "hi", "te", "mr"
  voice_assistant_enabled: Boolean,
  offline_mode_enabled: Boolean,
  last_updated: Date
}
```

### Offline Document Queue (Local Storage)
```javascript
{
  queue_id: String,
  user_id: String,
  documents: [{
    document_type: String,
    image_base64: String,
    captured_at: Date,
    quality_score: Number,
    extracted_data: Object
  }],
  sync_status: String, // "pending", "syncing", "completed", "failed"
  created_at: Date
}
```


## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, I identified several areas where properties can be consolidated:

- Quality check properties (2.1-2.4) all test individual quality metrics, but they can be combined into a comprehensive quality analysis property
- OCR extraction properties (3.1-3.3 for PAN, 3.4-3.5 for Aadhaar) test field extraction, which can be unified into document-specific extraction properties
- Language properties (4.3-4.5) all test language change propagation and can be combined
- Verification check properties (8.3-8.10) each test individual checks, but they're distinct enough to remain separate
- Storage properties (6.1-6.3) test different aspects of storage and should remain separate for clarity

### Properties

**Property 1: Document Tab Navigation**
*For any* document type in the system's document list, when a user selects that document's tab, the system should display camera capture and gallery upload options.
**Validates: Requirements 1.3**

**Property 2: Document Progress Calculation**
*For any* set of documents with completion statuses, the displayed progress should equal the count of completed documents divided by the total count of required documents.
**Validates: Requirements 1.5**

**Property 3: Quality Score Aggregation**
*For any* document image with individual quality check scores (brightness, blur, corners, rotation), the overall quality score should be calculated as a weighted average of all check scores, resulting in a percentage between 0 and 100.
**Validates: Requirements 2.5**

**Property 4: PAN Number Format Validation**
*For any* PAN card image processed by OCR, if a PAN number is extracted, it must match the regex pattern `[A-Z]{5}[0-9]{4}[A-Z]`.
**Validates: Requirements 3.1**

**Property 5: OCR Confidence Scoring**
*For any* OCR extraction operation, the system should return a confidence score between 0 and 100 for each extracted field.
**Validates: Requirements 3.6**

**Property 6: Language Change Propagation**
*For any* language selection change, all UI text elements, labels, buttons, and voice assistant output should update to use the selected language's translations.
**Validates: Requirements 4.4, 4.5**

**Property 7: Voice Command Recognition**
*For any* supported voice command spoken by a user, the voice assistant should recognize the intent and trigger the corresponding navigation or action.
**Validates: Requirements 5.4**

**Property 8: Document Encryption**
*For any* document uploaded to storage, the file should be encrypted using AES-256 before being written to cloud storage, and no unencrypted version should exist in persistent storage.
**Validates: Requirements 6.1, 6.4**

**Property 9: Encryption Key Uniqueness**
*For any* two different users, their document encryption keys should be unique and not shared.
**Validates: Requirements 6.2**

**Property 10: Document Metadata Persistence**
*For any* uploaded document, the system should store metadata including document_id, quality_score, extracted_data, and uploaded_at timestamp in the database.
**Validates: Requirements 6.3**

**Property 11: Offline Document Storage**
*For any* document captured while network connectivity is unavailable, the document should be stored in local device storage with encryption and marked as unsynced.
**Validates: Requirements 7.2**

**Property 12: Automatic Sync Trigger**
*For any* transition from offline to online network state, if unsynced documents exist in local storage, the system should automatically initiate a sync operation.
**Validates: Requirements 7.3**

**Property 13: Sync Retry Logic**
*For any* failed document sync operation, the system should retry up to 3 times with exponential backoff delays (e.g., 2s, 4s, 8s).
**Validates: Requirements 7.5**

**Property 14: Verification Workflow Trigger**
*For any* user with uploaded documents, when the count of validated documents equals the count of required documents, the system should automatically initiate the AI verification workflow.
**Validates: Requirements 8.1**

**Property 15: Name Matching Score**
*For any* pair of names extracted from different documents, the name matching algorithm should return a similarity score between 0 and 100, accounting for Indian name patterns including initials and honorifics.
**Validates: Requirements 8.5**

**Property 16: Face Recognition Similarity**
*For any* set of face images from different documents (PAN, Aadhaar, Selfie), the face recognition service should calculate pairwise similarity scores between 0 and 100 using FaceNet embeddings.
**Validates: Requirements 8.6**

**Property 17: DOB Consistency Check**
*For any* set of documents containing date of birth fields, all extracted DOB values should match exactly (after normalization to a standard format).
**Validates: Requirements 8.8**

**Property 18: Address Normalization**
*For any* pair of addresses extracted from different documents, the system should normalize both addresses (remove formatting differences, standardize abbreviations) before comparing similarity.
**Validates: Requirements 8.10**

**Property 19: Overall Confidence Calculation**
*For any* completed verification with 10 individual check results, the overall confidence score should be calculated as the weighted average of all check confidence scores, resulting in a percentage between 0 and 100.
**Validates: Requirements 9.1**

**Property 20: Verification Results Display**
*For any* completed verification, the results page should display all 10 verification checks with their individual status (passed/failed) and confidence scores.
**Validates: Requirements 9.4**

**Property 21: Issue Recommendations**
*For any* verification check that fails or has low confidence, the system should generate at least one actionable recommendation for the user.
**Validates: Requirements 9.5**

**Property 22: PDF Report Generation**
*For any* completed verification, the system should be able to generate a PDF report containing user data summary, verification scores, and check results.
**Validates: Requirements 9.6**

**Property 23: PAN Verification Checks**
*For any* PAN verification request, the system should validate the PAN number format, check PAN status (active/inactive) via NSDL API, and compare the name on PAN with the provided name.
**Validates: Requirements 10.2**

**Property 24: Aadhaar OTP Flow**
*For any* Aadhaar verification request, the system should send an OTP to the Aadhaar-linked mobile number, and upon OTP submission, verify it with UIDAI and retrieve Aadhaar holder data.
**Validates: Requirements 10.4, 10.5**

**Property 25: CKYC Registry Check**
*For any* PAN number, the system should query the CKYC registry and return whether the user is already KYC verified elsewhere.
**Validates: Requirements 10.6**

**Property 26: PAN-Aadhaar Linkage Verification**
*For any* PAN and Aadhaar number pair, the system should verify their linkage status through the NSDL API.
**Validates: Requirements 10.7**

**Property 27: AML/PEP Screening**
*For any* user with name and date of birth, the system should perform both AML (Anti-Money Laundering) and PEP (Politically Exposed Person) screening against watchlists and return a cleared status and risk score.
**Validates: Requirements 11.1, 11.2**

**Property 28: Fraud Risk Score Calculation**
*For any* verification session with device data, IP address, and behavioral patterns, the system should calculate a fraud risk score between 0 and 1.
**Validates: Requirements 11.3**

**Property 29: Dynamic Document Requirements**
*For any* bank and account type combination, the system should return a document requirements list that includes all base documents plus any bank-specific additional documents.
**Validates: Requirements 12.1, 12.3**

**Property 30: Base Documents Always Required**
*For any* document requirements list fetched for any bank or account type, the list should always include PAN, Aadhaar Front, Aadhaar Back, Selfie, and Signature as required documents.
**Validates: Requirements 12.2**

**Property 31: Required Document Validation**
*For any* user attempting to proceed to verification, if any document marked as required is missing or not validated, the system should block the proceed action.
**Validates: Requirements 12.5**

## Error Handling

### Frontend Error Handling

**Network Errors:**
- Display user-friendly error messages when API calls fail
- Automatically retry failed requests up to 3 times
- Fall back to offline mode if network is unavailable
- Show sync status and allow manual retry

**Camera Errors:**
- Handle camera permission denied gracefully
- Provide fallback to gallery upload if camera unavailable
- Display clear error messages for camera hardware issues

**Validation Errors:**
- Show inline validation errors for OCR data editing
- Highlight quality issues with specific guidance
- Prevent submission of invalid data

**Voice Assistant Errors:**
- Handle microphone permission denied
- Provide text fallback if speech recognition fails
- Display error messages for unsupported commands

### Backend Error Handling

**API Integration Errors:**
- Implement circuit breaker pattern for external API calls
- Log all API failures with request/response details
- Return graceful error responses to frontend
- Implement fallback strategies (e.g., skip CKYC check if API down)

**OCR Errors:**
- Handle low-quality images gracefully
- Return partial results if some fields can't be extracted
- Provide confidence scores to indicate reliability

**Storage Errors:**
- Retry S3 uploads with exponential backoff
- Store documents in temporary storage if S3 unavailable
- Ensure atomic operations for database writes

**Verification Errors:**
- Continue with other checks if one check fails
- Mark failed checks clearly in results
- Provide detailed error messages for debugging

**Encryption Errors:**
- Fail fast if encryption fails (don't store unencrypted)
- Log encryption errors for security audit
- Rotate keys if encryption key compromise detected

### Error Response Format

All API errors should follow this format:
```javascript
{
  error: {
    code: "ERROR_CODE",
    message: "User-friendly error message",
    details: "Technical details for debugging",
    timestamp: "2026-02-15T10:30:00Z",
    request_id: "req_abc123"
  }
}
```

## Testing Strategy

### Dual Testing Approach

This system requires both unit tests and property-based tests to ensure comprehensive coverage:

**Unit Tests** focus on:
- Specific examples of document processing
- Edge cases (empty inputs, malformed data, boundary values)
- Error conditions and exception handling
- Integration points between components
- UI component rendering and interactions

**Property-Based Tests** focus on:
- Universal properties that hold for all inputs
- Comprehensive input coverage through randomization
- Invariants that must always be maintained
- Round-trip properties (e.g., encrypt/decrypt)

### Property-Based Testing Configuration

**Framework Selection:**
- **JavaScript/React Native**: fast-check library
- **Python Backend**: Hypothesis library

**Test Configuration:**
- Minimum 100 iterations per property test
- Each property test must reference its design document property
- Tag format: `Feature: kyc-document-verification, Property {number}: {property_text}`

### Test Coverage Requirements

**Frontend Tests:**
1. Component rendering tests for all screens
2. Navigation flow tests
3. Camera integration tests
4. Voice assistant integration tests
5. Offline mode tests
6. Language switching tests
7. Property tests for:
   - Document progress calculation (Property 2)
   - Language change propagation (Property 6)
   - Voice command recognition (Property 7)

**Backend Tests:**
1. API endpoint tests for all services
2. Quality check algorithm tests
3. OCR extraction tests
4. Name matching algorithm tests
5. Face recognition tests
6. Encryption/decryption tests
7. Sync logic tests
8. Property tests for:
   - Quality score aggregation (Property 3)
   - PAN format validation (Property 4)
   - OCR confidence scoring (Property 5)
   - Document encryption (Property 8)
   - Encryption key uniqueness (Property 9)
   - Metadata persistence (Property 10)
   - Offline storage (Property 11)
   - Sync retry logic (Property 13)
   - Name matching (Property 15)
   - Face recognition (Property 16)
   - DOB consistency (Property 17)
   - Address normalization (Property 18)
   - Confidence calculation (Property 19)
   - All verification properties (Properties 23-31)

**Integration Tests:**
1. End-to-end document upload flow
2. Complete verification workflow
3. Offline-to-online sync flow
4. Government API integration tests (with mocked responses)
5. Multi-language flow tests

### Test Data Generation

**For Property-Based Tests:**
- Generate random document images with varying quality attributes
- Generate random names with Indian name patterns
- Generate random PAN numbers matching the format
- Generate random Aadhaar numbers (12 digits)
- Generate random face images for recognition tests
- Generate random network conditions for offline tests

**For Unit Tests:**
- Use real sample documents (anonymized)
- Use known edge cases (very dark images, blurry images, tilted documents)
- Use specific error scenarios (API timeouts, invalid responses)

### Continuous Testing

- Run unit tests on every commit
- Run property-based tests on every pull request
- Run integration tests nightly
- Monitor test execution time and optimize slow tests
- Maintain test coverage above 80% for critical paths
