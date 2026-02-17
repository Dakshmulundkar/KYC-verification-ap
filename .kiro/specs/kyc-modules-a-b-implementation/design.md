# Design Document: KYC Modules A & B Implementation

## Overview

This design document specifies the technical implementation for Module A (Document Upload & Management) and Module B (AI Verification & Cross-Validation Engine) of the Universal Banking KYC mobile application.

**Module A** provides a comprehensive document capture and management system with real-time quality validation, OCR extraction, voice guidance, and encrypted storage. It serves as the data collection layer for the KYC process.

**Module B** implements an automated AI verification engine that performs 10 comprehensive checks including government API integration, face recognition, liveness detection, name matching, and fraud screening. It operates with zero human intervention, providing confidence scores and detailed reports.

The system is built on React Native (frontend) with Node.js/Express and Python FastAPI (backend), utilizing MongoDB for metadata storage and AWS S3 for encrypted document storage.

## Architecture

### System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     MOBILE APP (React Native)                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────┐         ┌──────────────────────┐    │
│  │   Module A Screen    │    →    │   Module B Screen    │    │
│  │  Document Upload     │         │  Verification        │    │
│  │  - Camera Preview    │         │  - Progress Display  │    │
│  │  - Quality Overlay   │         │  - Real-time Status  │    │
│  │  - Voice Assistant   │         │  - Report View       │    │
│  └──────────────────────┘         └──────────────────────┘    │
│           │                                  │                  │
└───────────┼──────────────────────────────────┼──────────────────┘
            │                                  │
            ▼                                  ▼
┌─────────────────────────────────────────────────────────────────┐
│                    BACKEND SERVICES                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Module A Services (Node.js + Python)        │  │
│  │  - Document Upload API                                   │  │
│  │  - Quality Check Service (OpenCV)                        │  │
│  │  - OCR Service (Tesseract)                               │  │
│  │  - Voice Command Processing (Google STT/TTS)             │  │
│  │  - Storage Service (S3 + MongoDB)                        │  │
│  │  - Encryption Service (AES-256)                          │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              Module B Services (Python + Node.js)        │  │
│  │  - Verification Orchestrator                             │  │
│  │  - PAN Verification (NSDL API)                           │  │
│  │  - Aadhaar Verification (UIDAI API)                      │  │
│  │  - Name Matching Service (Custom NLP)                    │  │
│  │  - Face Recognition (FaceNet)                            │  │
│  │  - Liveness Detection (Custom Model)                     │  │
│  │  - Fraud Detection Service                               │  │
│  │  - AML/PEP Screening                                     │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
            │                                  │
            ▼                                  ▼
┌─────────────────────┐         ┌─────────────────────────────┐
│   MongoDB           │         │   AWS S3                    │
│   - Documents       │         │   - Encrypted Images        │
│   - Verifications   │         │   - AES-256 Encryption      │
└─────────────────────┘         └─────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────────────┐
│              External APIs (Mock for Development)               │
│  - NSDL (PAN Verification)                                      │
│  - UIDAI (Aadhaar Verification)                                 │
│  - CKYC Registry                                                │
│  - AML/PEP Databases                                            │
└─────────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend:**
- React Native with Expo
- TypeScript
- React Navigation
- Expo Camera
- Expo Speech (Voice Assistant)
- AsyncStorage (Offline Mode)

**Backend:**
- Node.js with Express (API Gateway, Business Logic)
- Python FastAPI (AI/ML Services)
- TypeScript (Node.js services)
- Python 3.9+ (AI services)

**AI/ML:**
- OpenCV (Quality Checking)
- Tesseract OCR (Text Extraction)
- TensorFlow Lite (On-device Models)
- FaceNet (Face Recognition)
- Custom NLP Models (Name Matching)
- Google Cloud Speech-to-Text / Text-to-Speech

**Storage:**
- MongoDB (Document Metadata, Verification Results)
- AWS S3 (Encrypted Document Storage)
- AsyncStorage (Offline Cache)

**Security:**
- AES-256 Encryption
- JWT Authentication
- HTTPS/TLS
- Secure Key Management

## Components and Interfaces

### Module A Components

#### 1. DocumentUploadScreen (React Native)

**Purpose:** Main UI for document capture and management

**Key Features:**
- Tab-based interface for different document types
- Live camera preview with alignment guides
- Real-time quality feedback overlay
- Document list with completion status
- Voice assistant integration
- Offline mode indicator

**Props:**
```typescript
interface DocumentUploadScreenProps {
  navigation: NavigationProp;
  route: RouteProp;
}
```

**State:**
```typescript
interface DocumentUploadState {
  selectedTab: DocumentType;
  documents: Document[];
  isCapturing: boolean;
  qualityMetrics: QualityMetrics | null;
  voiceAssistantActive: boolean;
  offlineMode: boolean;
  syncStatus: SyncStatus;
}
```

#### 2. QualityCheckService (Python)

**Purpose:** Real-time document quality validation using computer vision

**Interface:**
```python
class QualityCheckService:
    def check_document_quality(self, image: np.ndarray) -> QualityResult:
        """
        Analyzes document image quality
        Returns: QualityResult with score, issues, and can_proceed flag
        """
        pass
    
    def check_brightness(self, image: np.ndarray) -> BrightnessResult:
        """Checks if image brightness is adequate"""
        pass
    
    def check_blur(self, image: np.ndarray) -> BlurResult:
        """Detects blur using Laplacian variance"""
        pass
    
    def check_corners(self, image: np.ndarray) -> CornerResult:
        """Verifies all document corners are visible"""
        pass
    
    def detect_rotation(self, image: np.ndarray) -> float:
        """Returns rotation angle in degrees"""
        pass
```

**Quality Metrics:**
```typescript
interface QualityMetrics {
  score: number; // 0-100
  brightness: { passed: boolean; score: number; };
  blur: { passed: boolean; score: number; };
  corners: { passed: boolean; score: number; };
  rotation: { angle: number; passed: boolean; };
  issues: string[];
  canProceed: boolean;
}
```

#### 3. OCRService (Python)

**Purpose:** Extract structured data from document images

**Interface:**
```python
class OCRService:
    def extract_pan_data(self, image: np.ndarray) -> PANData:
        """Extracts PAN number, name, DOB from PAN card"""
        pass
    
    def extract_aadhaar_data(self, image: np.ndarray) -> AadhaarData:
        """Extracts Aadhaar number, name, DOB, address"""
        pass
    
    def preprocess_image(self, image: np.ndarray) -> np.ndarray:
        """Preprocesses image for better OCR accuracy"""
        pass
    
    def validate_pan_format(self, pan: str) -> bool:
        """Validates PAN format: [A-Z]{5}[0-9]{4}[A-Z]"""
        pass
```

**Data Models:**
```typescript
interface PANData {
  panNumber: string;
  name: string;
  dob: string;
  signatureDetected: boolean;
  confidence: number;
}

interface AadhaarData {
  aadhaarNumber: string;
  name: string;
  dob: string;
  address: string;
  gender: string;
  confidence: number;
}
```

#### 4. VoiceAssistantService (Node.js)

**Purpose:** Voice-guided interface for accessibility

**Interface:**
```typescript
class VoiceAssistantService {
  async processVoiceCommand(audio: Buffer, language: string): Promise<VoiceCommand>;
  async textToSpeech(text: string, language: string): Promise<Buffer>;
  async provideGuidance(context: string): Promise<string>;
}

interface VoiceCommand {
  transcript: string;
  intent: string;
  parameters: Record<string, any>;
  action: string;
}
```

**Supported Commands:**
- "Upload PAN" → Navigate to PAN tab
- "Take selfie" → Activate camera for selfie
- "Check quality" → Read quality score aloud
- "What's next?" → Provide next step guidance
- "Is this good?" → Evaluate current document quality

#### 5. StorageService (Node.js)

**Purpose:** Secure document storage with encryption

**Interface:**
```typescript
class StorageService {
  async uploadDocument(
    userId: string,
    documentType: string,
    file: Buffer,
    metadata: DocumentMetadata
  ): Promise<Document>;
  
  async encryptFile(file: Buffer): Promise<EncryptedFile>;
  async decryptFile(encryptedFile: EncryptedFile): Promise<Buffer>;
  
  async getDocument(documentId: string): Promise<Document>;
  async listDocuments(userId: string): Promise<Document[]>;
  
  async syncOfflineDocuments(userId: string): Promise<SyncResult>;
}

interface EncryptedFile {
  data: Buffer;
  encryptionKeyId: string;
  iv: Buffer;
}
```

#### 6. DocumentController (Node.js)

**Purpose:** API endpoints for document operations

**Endpoints:**

```typescript
// POST /api/documents/upload
interface UploadRequest {
  user_id: string;
  document_type: string;
  image: string; // base64
  captured_at: string;
}

interface UploadResponse {
  document_id: string;
  quality_score: number;
  issues: string[];
  can_proceed: boolean;
  extracted_data: PANData | AadhaarData;
  ocr_confidence: number;
}

// POST /api/documents/validate
interface ValidateRequest {
  document_id: string;
}

interface ValidateResponse {
  valid: boolean;
  checks: QualityMetrics;
  fraud_indicators: string[];
  final_score: number;
}

// GET /api/documents/list
interface ListRequest {
  user_id: string;
}

interface ListResponse {
  documents: Document[];
}

// POST /api/documents/request-more
interface RequestMoreRequest {
  user_id: string;
  required_documents: string[];
  reason: string;
}

interface RequestMoreResponse {
  notification_sent: boolean;
  message: string;
}
```

### Module B Components

#### 1. VerificationProgressScreen (React Native)

**Purpose:** Display real-time verification progress

**Key Features:**
- Progress bar showing completed checks
- Individual check status with confidence scores
- Estimated time remaining
- Detailed explanations for each check
- Issue resolution guidance
- Final report view

**Props:**
```typescript
interface VerificationProgressScreenProps {
  navigation: NavigationProp;
  route: RouteProp;
  verificationId: string;
}
```

**State:**
```typescript
interface VerificationProgressState {
  verificationId: string;
  overallStatus: VerificationStatus;
  overallScore: number;
  checks: VerificationChecks;
  estimatedTimeRemaining: number;
  issues: Issue[];
}
```

#### 2. VerificationOrchestrator (Python)

**Purpose:** Coordinates all verification checks

**Interface:**
```python
class VerificationOrchestrator:
    async def start_verification(self, user_id: str) -> str:
        """Initiates verification workflow, returns verification_id"""
        pass
    
    async def run_all_checks(self, verification_id: str) -> VerificationResult:
        """Runs all 10 checks in parallel where possible"""
        pass
    
    async def get_status(self, verification_id: str) -> VerificationStatus:
        """Returns current status of all checks"""
        pass
    
    async def generate_report(self, verification_id: str) -> VerificationReport:
        """Generates final verification report"""
        pass
```

**Verification Flow:**
```
1. Fetch documents from Module A
2. Run checks in parallel:
   - Group 1 (Independent): PAN, Aadhaar OTP, Fraud Check
   - Group 2 (Depends on Group 1): Name Matching, DOB Consistency
   - Group 3 (Depends on documents): Face Recognition, Liveness
   - Group 4 (Independent): CKYC, AML/PEP
   - Group 5 (Depends on PAN+Aadhaar): PAN-Aadhaar Link, Address
3. Calculate overall confidence score
4. Generate report
```

#### 3. PANVerificationService (Python)

**Purpose:** Verify PAN with NSDL API

**Interface:**
```python
class PANVerificationService:
    async def verify_pan(
        self,
        pan_number: str,
        name: str,
        dob: str
    ) -> PANVerificationResult:
        """Verifies PAN with NSDL API"""
        pass
    
    async def check_pan_aadhaar_link(
        self,
        pan_number: str,
        aadhaar_number: str
    ) -> LinkageResult:
        """Checks if PAN is linked to Aadhaar"""
        pass
```

**Mock Implementation for Development:**
```python
class MockNSDLAPI:
    def verify_pan(self, pan: str, name: str, dob: str) -> dict:
        # Simulate API delay
        time.sleep(random.uniform(2, 5))
        
        # Mock validation logic
        if self._is_valid_pan_format(pan):
            return {
                "valid": True,
                "pan_status": "E",  # Existing and valid
                "name_on_pan": name,
                "dob_match": True,
                "nsdl_verified": True
            }
        return {"valid": False, "error": "Invalid PAN"}
```

#### 4. AadhaarVerificationService (Python)

**Purpose:** Verify Aadhaar with UIDAI API using OTP

**Interface:**
```python
class AadhaarVerificationService:
    async def send_otp(
        self,
        aadhaar_number: str,
        mobile: str
    ) -> OTPResponse:
        """Sends OTP to Aadhaar-linked mobile"""
        pass
    
    async def verify_otp(
        self,
        txn_id: str,
        otp: str
    ) -> AadhaarVerificationResult:
        """Verifies OTP and retrieves Aadhaar data"""
        pass
```

**Mock Implementation:**
```python
class MockUIDAIAPI:
    def send_otp(self, aadhaar: str, mobile: str) -> dict:
        txn_id = f"txn_{uuid.uuid4().hex[:12]}"
        # Store OTP (in real system, UIDAI sends it)
        self.otps[txn_id] = "123456"
        return {
            "otp_sent": True,
            "txn_id": txn_id,
            "expires_in": 180
        }
    
    def verify_otp(self, txn_id: str, otp: str) -> dict:
        if self.otps.get(txn_id) == otp:
            return {
                "valid": True,
                "aadhaar_data": {
                    "name": "Rajesh Kumar Sharma",
                    "dob": "01/01/1990",
                    "gender": "M",
                    "address": "123 MG Road, Bangalore 560001",
                    "photo_base64": "..."
                }
            }
        return {"valid": False, "error": "Invalid OTP"}
```

#### 5. NameMatchingService (Python)

**Purpose:** AI-powered fuzzy name matching for Indian names

**Interface:**
```python
class NameMatchingService:
    def match_names(self, name1: str, name2: str) -> NameMatchResult:
        """Compares two names accounting for Indian conventions"""
        pass
    
    def normalize_name(self, name: str) -> str:
        """Removes honorifics, extra spaces, normalizes case"""
        pass
    
    def expand_initials(self, name: str) -> List[str]:
        """Generates possible expansions for initials"""
        pass
    
    def calculate_similarity(self, name1: str, name2: str) -> float:
        """Calculates similarity score using multiple algorithms"""
        pass
```

**Algorithm:**
```python
def match_names(self, name1: str, name2: str) -> NameMatchResult:
    # 1. Normalize both names
    norm1 = self.normalize_name(name1)
    norm2 = self.normalize_name(name2)
    
    # 2. Check exact match
    if norm1 == norm2:
        return NameMatchResult(score=100, level="EXACT")
    
    # 3. Check initial patterns (R K Sharma vs Rajesh Kumar Sharma)
    if self._matches_initial_pattern(norm1, norm2):
        return NameMatchResult(score=90, level="HIGH_CONFIDENCE")
    
    # 4. Calculate Levenshtein distance
    lev_score = self._levenshtein_similarity(norm1, norm2)
    
    # 5. Calculate Jaro-Winkler similarity
    jw_score = self._jaro_winkler_similarity(norm1, norm2)
    
    # 6. Calculate phonetic similarity (Soundex)
    phonetic_score = self._phonetic_similarity(norm1, norm2)
    
    # 7. Weighted average
    final_score = (lev_score * 0.4 + jw_score * 0.4 + phonetic_score * 0.2)
    
    if final_score >= 85:
        level = "HIGH_CONFIDENCE"
    elif final_score >= 70:
        level = "MEDIUM_CONFIDENCE"
    else:
        level = "LOW_CONFIDENCE"
    
    return NameMatchResult(score=final_score, level=level)
```

#### 6. FaceRecognitionService (Python)

**Purpose:** Face matching across documents using FaceNet

**Interface:**
```python
class FaceRecognitionService:
    def extract_face_embedding(self, image: np.ndarray) -> np.ndarray:
        """Extracts 128-dimensional face embedding using FaceNet"""
        pass
    
    def compare_faces(
        self,
        face1_img: np.ndarray,
        face2_img: np.ndarray
    ) -> FaceMatchResult:
        """Compares two face images"""
        pass
    
    def match_multiple_faces(
        self,
        faces: List[Tuple[str, np.ndarray]]
    ) -> MultiMatchResult:
        """Matches multiple faces (PAN, Aadhaar, Selfie)"""
        pass
```

**Implementation:**
```python
from deepface import DeepFace

def compare_faces(self, face1_img, face2_img) -> FaceMatchResult:
    result = DeepFace.verify(
        img1_path=face1_img,
        img2_path=face2_img,
        model_name='Facenet',
        distance_metric='cosine',
        enforce_detection=True
    )
    
    # Convert distance to similarity (0-100)
    similarity = (1 - result['distance']) * 100
    same_person = similarity > 70
    
    return FaceMatchResult(
        match_score=round(similarity, 2),
        same_person=same_person,
        confidence=round(similarity, 2)
    )
```

#### 7. LivenessDetectionService (Python)

**Purpose:** Detect if selfie is from live person

**Interface:**
```python
class LivenessDetectionService:
    def detect_liveness(
        self,
        image: np.ndarray,
        video_frames: Optional[List[np.ndarray]] = None
    ) -> LivenessResult:
        """Detects if image is from live person"""
        pass
    
    def detect_blink(self, frames: List[np.ndarray]) -> bool:
        """Detects eye blink in video frames"""
        pass
    
    def analyze_depth(self, image: np.ndarray) -> float:
        """Estimates depth to detect flat surfaces"""
        pass
    
    def analyze_texture(self, image: np.ndarray) -> float:
        """Analyzes texture to detect printed photos"""
        pass
```

**Algorithm:**
```python
def detect_liveness(self, image, video_frames=None) -> LivenessResult:
    checks = {
        'blink_detected': False,
        'micro_movements': False,
        'depth_analysis': False,
        'texture_analysis': False
    }
    
    # If video frames provided, check for blink
    if video_frames:
        ear_values = [self._calculate_eye_aspect_ratio(f) for f in video_frames]
        if min(ear_values) < 0.2 and max(ear_values) > 0.25:
            checks['blink_detected'] = True
        
        # Check for natural micro-movements
        positions = [self._detect_face_position(f) for f in video_frames]
        if self._has_natural_movement(positions):
            checks['micro_movements'] = True
    
    # Depth analysis
    depth_map = self._estimate_depth(image)
    if self._has_realistic_depth(depth_map):
        checks['depth_analysis'] = True
    
    # Texture analysis
    texture_score = self._analyze_texture(image)
    if texture_score > 0.7:
        checks['texture_analysis'] = True
    
    passed_checks = sum(checks.values())
    confidence = (passed_checks / len(checks)) * 100
    
    return LivenessResult(
        is_live=confidence > 75,
        confidence=round(confidence, 2),
        checks=checks
    )
```

#### 8. FraudDetectionService (Node.js)

**Purpose:** Detect fraudulent behavior patterns

**Interface:**
```typescript
class FraudDetectionService {
  async analyzeFraudRisk(
    userId: string,
    deviceId: string,
    ipAddress: string,
    location: Location,
    sessionData: SessionData
  ): Promise<FraudResult>;
  
  async checkDeviceFingerprint(deviceId: string): Promise<DeviceTrustScore>;
  async detectVPN(ipAddress: string): Promise<boolean>;
  async checkLocationConsistency(location: Location, address: string): Promise<boolean>;
}

interface FraudResult {
  fraudScore: number; // 0-1
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  flags: string[];
  deviceTrustScore: number;
  indicators: FraudIndicators;
}
```

#### 9. AMLPEPScreeningService (Python)

**Purpose:** Screen against AML and PEP databases

**Interface:**
```python
class AMLPEPScreeningService:
    async def screen_person(
        self,
        name: str,
        dob: str,
        country: str
    ) -> ScreeningResult:
        """Screens against PEP, sanctions, and watchlists"""
        pass
    
    async def check_pep_database(self, name: str) -> bool:
        """Checks if person is politically exposed"""
        pass
    
    async def check_sanctions_list(self, name: str) -> bool:
        """Checks against international sanctions lists"""
        pass
    
    async def calculate_risk_score(self, matches: List[Match]) -> int:
        """Calculates overall risk score 0-100"""
        pass
```

## Data Models

### Document Model (MongoDB)

```typescript
interface Document {
  _id: ObjectId;
  document_id: string;
  user_id: string;
  document_type: 'pan' | 'aadhaar_front' | 'aadhaar_back' | 'selfie' | 'signature' | 'income_proof' | 'employment_letter';
  
  // File storage
  file_path: string; // S3 path
  encrypted_file_path: string;
  encryption_key_id: string;
  
  // Quality metrics
  quality_score: number;
  quality_checks: {
    brightness: { passed: boolean; score: number; };
    blur: { passed: boolean; score: number; };
    corners: { passed: boolean; score: number; };
    text_readable: { passed: boolean; score: number; };
    rotation_angle: number;
  };
  issues: string[];
  can_proceed: boolean;
  
  // OCR extracted data
  extracted_data: PANData | AadhaarData | null;
  ocr_confidence: number;
  ocr_engine: string;
  
  // Status
  status: 'uploaded' | 'processing' | 'validated' | 'rejected';
  
  // Metadata
  uploaded_at: Date;
  validated_at: Date;
  file_size: number;
  mime_type: string;
  dimensions: { width: number; height: number; };
  
  // Offline mode
  synced: boolean;
  sync_attempts: number;
  last_sync_at: Date;
}
```

### Verification Model (MongoDB)

```typescript
interface Verification {
  _id: ObjectId;
  verification_id: string;
  user_id: string;
  
  // Overall status
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  overall_score: number;
  can_proceed: boolean;
  
  // Individual checks
  checks: {
    pan_verification: VerificationCheck;
    aadhaar_verification: VerificationCheck;
    name_matching: VerificationCheck;
    face_recognition: VerificationCheck;
    liveness_detection: VerificationCheck;
    dob_consistency: VerificationCheck;
    pan_aadhaar_link: VerificationCheck;
    address_verification: VerificationCheck;
    ckyc_check: VerificationCheck;
    aml_pep_screening: VerificationCheck;
    fraud_check: VerificationCheck;
  };
  
  // Timestamps
  started_at: Date;
  completed_at: Date;
  duration_seconds: number;
  
  // Issues detected
  issues: Issue[];
  
  // Audit trail
  audit_log: AuditEntry[];
}

interface VerificationCheck {
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  confidence: number;
  started_at: Date;
  completed_at: Date;
  result: any; // Check-specific result data
}

interface Issue {
  check_name: string;
  severity: 'low' | 'medium' | 'high';
  message: string;
  suggestion: string;
}

interface AuditEntry {
  timestamp: Date;
  event: string;
  details: any;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

