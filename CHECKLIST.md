# Quick Start Checklist

Use this checklist to ensure you have everything set up correctly.

## Prerequisites
- [ ] Node.js v18+ installed (`node --version`)
- [ ] MongoDB installed or MongoDB Atlas account created
- [ ] Expo Go app installed on mobile device
- [ ] Phone and computer on same WiFi network

## Installation
- [ ] Run `npm install` (frontend dependencies)
- [ ] Run `npm run backend:install` (backend dependencies)
- [ ] Run `npm run verify` (all checks pass or only warnings)

## Configuration
- [ ] `backend/.env` file exists
- [ ] MongoDB URI configured in `backend/.env`
- [ ] MongoDB is running (local) or accessible (Atlas)

## Running the App
- [ ] Backend server started (`npm run backend` or `start-backend.bat`)
- [ ] Backend shows "Server is running on port 3000"
- [ ] Backend shows "MongoDB connected successfully"
- [ ] Frontend started (`npm start`)
- [ ] QR code visible in terminal
- [ ] App loaded in Expo Go on mobile device

## Testing Basic Features
- [ ] Language selection screen appears on first launch
- [ ] Can select a language (Hindi/Telugu/English/Marathi)
- [ ] Dashboard screen loads
- [ ] Can navigate between tabs
- [ ] Document Upload screen loads
- [ ] Camera permission granted
- [ ] Can capture or upload a photo
- [ ] Backend processes the document (quality check + OCR)
- [ ] Voice assistant button works (microphone icon)

## Common Issues Fixed
- [ ] If "Cannot connect to backend": Updated BACKEND_URL with local IP
- [ ] If camera not working: Granted camera permissions in phone settings
- [ ] If modules not found: Cleared cache with `npm start -- -c`
- [ ] If TypeScript errors: Restarted IDE/editor

## Ready for Development
- [ ] All features working
- [ ] No critical errors in terminals
- [ ] Can upload documents successfully
- [ ] Backend logs show successful processing
- [ ] Ready to start customizing!

---

**All checked?** Great! You're ready to develop. Check [README.md](README.md) for full documentation.

**Having issues?** See [SETUP.md](SETUP.md) for detailed troubleshooting.
