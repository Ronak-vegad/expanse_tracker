# Expense Tracker

A complete web application for tracking personal expenses and income built with Node.js, Express, MySQL, and vanilla JavaScript.

## Features

- **Secure Authentication**: JWT-based authentication with bcrypt password hashing
- **Expense Management**: Add, edit, delete, and view expenses and income
- **Rich Data Model**: Each expense includes title, amount, category, date, type (income/expense), and notes
- **Financial Summary**: Real-time calculation of total income, total expenses, and balance
- **Advanced Filtering**: Filter expenses by category, type, and date range
- **CSV Export**: Export filtered data to CSV format
- **Responsive Design**: Mobile-friendly interface built with Tailwind CSS
- **Real-time Updates**: Dynamic UI updates without page refresh

## Technology Stack

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MySQL** - Database
- **Sequelize** - ORM for database operations
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **csv-writer** - CSV export functionality

### Frontend
- **HTML5** - Markup
- **CSS3** - Styling with Tailwind CSS
- **Vanilla JavaScript** - Client-side functionality
- **Fetch API** - HTTP requests

## Prerequisites

Before running this application, make sure you have the following installed:

- **Node.js** (v14 or higher)
- **MySQL** (v5.7 or higher)
- **npm** (comes with Node.js)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd expensetracker
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Database Setup

1. **Create MySQL Database**:
   ```sql
   CREATE DATABASE expense_tracker;
   ```

2. **Update Configuration**:
   - Copy `config.env` to `.env` (or create `.env` file)
   - Update the database credentials in the `.env` file:
   ```env
   DB_HOST=localhost
   DB_USER=your_mysql_username
   DB_PASSWORD=your_mysql_password
   DB_NAME=expense_tracker
   ```

### 4. Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=expense_tracker

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Server Configuration
PORT=3000
NODE_ENV=development
```

**Important**: Change the `JWT_SECRET` to a secure random string in production!

### 5. Initialize Database

The application will automatically create the necessary tables when you start the server for the first time.

### 6. Start the Application

```bash
npm start
```

For development with auto-restart:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

### 1. Registration/Login

- Visit `http://localhost:3000`
- Register a new account or login with existing credentials
- All data is user-specific and secure

### 2. Adding Expenses/Income

- Click "Add Expense" button
- Fill in the required fields:
  - **Title**: Description of the transaction
  - **Amount**: Monetary value
  - **Category**: Choose from predefined categories
  - **Type**: Income or Expense
  - **Date**: Transaction date
  - **Notes**: Optional additional information

### 3. Managing Transactions

- **View**: All transactions are displayed in a responsive table
- **Edit**: Click the edit icon to modify any transaction
- **Delete**: Click the delete icon to remove a transaction
- **Filter**: Use the filter options to find specific transactions

### 4. Financial Summary

The dashboard displays:
- **Total Income**: Sum of all income transactions
- **Total Expenses**: Sum of all expense transactions
- **Balance**: Income minus expenses (color-coded: green for positive, red for negative)

### 5. Export Data

- Use filters to narrow down the data you want to export
- Click "Export CSV" to download the filtered data as a CSV file

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user info

### Expenses
- `GET /api/expenses` - Get all expenses (with pagination and filters)
- `GET /api/expenses/:id` - Get single expense
- `POST /api/expenses` - Create new expense
- `PUT /api/expenses/:id` - Update expense
- `DELETE /api/expenses/:id` - Delete expense
- `GET /api/expenses/export/csv` - Export expenses to CSV

### Query Parameters for GET /api/expenses
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)
- `category` - Filter by category
- `type` - Filter by type (income/expense)
- `startDate` - Filter from date (ISO 8601)
- `endDate` - Filter to date (ISO 8601)

## Database Schema

### Users Table
- `id` - Primary key
- `name` - User's full name
- `email` - Unique email address
- `password` - Hashed password
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

### Expenses Table
- `id` - Primary key
- `title` - Transaction title
- `amount` - Transaction amount (decimal)
- `category` - Transaction category (enum)
- `type` - Transaction type (income/expense)
- `date` - Transaction date
- `notes` - Optional notes
- `userId` - Foreign key to users table
- `createdAt` - Creation timestamp
- `updatedAt` - Last update timestamp

## Security Features

- **Password Hashing**: All passwords are hashed using bcryptjs
- **JWT Authentication**: Secure token-based authentication
- **Input Validation**: Server-side validation for all inputs
- **SQL Injection Protection**: Using Sequelize ORM with prepared statements
- **CORS Protection**: Configured CORS for cross-origin requests
- **User Isolation**: Each user can only access their own data

## File Structure

```
expensetracker/
├── config/
│   └── database.js          # Database configuration
├── middleware/
│   └── auth.js              # Authentication middleware
├── models/
│   ├── User.js              # User model
│   ├── Expense.js           # Expense model
│   └── index.js             # Model associations
├── routes/
│   ├── auth.js              # Authentication routes
│   └── expenses.js          # Expense routes
├── public/
│   ├── index.html           # Main HTML file
│   ├── script.js            # Frontend JavaScript
│   └── styles.css           # Custom CSS styles
├── temp/                    # Temporary files (CSV exports)
├── config.env               # Environment variables template
├── package.json             # Dependencies and scripts
├── server.js                # Main server file
└── README.md                # This file
```

## Troubleshooting

### Common Issues

1. **Database Connection Error**:
   - Verify MySQL is running
   - Check database credentials in `.env` file
   - Ensure the database exists

2. **Port Already in Use**:
   - Change the PORT in `.env` file
   - Or kill the process using the port: `lsof -ti:3000 | xargs kill -9`

3. **Module Not Found**:
   - Run `npm install` to install dependencies
   - Check Node.js version compatibility

4. **JWT Secret Error**:
   - Ensure JWT_SECRET is set in `.env` file
   - Use a strong, random secret key

### Development Tips

- Use `npm run dev` for development with auto-restart
- Check browser console for client-side errors
- Check server logs for backend errors
- Use MySQL workbench or similar tool to inspect database

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support or questions, please open an issue in the repository or contact the development team.

---

**Note**: This application is ready for production use but remember to:
- Change default JWT secret
- Use environment-specific database credentials
- Enable HTTPS in production
- Set up proper logging and monitoring
- Configure backup strategies for the database
