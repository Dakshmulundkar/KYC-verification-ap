@echo off
echo Starting KYC App...
echo.

REM Start MongoDB
echo Starting MongoDB...
net start MongoDB 2>nul
if %errorlevel% neq 0 (
    echo MongoDB already running or not installed
)
echo.

REM Start backend in background
echo Starting Backend Server...
start "KYC Backend" cmd /k "cd backend && npm run dev"
timeout /t 3 /nobreak >nul
echo.

REM Start frontend
echo Starting Frontend...
echo.
npx expo start
