# KYC Document Verification App

A comprehensive mobile application for KYC (Know Your Customer) document verification built with React Native, Expo Go, and Node.js/Express backend.

## 📚 Documentation

- **[PROJECT-STATUS.md](PROJECT-STATUS.md)** - Current project status and what's completed
- **[SETUP.md](SETUP.md)** - Detailed first-time setup guide with troubleshooting
- **[CHECKLIST.md](CHECKLIST.md)** - Quick checklist to verify your setup
- **[QUICK-REFERENCE.md](QUICK-REFERENCE.md)** - Command reference and common solutions
- **[CONTRIBUTING.md](CONTRIBUTING.md)** - Guide for contributing to the project
- **README.md** (this file) - Complete project documentation

> **First time here?** Start with [SETUP.md](SETUP.md) for step-by-step instructions!
> **Want to contribute?** Check out [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines!

## Features

### ✅ Completed Features

1. **Multilingual Support** (Hindi, Telugu, English, Marathi)
   - Language selection on first launch
   - Dynamic UI translation
   - Voice assistant in selected language

2. **Document Upload & Management**
   - Camera integration with live preview
   - Gallery upload option
   - Real-time quality checks (brightness, blur, corners, rotation)
   - OCR extraction for PAN and Aadhaar
   - Document progress tracking
   - Offline mode with auto-sync

3. **AI Verification Engine**
   - 10 automated verification checks:
     - PAN verification (mock NSDL API)
     - Aadhaar verification (mock UIDAI API)
     - Name matching with Indian name patterns
     - Face recognition
     - Liveness detection
     - DOB consistency check
     - PAN-Aadhaar linkage verification
     - Address normalization
     - CKYC registry check
     - AML/PEP screening
   - Real-time progress tracking
   - Overall confidence score calculation

4. **Voice Assistant**
   - Context-aware voice guidance
   - Voice command recognition
   - Text-to-speech in multiple languages
   - Commands: "Upload PAN", "Take selfie", "Check quality", "What's next"
   - Screen reader functionality - reads all on-screen text for accessibility
   - Full accessibility support with labels and hints

5. **Dynamic Document Requirements**
   - Base documents always required
   - Bank-specific additional documents
   - Required/optional document marking
   - Validation before proceeding to verification

## Tech Stack

### Frontend
- React Native with Expo Go
- TypeScript
- React Navigation (tab-based)
- React Native Paper (Material Design)
- i18next (multilingual support)
- Expo Camera
- Expo Image Picker
- Expo Speech (TTS)
- Expo File System (offline storage)
- Axios (API calls)

### Backend
- Node.js with Express.js
- TypeScript
- MongoDB (document metadata)
- AWS S3 (encrypted document storage)
- Sharp (image quality analysis)
- Tesseract.js (OCR)
- AES-256 encryption

## Project Structure

```
kyc-document-verification/
├── src/
│   ├── components/
│   │   └── VoiceAssistant.tsx
│   ├── i18n/
│   │   ├── config.ts
│   │   └── locales/
│   │       ├── en.json
│   │       ├── hi.json
│   │       ├── te.json
│   │       └── mr.json
│   └── screens/
│       ├── DashboardScreen.tsx
│       ├── DocumentUploadScreen.tsx
│       ├── VerificationProgressScreen.tsx
│       ├── ResultsScreen.tsx
│       ├── SettingsScreen.tsx
│       └── LanguageSelectionScreen.tsx
├── backend/
│   └── src/
│       ├── controllers/
│       │   ├── documentController.ts
│       │   └── verificationController.ts
│       ├── services/
│       │   ├── qualityCheckService.ts
│       │   ├── ocrService.ts
│       │   ├── storageService.ts
│       │   ├── verificationService.ts
│       │   └── reportService.ts
│       ├── routes/
│       │   ├── documentRoutes.ts
│       │   └── verificationRoutes.ts
│       ├── config/
│       │   └── database.ts
│       └── server.ts
├── App.tsx
├── package.json
└── README.md
```

## Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- AWS account (for S3 storage) - or use mock credentials for development
- Expo Go app on your mobile device (download from App Store/Play Store)

### Quick Start (Recommended)

1. **Clone the repository and install all dependencies:**
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
npm run backend:install
```

2. **Configure backend environment:**
```bash
# The .env file is already created with development defaults
# Edit backend/.env if you need to change MongoDB URI or AWS credentials
```

3. **Start MongoDB (if running locally):**
```bash
# On Windows with MongoDB installed:
net start MongoDB

# On Mac with Homebrew:
brew services start mongodb-community

# Or use MongoDB Atlas (cloud) - update MONGODB_URI in backend/.env
```

4. **Start backend server:**
```bash
# On Windows:
start-backend.bat

# On Unix/Mac:
./start-backend.sh

# Or use npm script:
npm run backend
```

5. **Start Expo development server (in a new terminal):**
```bash
npm start
```

6. **Open Expo Go app on your mobile device and scan the QR code**

### Verify Your Setup

After installation, run the verification script to check if everything is configured correctly:

```bash
npm run verify
```

This will check:
- Node.js version
- Frontend and backend dependencies
- Configuration files
- MongoDB setup
- TypeScript configurations

### Manual Setup (Alternative)

If you prefer to set up each component manually:

#### Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. Start Expo development server:
```bash
npm start
```

3. Scan QR code with Expo Go app on your mobile device

#### Backend Setup

1. Navigate to backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. The `.env` file is already created with development defaults:
```
PORT=3000
MONGODB_URI=mongodb://localhost:27017/kyc_verification
AWS_ACCESS_KEY_ID=mock_access_key_for_development
AWS_SECRET_ACCESS_KEY=mock_secret_key_for_development
AWS_REGION=us-east-1
S3_BUCKET_NAME=kyc-documents-dev
ENCRYPTION_KEY=dev_encryption_key_32_chars!!
```

4. Start backend server:
```bash
npm run dev
```

## Troubleshooting

### Setup Issues

1. **"Module not found" or TypeScript errors**
   - Run the verification script: `npm run verify`
   - Ensure all dependencies are installed:
     ```bash
     npm install
     npm run backend:install
     ```
   - Clear caches and reinstall:
     ```bash
     # Frontend
     rm -rf node_modules package-lock.json
     npm install
     
     # Backend
     cd backend
     rm -rf node_modules package-lock.json
     npm install
     ```
   - Restart your IDE/editor to reload TypeScript language server

2. **Backend TypeScript errors in IDE**
   - The backend tsconfig.json is configured for Node.js
   - Make sure @types/node is installed: `cd backend && npm install`
   - Restart your IDE to reload the TypeScript configuration
   - These errors should not prevent the backend from running with `npm run dev`

### Runtime Issues

1. **"Cannot connect to backend"**
   - Ensure backend server is running on port 3000
   - Check backend terminal for errors
   - Verify MongoDB is running (if using local MongoDB)
   - Update `BACKEND_URL` in `src/screens/DocumentUploadScreen.tsx` to your local IP if testing on physical device:
     ```typescript
     // Find your local IP: ipconfig (Windows) or ifconfig (Mac/Linux)
     const BACKEND_URL = 'http://192.168.1.XXX:3000';
     ```

2. **"Camera permission denied"**
   - Grant camera permissions in your device settings
   - Restart the Expo Go app
   - On iOS: Settings > Expo Go > Camera
   - On Android: Settings > Apps > Expo Go > Permissions > Camera

3. **MongoDB connection errors**
   - Ensure MongoDB is running:
     ```bash
     # Windows
     net start MongoDB
     
     # Mac
     brew services start mongodb-community
     
     # Linux
     sudo systemctl start mongod
     ```
   - Or use MongoDB Atlas (cloud):
     - Sign up at https://www.mongodb.com/cloud/atlas
     - Create a free cluster
     - Get connection string and update `MONGODB_URI` in `backend/.env`

4. **S3 upload errors**
   - For development, the app works with mock AWS credentials (already in .env)
   - For production, configure real AWS credentials:
     - Create S3 bucket in AWS Console
     - Create IAM user with S3 access
     - Update AWS credentials in `backend/.env`

5. **Expo Go app issues**
   - Clear Expo cache: `expo start -c`
   - Update Expo Go app to latest version
   - Try tunnel mode: `expo start --tunnel`
   - Check if your phone and computer are on the same network

### Development Tips

- Use `npm run verify` to check your setup anytime
- Backend runs on `http://localhost:3000` by default
- Frontend polls backend every 2 seconds during verification
- All documents are encrypted with AES-256 before storage
- OCR and quality checks run automatically on upload
- Check backend logs for detailed error messages
- Use `expo start --tunnel` if you're having network issues

## API Endpoints

### Document APIs
- `POST /api/documents/upload` - Upload document with quality check and OCR
- `POST /api/documents/validate` - Validate document quality
- `GET /api/documents/list` - List user documents
- `POST /api/documents/sync` - Sync offline documents
- `POST /api/documents/requirements` - Get dynamic document requirements

### Verification APIs
- `POST /api/verification/start` - Start verification workflow
- `GET /api/verification/status` - Get verification status (polling)

## Usage

### Quick Commands Reference

```bash
# Verify setup
npm run verify

# Install all dependencies
npm install
npm run backend:install

# Start backend server
npm run backend              # Cross-platform
start-backend.bat           # Windows
./start-backend.sh          # Unix/Mac

# Start frontend
npm start                   # Normal mode
npm start -- --tunnel       # Tunnel mode (for network issues)
npm start -- -c             # Clear cache

# Development
npm run android             # Open on Android emulator
npm run ios                 # Open on iOS simulator
```

### Application Flow

1. **Language Selection**: Choose your preferred language on first launch
2. **Document Upload**: 
   - Navigate to Document Upload tab
   - Select document type (PAN, Aadhaar, etc.)
   - Capture photo or upload from gallery
   - Review quality score and OCR results
   - Accept or retake photo
3. **Voice Assistant**: Tap microphone icon for voice guidance and commands
4. **Verification**: 
   - Navigate to Verification tab
   - Start verification process
   - Monitor real-time progress
5. **Results**: View final verification results and download report

## Security Features

- AES-256 encryption for all documents
- Unique encryption keys per user
- No unencrypted storage on device or server
- Secure API communication
- Fraud detection and risk scoring

## Compliance

- RBI KYC regulations
- Data privacy standards
- Secure document handling
- Audit trail for all operations

## Future Enhancements

- Real government API integration (NSDL, UIDAI, CKYC)
- Advanced face recognition with liveness detection
- Biometric authentication
- Multi-factor authentication
- Enhanced fraud detection algorithms
- Real-time notifications
- Document expiry tracking

## License

MIT License - see [LICENSE](LICENSE) file for details

## Support

For issues or questions, please check the documentation files or create an issue in the repository.
