# KYC App - First Time Setup Guide

This guide will walk you through setting up the KYC Document Verification app for the first time.

## Prerequisites

Before you begin, make sure you have:

1. **Node.js v18 or higher** - [Download here](https://nodejs.org/)
2. **MongoDB** - Choose one:
   - Local: [Download MongoDB Community](https://www.mongodb.com/try/download/community)
   - Cloud: [MongoDB Atlas Free Tier](https://www.mongodb.com/cloud/atlas) (recommended for beginners)
3. **Expo Go app** on your mobile device:
   - [iOS App Store](https://apps.apple.com/app/expo-go/id982107779)
   - [Google Play Store](https://play.google.com/store/apps/details?id=host.exp.exponent)

## Step-by-Step Setup

### Step 1: Install Dependencies

Open your terminal in the project root directory and run:

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
npm run backend:install
```

Wait for both installations to complete. This may take a few minutes.

### Step 2: Verify Setup

Run the verification script to check if everything is installed correctly:

```bash
npm run verify
```

You should see green checkmarks (✅) for most items. Yellow warnings (⚠️) are okay, but red errors (❌) need to be fixed.

### Step 3: Configure MongoDB

The backend is already configured with default settings in `backend/.env`.

**Option A: Use Local MongoDB (if installed)**

1. Start MongoDB:
   ```bash
   # Windows
   net start MongoDB
   
   # Mac
   brew services start mongodb-community
   
   # Linux
   sudo systemctl start mongod
   ```

2. The default configuration in `backend/.env` should work:
   ```
   MONGODB_URI=mongodb://localhost:27017/kyc_verification
   ```

**Option B: Use MongoDB Atlas (Cloud - Recommended)**

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new cluster (free tier)
4. Click "Connect" and get your connection string
5. Update `backend/.env`:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/kyc_verification
   ```

### Step 4: Start the Backend Server

Open a terminal and run:

```bash
# Windows
start-backend.bat

# Mac/Linux
./start-backend.sh

# Or use npm script (works on all platforms)
npm run backend
```

You should see:
```
Server is running on port 3000
MongoDB connected successfully
```

**Keep this terminal window open!** The backend needs to keep running.

### Step 5: Start the Frontend

Open a **NEW terminal window** (keep the backend running) and run:

```bash
npm start
```

You should see:
```
› Metro waiting on exp://192.168.x.x:8081
› Scan the QR code above with Expo Go (Android) or the Camera app (iOS)
```

### Step 6: Open on Your Mobile Device

1. **Make sure your phone and computer are on the same WiFi network**

2. Open the Expo Go app on your phone

3. Scan the QR code from the terminal:
   - **iOS**: Use the Camera app to scan, then tap the notification
   - **Android**: Use the "Scan QR Code" button in Expo Go

4. Wait for the app to load (first time may take 1-2 minutes)

### Step 7: Test the App

1. Select your preferred language (Hindi, Telugu, English, or Marathi)
2. Navigate to "Document Upload" tab
3. Try uploading a document or taking a photo
4. Check if the backend processes it correctly

## Troubleshooting

### "Cannot connect to backend"

If you see this error in the app:

1. Check if backend is running (you should see "Server is running on port 3000")
2. Find your computer's local IP address:
   ```bash
   # Windows
   ipconfig
   # Look for "IPv4 Address" under your WiFi adapter
   
   # Mac/Linux
   ifconfig
   # Look for "inet" under en0 or wlan0
   ```
3. Update the backend URL in `src/screens/DocumentUploadScreen.tsx`:
   ```typescript
   const BACKEND_URL = 'http://YOUR_LOCAL_IP:3000';
   // Example: const BACKEND_URL = 'http://192.168.1.100:3000';
   ```
4. Save the file and reload the app (shake your phone and tap "Reload")

### "Camera permission denied"

1. Go to your phone's Settings
2. Find Expo Go in the apps list
3. Enable Camera permission
4. Restart the Expo Go app

### "Module not found" errors

1. Delete node_modules and reinstall:
   ```bash
   # Frontend
   rm -rf node_modules package-lock.json
   npm install
   
   # Backend
   cd backend
   rm -rf node_modules package-lock.json
   npm install
   cd ..
   ```
2. Clear Expo cache:
   ```bash
   npm start -- -c
   ```

### Backend won't start

1. Check if port 3000 is already in use:
   ```bash
   # Windows
   netstat -ano | findstr :3000
   
   # Mac/Linux
   lsof -i :3000
   ```
2. If something is using port 3000, either:
   - Stop that process
   - Or change the port in `backend/.env`:
     ```
     PORT=3001
     ```
   - And update frontend to use the new port

### MongoDB connection failed

1. If using local MongoDB, make sure it's running
2. If using MongoDB Atlas:
   - Check your connection string is correct
   - Make sure your IP is whitelisted (or allow access from anywhere for development)
   - Verify username and password are correct

## Next Steps

Once everything is working:

1. Read the [README.md](README.md) for full documentation
2. Explore the different features:
   - Multilingual support
   - Document upload with quality checks
   - OCR extraction
   - Voice assistant
   - Verification workflow
3. Check the [API documentation](#api-endpoints) in README.md
4. Review the code structure in the [Project Structure](#project-structure) section

## Getting Help

If you're still having issues:

1. Run `npm run verify` to check your setup
2. Check the backend terminal for error messages
3. Check the Expo terminal for error messages
4. Look for errors in the Expo Go app (shake phone > "Show Developer Menu" > "Debug Remote JS")

## Development Mode

For development, you can use these helpful commands:

```bash
# Clear Expo cache and restart
npm start -- -c

# Use tunnel mode (if network issues)
npm start -- --tunnel

# Open in Android emulator
npm run android

# Open in iOS simulator (Mac only)
npm run ios
```

## Production Deployment

For production deployment:

1. Update `backend/.env` with real AWS credentials
2. Set up a production MongoDB instance
3. Configure proper encryption keys
4. Build the Expo app: `expo build:android` or `expo build:ios`
5. Deploy backend to a cloud service (AWS, Heroku, DigitalOcean, etc.)

---

**Congratulations!** 🎉 You've successfully set up the KYC Document Verification app!
