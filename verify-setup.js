#!/usr/bin/env node

/**
 * Setup Verification Script
 * Checks if all dependencies and configurations are properly set up
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🔍 Verifying KYC App Setup...\n');

let hasErrors = false;
let hasWarnings = false;

// Check Node.js version
console.log('📦 Checking Node.js version...');
const nodeVersion = process.version;
const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
if (majorVersion >= 18) {
  console.log(`✅ Node.js ${nodeVersion} (OK)\n`);
} else {
  console.log(`❌ Node.js ${nodeVersion} (Need v18 or higher)\n`);
  hasErrors = true;
}

// Check if frontend dependencies are installed
console.log('📦 Checking frontend dependencies...');
if (fs.existsSync('node_modules')) {
  console.log('✅ Frontend node_modules exists\n');
} else {
  console.log('❌ Frontend dependencies not installed. Run: npm install\n');
  hasErrors = true;
}

// Check if backend dependencies are installed
console.log('📦 Checking backend dependencies...');
if (fs.existsSync('backend/node_modules')) {
  console.log('✅ Backend node_modules exists\n');
} else {
  console.log('❌ Backend dependencies not installed. Run: cd backend && npm install\n');
  hasErrors = true;
}

// Check backend .env file
console.log('⚙️  Checking backend configuration...');
if (fs.existsSync('backend/.env')) {
  console.log('✅ Backend .env file exists\n');
  
  // Read and validate .env
  const envContent = fs.readFileSync('backend/.env', 'utf8');
  const requiredVars = ['PORT', 'MONGODB_URI', 'AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'ENCRYPTION_KEY'];
  const missingVars = requiredVars.filter(v => !envContent.includes(v));
  
  if (missingVars.length > 0) {
    console.log(`⚠️  Missing environment variables: ${missingVars.join(', ')}\n`);
    hasWarnings = true;
  }
} else {
  console.log('❌ Backend .env file not found\n');
  hasErrors = true;
}

// Check TypeScript configurations
console.log('📝 Checking TypeScript configurations...');
if (fs.existsSync('tsconfig.json')) {
  console.log('✅ Frontend tsconfig.json exists');
} else {
  console.log('❌ Frontend tsconfig.json not found');
  hasErrors = true;
}

if (fs.existsSync('backend/tsconfig.json')) {
  console.log('✅ Backend tsconfig.json exists\n');
} else {
  console.log('❌ Backend tsconfig.json not found\n');
  hasErrors = true;
}

// Check MongoDB connection (optional)
console.log('🗄️  Checking MongoDB...');
try {
  const envContent = fs.readFileSync('backend/.env', 'utf8');
  const mongoUri = envContent.match(/MONGODB_URI=(.+)/)?.[1];
  
  if (mongoUri && mongoUri.includes('localhost')) {
    console.log('⚠️  Using local MongoDB. Make sure MongoDB is running locally.');
    console.log('   Windows: net start MongoDB');
    console.log('   Mac: brew services start mongodb-community\n');
    hasWarnings = true;
  } else if (mongoUri && mongoUri.includes('mongodb.net')) {
    console.log('✅ Using MongoDB Atlas (cloud)\n');
  } else {
    console.log('⚠️  MongoDB URI not configured properly\n');
    hasWarnings = true;
  }
} catch (error) {
  console.log('⚠️  Could not verify MongoDB configuration\n');
  hasWarnings = true;
}

// Check Expo CLI
console.log('📱 Checking Expo setup...');
try {
  execSync('npx expo --version', { stdio: 'ignore' });
  console.log('✅ Expo CLI available\n');
} catch (error) {
  console.log('⚠️  Expo CLI not found (will be installed on first run)\n');
  hasWarnings = true;
}

// Summary
console.log('═══════════════════════════════════════');
if (!hasErrors && !hasWarnings) {
  console.log('✅ All checks passed! You\'re ready to go.');
  console.log('\nNext steps:');
  console.log('1. Start backend: npm run backend (or start-backend.bat on Windows)');
  console.log('2. Start frontend: npm start');
  console.log('3. Scan QR code with Expo Go app on your mobile device');
} else if (!hasErrors && hasWarnings) {
  console.log('⚠️  Setup complete with warnings.');
  console.log('You can proceed, but review the warnings above.');
  console.log('\nNext steps:');
  console.log('1. Start backend: npm run backend (or start-backend.bat on Windows)');
  console.log('2. Start frontend: npm start');
  console.log('3. Scan QR code with Expo Go app on your mobile device');
} else {
  console.log('❌ Setup incomplete. Please fix the errors above.');
  console.log('\nQuick fix:');
  console.log('1. npm install');
  console.log('2. npm run backend:install');
}
console.log('═══════════════════════════════════════\n');

process.exit(hasErrors ? 1 : 0);
