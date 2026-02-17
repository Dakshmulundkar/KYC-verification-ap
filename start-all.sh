#!/bin/bash

echo "Starting KYC App..."
echo ""

# Start MongoDB (if installed locally)
echo "Starting MongoDB..."
if command -v brew &> /dev/null; then
    brew services start mongodb-community 2>/dev/null || echo "MongoDB already running or not installed"
elif command -v systemctl &> /dev/null; then
    sudo systemctl start mongod 2>/dev/null || echo "MongoDB already running or not installed"
fi
echo ""

# Start backend in background
echo "Starting Backend Server..."
cd backend && npm run dev &
BACKEND_PID=$!
cd ..
sleep 3
echo ""

# Start frontend
echo "Starting Frontend..."
echo ""
npx expo start

# Cleanup on exit
trap "kill $BACKEND_PID 2>/dev/null" EXIT
