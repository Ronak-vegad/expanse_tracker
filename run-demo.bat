@echo off
echo ========================================
echo    Expense Tracker - Quick Demo Setup
echo ========================================
echo.

echo Checking for Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed!
    echo.
    echo Please install Node.js first:
    echo 1. Go to https://nodejs.org/
    echo 2. Download and install the LTS version
    echo 3. Restart your command prompt
    echo 4. Run this script again
    echo.
    pause
    exit /b 1
)

echo ✅ Node.js is installed
node --version

echo.
echo Installing dependencies...
call npm install

echo.
echo Setting up SQLite database...
call node scripts/initDatabase-sqlite.js

echo.
echo Starting the application...
echo.
echo 🌐 The app will open at: http://localhost:3000
echo 📊 You can register a new account or login
echo 💾 Data is stored in: database.sqlite
echo.
echo Press Ctrl+C to stop the server
echo.

call node server-sqlite.js
