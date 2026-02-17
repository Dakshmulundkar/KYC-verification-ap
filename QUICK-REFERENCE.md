# Quick Reference Card

## Essential Commands

### Setup (One Time)
```bash
npm install                    # Install frontend
npm run backend:install        # Install backend
npm run verify                 # Check setup
```

### Daily Development
```bash
npm run backend               # Start backend (Terminal 1)
npm start                     # Start frontend (Terminal 2)
```

### Troubleshooting
```bash
npm start -- -c               # Clear cache
npm run verify                # Check setup
```

## File Locations

### Frontend
- **Screens**: `src/screens/`
- **Components**: `src/components/`
- **Translations**: `src/i18n/locales/`
- **Navigation**: `src/types/navigation.ts`
- **Main App**: `App.tsx`

### Backend
- **Controllers**: `backend/src/controllers/`
- **Services**: `backend/src/services/`
- **Routes**: `backend/src/routes/`
- **Config**: `backend/src/config/`
- **Environment**: `backend/.env`

## API Endpoints

### Documents
```
POST /api/documents/upload          # Upload document
POST /api/documents/validate        # Validate document
GET  /api/documents/list            # List documents
POST /api/documents/sync            # Sync offline docs
POST /api/documents/requirements    # Get requirements
```

### Verification
```
POST /api/verification/start        # Start verification
GET  /api/verification/status       # Check status
```

## Environment Variables

### Backend (.env)
```bash
PORT=3000                           # Server port
MONGODB_URI=mongodb://...           # Database
AWS_ACCESS_KEY_ID=...               # S3 access
AWS_SECRET_ACCESS_KEY=...           # S3 secret
S3_BUCKET_NAME=...                  # S3 bucket
ENCRYPTION_KEY=...                  # AES-256 key
```

## Common Issues & Fixes

| Issue | Fix |
|-------|-----|
| Cannot connect to backend | Update BACKEND_URL with local IP |
| Camera not working | Grant permissions in phone settings |
| Module not found | Run `npm install` and `npm run backend:install` |
| Port 3000 in use | Change PORT in backend/.env |
| MongoDB error | Start MongoDB or use Atlas |
| TypeScript errors | Restart IDE |

## Supported Languages

- English (en)
- Hindi (hi)
- Telugu (te)
- Marathi (mr)

## Document Types

- PAN Card
- Aadhaar Front
- Aadhaar Back
- Live Selfie
- Signature
- Income Proof (bank-specific)
- Bank Statement (bank-specific)

## Verification Checks

1. PAN verification (NSDL)
2. Aadhaar verification (UIDAI)
3. Name matching
4. Face recognition
5. Liveness detection
6. DOB consistency
7. PAN-Aadhaar linkage
8. Address normalization
9. CKYC registry check
10. AML/PEP screening

## Quality Checks

- Brightness (30-220 range)
- Blur detection (Laplacian variance > 100)
- Corner detection (4 corners)
- Rotation analysis (< 10° tilt)

## Voice Commands

- "Upload PAN"
- "Take selfie"
- "Check quality"
- "What's next"

## Accessibility Features

- Screen reader support - reads all on-screen text
- Voice guidance in multiple languages
- Accessibility labels on all interactive elements
- High contrast UI elements
- Large touch targets for easy interaction

## Useful Links

- [Full Documentation](README.md)
- [Setup Guide](SETUP.md)
- [Setup Checklist](CHECKLIST.md)
- [Expo Docs](https://docs.expo.dev/)
- [React Native Paper](https://callstack.github.io/react-native-paper/)
- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)

## Development Tips

1. Keep backend terminal open while developing
2. Use `expo start --tunnel` for network issues
3. Shake phone to access developer menu
4. Check backend logs for API errors
5. Use MongoDB Compass to view database
6. Test on real device for camera features
7. Use `console.log()` for debugging (check terminals)

## Project Structure
```
kyc-document-verification/
├── src/                    # Frontend source
│   ├── components/         # Reusable components
│   ├── screens/            # App screens
│   ├── i18n/              # Translations
│   └── types/             # TypeScript types
├── backend/               # Backend source
│   └── src/
│       ├── controllers/   # Request handlers
│       ├── services/      # Business logic
│       ├── routes/        # API routes
│       └── config/        # Configuration
├── App.tsx               # Main app entry
├── package.json          # Frontend deps
└── backend/package.json  # Backend deps
```

## Port Numbers

- Frontend: 8081 (Metro bundler)
- Backend: 3000 (Express server)
- MongoDB: 27017 (default local)

---

**Print this page for quick reference while developing!**
