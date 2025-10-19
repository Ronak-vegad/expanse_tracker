@echo off
echo Expense Tracker Setup Script
echo ============================

echo.
echo This script will help you set up the Expense Tracker application.
echo.

echo Step 1: Install Node.js
echo -----------------------
echo Please download and install Node.js from: https://nodejs.org/
echo Choose the LTS version for your operating system.
echo After installation, restart your command prompt and run this script again.
echo.

echo Step 2: Install Dependencies
echo ----------------------------
echo After Node.js is installed, run: npm install
echo.

echo Step 3: Database Setup
echo ----------------------
echo 1. Install MySQL from: https://dev.mysql.com/downloads/
echo 2. Create a database named 'expense_tracker'
echo 3. Update the config.env file with your database credentials
echo.

echo Step 4: Start the Application
echo -----------------------------
echo Run: npm start
echo.

echo The application will be available at: http://localhost:3000
echo.

pause
