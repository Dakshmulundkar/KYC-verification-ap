#!/usr/bin/env node

const { spawn } = require('child_process');
const os = require('os');

console.log('🚀 Starting KYC App...\n');

// Start MongoDB
console.log('📦 Starting MongoDB...');
const platform = os.platform();
if (platform === 'win32') {
  spawn('net', ['start', 'MongoDB'], { stdio: 'inherit', shell: true });
} else if (platform === 'darwin') {
  spawn('brew', ['services', 'start', 'mongodb-community'], { stdio: 'inherit' });
} else {
  spawn('sudo', ['systemctl', 'start', 'mongod'], { stdio: 'inherit' });
}

setTimeout(() => {
  console.log('\n🖥️  Starting Backend Server...');
  
  // Start backend
  const backend = spawn('npm', ['run', 'dev'], {
    cwd: 'backend',
    stdio: 'inherit',
    shell: true
  });

  setTimeout(() => {
    console.log('\n📱 Starting Frontend...\n');
    
    // Start frontend
    const frontend = spawn('npx', ['expo', 'start'], {
      stdio: 'inherit',
      shell: true
    });

    // Handle cleanup
    process.on('SIGINT', () => {
      console.log('\n\n🛑 Shutting down...');
      backend.kill();
      frontend.kill();
      process.exit();
    });
  }, 3000);
}, 2000);
