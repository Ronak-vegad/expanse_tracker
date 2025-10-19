# 🚀 Quick Start Guide - Expense Tracker

## Option 1: Easy Setup with SQLite (Recommended for Demo)

### Step 1: Install Node.js
1. Go to https://nodejs.org/
2. Download and install the LTS version
3. Restart your command prompt/PowerShell

### Step 2: Run the Demo
1. Double-click `run-demo.bat` or run it from command prompt
2. The script will automatically:
   - Install all dependencies
   - Set up the SQLite database
   - Start the server

### Step 3: Open the Application
- Go to http://localhost:3000
- Register a new account
- Start adding your expenses!

---

## Option 2: Manual Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Set up SQLite Database
```bash
node scripts/initDatabase-sqlite.js
```

### 3. Start the Server
```bash
node server-sqlite.js
```

### 4. Open Browser
Go to http://localhost:3000

---

## What You'll See

1. **Login/Register Page**: Create an account or login
2. **Dashboard**: View your financial summary
3. **Add Expenses**: Click "Add Expense" to add income/expenses
4. **Filter & Export**: Use filters and export to CSV
5. **Responsive Design**: Works on desktop and mobile

## Features Available

- ✅ User registration and login
- ✅ Add/edit/delete expenses and income
- ✅ Financial summary (income, expenses, balance)
- ✅ Filter by category, type, and date
- ✅ CSV export
- ✅ Responsive design
- ✅ Real-time updates

## Troubleshooting

- **Node.js not found**: Install Node.js from https://nodejs.org/
- **Port already in use**: Change PORT in config.env or kill the process
- **Database errors**: Delete database.sqlite and run init script again

Enjoy your Expense Tracker! 🎉
