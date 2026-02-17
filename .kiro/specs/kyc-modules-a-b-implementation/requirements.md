# Requirements Document

## Introduction

This document specifies the requirements for implementing Module A (Document Upload & Management) and Module B (AI Verification & Cross-Validation Engine) of the Universal Banking KYC mobile application. The system enables citizens to complete KYC verification for bank account opening through a fully automated, AI-powered process with zero manual intervention.

Module A handles document capture, quality validation, OCR extraction, and secure storage. Module B performs comprehensive AI-based verification including government API integration, face recognition, liveness detection, and fraud screening.

## Glossary

- **System**: The KYC Document Verification mobile application
- **Document_Upload_Module**: Module A responsible for document capture and management
- **Verification_Engine**: Module B responsible for AI verification and cross-validation
- **User**: The citizen applying for KYC verification
- **Quality_Checker**: AI service that validates document image quality
- **OCR_Service**: Optical Character Recognition service for data extraction
- **Voice_Assistant**: Voice-guided interface for accessibility
- **Storage_Service**: Encrypted document storage system (MongoDB + AWS S3)
- **Face_Recognition_Service**: AI service for face matching across documents
- **Liveness_Detector**: AI service to detect real person vs photo/video
- **Government_API**: External APIs (UIDAI, NSDL, CKYC) for verification
- **Verification_Report**: Final output containing all verification results
- **PAN**: Permanent Account Number (Indian tax ID)
- **Aadhaar**: Unique Identification Number (Indian national ID)
- **NSDL**: National Securities Depository Limited (PAN verification authority)
- **UIDAI**: Unique Identification Authority of India (Aadhaar authority)
- **CKYC**: Central KYC Registry
- **AML**: Anti-Money Laundering
- **PEP**: Politically Exposed Person

## Requirements

### Requirement 1: Document Upload and Capture

**User Story:** As a user, I want to upload all required KYC documents through my mobile device, so that I can complete the verification process without visiting a bank branch.

#### Acceptance Criteria

1. THE Document_Upload_Module SHALL support capture of PAN card, Aadhaar front, Aadhaar back, selfie, signature, and bank-specific documents
2. WHEN a user selects a document type, THE Document_Upload_Module SHALL provide camera preview with alignment guides
3. WHEN a user captures a document, THE Document_Upload_Module SHALL allow upload from camera or gallery
4. THE Document_Upload_Module SHALL display progress showing completed documents out of total required documents
5. WHEN all required documents are uploaded, THE Document_Upload_Module SHALL enable navigation to verification

### Requirement 2: Real-Time Document Quality Validation

**User Story:** As a user, I want immediate feedback on document quality, so that I can retake photos if needed before submission.

#### Acceptance Criteria

1. WHEN a document image is captured, THE Quality_Checker SHALL analyze brightness within 2 seconds
2. WHEN a document image is captured, THE Quality_Checker SHALL detect blur using Laplacian variance
3. WHEN a document image is captured, THE Quality_Checker SHALL verify all four corners are visible
4. WHEN a document image is captured, THE Quality_Checker SHALL detect rotation angle
5. WHEN a document image is captured, THE Quality_Checker SHALL calculate overall quality score from 0-100
6. IF quality score is below 70, THEN THE Quality_Checker SHALL reject the image with specific improvement suggestions
7. WHEN quality score is 70 or above, THE Quality_Checker SHALL allow the user to proceed
8. THE Quality_Checker SHALL display real-time quality metrics during camera preview

### Requirement 3: OCR Data Extraction

**User Story:** As a user, I want the system to automatically extract information from my documents, so that I don't have to manually type data.

#### Acceptance Criteria

1. WHEN a PAN card is uploaded, THE OCR_Service SHALL extract PAN number matching pattern [A-Z]{5}[0-9]{4}[A-Z]
2. WHEN a PAN card is uploaded, THE OCR_Service SHALL extract name from the document
3. WHEN a PAN card is uploaded, THE OCR_Service SHALL extract date of birth
4. WHEN an Aadhaar card is uploaded, THE OCR_Service SHALL extract Aadhaar number
5. WHEN an Aadhaar card is uploaded, THE OCR_Service SHALL extract name, DOB, and address
6. THE OCR_Service SHALL calculate confidence score for extracted data
7. WHEN OCR confidence is below 80%, THE OCR_Service SHALL allow manual correction
8. THE OCR_Service SHALL complete extraction within 3 seconds per document

### Requirement 4: Voice Guidance and Accessibility

**User Story:** As a user with visual impairment or low literacy, I want voice guidance throughout the upload process, so that I can complete KYC independently.

#### Acceptance Criteria

1. WHEN voice assistant is activated, THE Voice_Assistant SHALL provide step-by-step audio instructions
2. THE Voice_Assistant SHALL support voice commands for "Upload PAN", "Take selfie", "Check quality", "What's next"
3. WHEN a quality issue is detected, THE Voice_Assistant SHALL announce the issue and correction steps
4. THE Voice_Assistant SHALL read extracted OCR data aloud for user verification
5. THE Voice_Assistant SHALL support English and Hindi languages
6. THE Voice_Assistant SHALL respond to voice commands within 1 second

### Requirement 5: Encrypted Document Storage

**User Story:** As a user, I want my documents stored securely, so that my personal information is protected.

#### Acceptance Criteria

1. WHEN a document is uploaded, THE Storage_Service SHALL encrypt the file using AES-256 encryption
2. THE Storage_Service SHALL store encrypted files in AWS S3
3. THE Storage_Service SHALL store document metadata in MongoDB
4. THE Storage_Service SHALL generate unique document IDs for each upload
5. THE Storage_Service SHALL maintain file integrity checksums
6. WHEN documents are retrieved, THE Storage_Service SHALL decrypt files only for authorized requests
7. THE Storage_Service SHALL log all access attempts for audit purposes

### Requirement 6: Offline Mode Support

**User Story:** As a user in an area with poor connectivity, I want to upload documents offline, so that I can complete the process when internet is unavailable.

#### Acceptance Criteria

1. WHEN internet is unavailable, THE Document_Upload_Module SHALL save documents locally using AsyncStorage
2. WHEN internet connection is restored, THE Document_Upload_Module SHALL automatically sync pending uploads
3. THE Document_Upload_Module SHALL display sync status for each document
4. THE Document_Upload_Module SHALL retry failed uploads up to 3 times
5. WHEN offline mode is active, THE Document_Upload_Module SHALL display clear offline indicator

### Requirement 7: Dynamic Document Requirements

**User Story:** As a user applying for different bank products, I want to see only the documents required for my specific application, so that I don't upload unnecessary files.

#### Acceptance Criteria

1. THE Document_Upload_Module SHALL fetch base document requirements (PAN, Aadhaar, selfie, signature)
2. WHEN a bank and account type are selected, THE Document_Upload_Module SHALL fetch additional bank-specific requirements
3. THE Document_Upload_Module SHALL display document list with required and optional indicators
4. WHEN Module 3 requests additional documents, THE Document_Upload_Module SHALL notify the user and update the document list
5. THE Document_Upload_Module SHALL validate that all required documents are uploaded before allowing verification

### Requirement 8: PAN Verification with Government API

**User Story:** As a system, I want to verify PAN authenticity with NSDL, so that I can confirm the document is genuine and active.

#### Acceptance Criteria

1. WHEN verification starts, THE Verification_Engine SHALL call NSDL API with PAN number, name, and DOB
2. THE Verification_Engine SHALL verify PAN status is "E" (Existing and valid)
3. THE Verification_Engine SHALL compare name on PAN with extracted OCR data
4. THE Verification_Engine SHALL verify DOB matches across documents
5. THE Verification_Engine SHALL calculate confidence score for PAN verification
6. IF NSDL API is unavailable, THEN THE Verification_Engine SHALL retry up to 3 times with exponential backoff
7. THE Verification_Engine SHALL complete PAN verification within 10 seconds

### Requirement 9: Aadhaar Verification with OTP

**User Story:** As a system, I want to verify Aadhaar authenticity with UIDAI using OTP, so that I can confirm the user possesses the actual Aadhaar card.

#### Acceptance Criteria

1. WHEN verification starts, THE Verification_Engine SHALL send OTP to Aadhaar-linked mobile number
2. THE Verification_Engine SHALL provide 180 seconds for OTP entry
3. WHEN OTP is entered, THE Verification_Engine SHALL verify with UIDAI API
4. WHEN OTP is verified, THE Verification_Engine SHALL retrieve Aadhaar data including name, DOB, address, and photo
5. THE Verification_Engine SHALL use retrieved photo for face matching
6. IF OTP verification fails, THEN THE Verification_Engine SHALL allow up to 3 retry attempts
7. THE Verification_Engine SHALL complete Aadhaar verification within 30 seconds after OTP entry

### Requirement 10: AI-Powered Name Matching

**User Story:** As a system, I want to intelligently match names across documents accounting for Indian naming conventions, so that minor variations don't cause false rejections.

#### Acceptance Criteria

1. WHEN comparing names, THE Verification_Engine SHALL normalize names by removing honorifics (Shri, Smt, Dr, Mr, Mrs, Ms)
2. THE Verification_Engine SHALL recognize common initial patterns (R K Sharma = Rajesh Kumar Sharma)
3. THE Verification_Engine SHALL handle spelling variations and transliteration differences
4. THE Verification_Engine SHALL calculate match score from 0-100
5. WHEN match score is 85 or above, THE Verification_Engine SHALL classify as HIGH_CONFIDENCE match
6. WHEN match score is 70-84, THE Verification_Engine SHALL classify as MEDIUM_CONFIDENCE match
7. WHEN match score is below 70, THE Verification_Engine SHALL classify as LOW_CONFIDENCE match
8. THE Verification_Engine SHALL provide explanation for match decision

### Requirement 11: Face Recognition Across Documents

**User Story:** As a system, I want to verify that the person in PAN, Aadhaar, and selfie photos is the same individual, so that I can prevent identity fraud.

#### Acceptance Criteria

1. WHEN verification starts, THE Face_Recognition_Service SHALL extract face embeddings from PAN photo, Aadhaar photo, and selfie
2. THE Face_Recognition_Service SHALL compare selfie with PAN photo and calculate similarity score
3. THE Face_Recognition_Service SHALL compare selfie with Aadhaar photo and calculate similarity score
4. THE Face_Recognition_Service SHALL compare PAN photo with Aadhaar photo and calculate similarity score
5. WHEN all similarity scores are above 70%, THE Face_Recognition_Service SHALL confirm same person
6. THE Face_Recognition_Service SHALL use FaceNet model for face recognition
7. THE Face_Recognition_Service SHALL complete face matching within 15 seconds

### Requirement 12: Liveness Detection

**User Story:** As a system, I want to detect if the selfie is from a live person, so that I can prevent spoofing attacks using photos or videos.

#### Acceptance Criteria

1. WHEN analyzing selfie, THE Liveness_Detector SHALL check for blink detection if video frames are available
2. THE Liveness_Detector SHALL analyze micro-movements in facial features
3. THE Liveness_Detector SHALL perform depth analysis to detect flat surfaces
4. THE Liveness_Detector SHALL analyze texture to detect printed photos
5. THE Liveness_Detector SHALL calculate overall liveness confidence score
6. WHEN liveness confidence is above 75%, THE Liveness_Detector SHALL confirm live person
7. THE Liveness_Detector SHALL complete liveness detection within 10 seconds

### Requirement 13: Cross-Document Data Consistency

**User Story:** As a system, I want to verify that key data fields match across all documents, so that I can detect inconsistencies and potential fraud.

#### Acceptance Criteria

1. THE Verification_Engine SHALL extract DOB from PAN, Aadhaar, and other documents
2. THE Verification_Engine SHALL verify all DOB values match exactly
3. THE Verification_Engine SHALL normalize address formats for comparison
4. THE Verification_Engine SHALL calculate address similarity score accounting for format differences
5. WHEN address similarity is above 85%, THE Verification_Engine SHALL confirm address match
6. THE Verification_Engine SHALL verify PAN-Aadhaar linkage status with NSDL
7. THE Verification_Engine SHALL flag any inconsistencies for review

### Requirement 14: CKYC Registry Check

**User Story:** As a system, I want to check if the user is already KYC-verified in the Central KYC Registry, so that I can avoid duplicate verification.

#### Acceptance Criteria

1. WHEN verification starts, THE Verification_Engine SHALL query CKYC registry with PAN number
2. IF user exists in CKYC, THEN THE Verification_Engine SHALL retrieve existing KYC data
3. IF user exists in CKYC, THEN THE Verification_Engine SHALL compare with current submission
4. THE Verification_Engine SHALL complete CKYC check within 5 seconds
5. IF CKYC API is unavailable, THEN THE Verification_Engine SHALL proceed without CKYC data

### Requirement 15: AML and PEP Screening

**User Story:** As a system, I want to screen users against AML and PEP databases, so that I can comply with regulatory requirements.

#### Acceptance Criteria

1. WHEN verification starts, THE Verification_Engine SHALL screen name and DOB against PEP databases
2. THE Verification_Engine SHALL screen against sanctions lists
3. THE Verification_Engine SHALL screen against watchlists
4. THE Verification_Engine SHALL calculate risk score from 0-100
5. WHEN risk score is below 20, THE Verification_Engine SHALL classify as LOW risk
6. WHEN risk score is 20-50, THE Verification_Engine SHALL classify as MEDIUM risk
7. WHEN risk score is above 50, THE Verification_Engine SHALL classify as HIGH risk and flag for review
8. THE Verification_Engine SHALL complete AML/PEP screening within 10 seconds

### Requirement 16: Fraud Detection

**User Story:** As a system, I want to detect fraudulent behavior patterns, so that I can prevent account opening fraud.

#### Acceptance Criteria

1. THE Verification_Engine SHALL analyze device fingerprint for multiple account attempts
2. THE Verification_Engine SHALL detect VPN or proxy usage
3. THE Verification_Engine SHALL verify location consistency with provided address
4. THE Verification_Engine SHALL calculate device trust score
5. THE Verification_Engine SHALL calculate overall fraud score from 0-1
6. WHEN fraud score is below 0.1, THE Verification_Engine SHALL classify as LOW risk
7. WHEN fraud score is above 0.3, THE Verification_Engine SHALL flag for additional verification

### Requirement 17: Real-Time Verification Progress

**User Story:** As a user, I want to see real-time progress of all verification checks, so that I know the system is working and how long it will take.

#### Acceptance Criteria

1. THE Verification_Engine SHALL display status for all 10 verification checks
2. THE Verification_Engine SHALL update status every 2 seconds during verification
3. THE Verification_Engine SHALL display confidence score for each completed check
4. THE Verification_Engine SHALL show estimated time remaining
5. THE Verification_Engine SHALL display overall confidence score that updates in real-time
6. WHEN all checks are complete, THE Verification_Engine SHALL display final verification report

### Requirement 18: Verification Report Generation

**User Story:** As a user and bank, I want a comprehensive verification report, so that I can review all verification results and make informed decisions.

#### Acceptance Criteria

1. WHEN verification completes, THE Verification_Engine SHALL generate Verification_Report with all check results
2. THE Verification_Report SHALL include overall confidence score
3. THE Verification_Report SHALL include individual scores for all 10 checks
4. THE Verification_Report SHALL include extracted and verified data (name, PAN, Aadhaar, DOB)
5. THE Verification_Report SHALL include risk assessment (fraud score, AML/PEP results)
6. THE Verification_Report SHALL include timestamps for all checks
7. THE Verification_Report SHALL be downloadable as PDF
8. THE Verification_Report SHALL be digitally signed for authenticity

### Requirement 19: Error Handling and Recovery

**User Story:** As a user, I want clear guidance when verification issues occur, so that I can take corrective action.

#### Acceptance Criteria

1. WHEN a verification check fails, THE Verification_Engine SHALL provide specific error message
2. THE Verification_Engine SHALL suggest corrective actions for common issues
3. WHEN name matching confidence is low, THE Verification_Engine SHALL explain the mismatch and suggest re-upload or name update
4. WHEN face matching fails, THE Verification_Engine SHALL suggest retaking selfie with better lighting
5. WHEN liveness detection fails, THE Verification_Engine SHALL request video selfie
6. THE Verification_Engine SHALL allow users to proceed with warnings if confidence is 70-80%
7. THE Verification_Engine SHALL block proceeding if confidence is below 70%

### Requirement 20: API Integration and Data Exchange

**User Story:** As Module A and Module B, I want to exchange data seamlessly, so that verification can access all uploaded documents.

#### Acceptance Criteria

1. THE Document_Upload_Module SHALL provide GET /api/documents/list endpoint returning all user documents
2. THE Verification_Engine SHALL fetch documents from Module A before starting verification
3. THE Document_Upload_Module SHALL accept POST /api/documents/request-more for additional document requests
4. THE Verification_Engine SHALL provide GET /api/verification/status endpoint for real-time status polling
5. THE Verification_Engine SHALL provide POST /api/verification/start endpoint to initiate verification
6. ALL APIs SHALL respond within 5 seconds under normal load
7. ALL APIs SHALL implement proper error handling with descriptive error messages
