const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { Op } = require('sequelize');
const { Expense } = require('../models');
const { authenticateToken } = require('../middleware/auth');
const createCsvWriter = require('csv-writer').createObjectCsvWriter;
const path = require('path');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// @route   GET /api/expenses
// @desc    Get all expenses for the authenticated user
// @access  Private
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('category').optional().isString().withMessage('Category must be a string'),
  query('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  query('startDate').optional().isISO8601().withMessage('Start date must be a valid date'),
  query('endDate').optional().isISO8601().withMessage('End date must be a valid date')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;
    const { category, type, startDate, endDate } = req.query;

    // Build where clause
    const whereClause = { userId: req.user.id };
    
    if (category) {
      whereClause.category = category;
    }
    
    if (type) {
      whereClause.type = type;
    }
    
    if (startDate || endDate) {
      whereClause.date = {};
      if (startDate) whereClause.date[Op.gte] = startDate;
      if (endDate) whereClause.date[Op.lte] = endDate;
    }

    // Get expenses with pagination
    const { count, rows: expenses } = await Expense.findAndCountAll({
      where: whereClause,
      order: [['date', 'DESC'], ['createdAt', 'DESC']],
      limit,
      offset
    });

    // Calculate summary
    const summary = await Expense.findAll({
      where: { userId: req.user.id },
      attributes: [
        'type',
        [Expense.sequelize.fn('SUM', Expense.sequelize.col('amount')), 'total']
      ],
      group: ['type'],
      raw: true
    });

    const totalIncome = summary.find(s => s.type === 'income')?.total || 0;
    const totalExpense = summary.find(s => s.type === 'expense')?.total || 0;
    const balance = totalIncome - totalExpense;

    res.json({
      success: true,
      data: {
        expenses,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(count / limit),
          totalItems: count,
          itemsPerPage: limit
        },
        summary: {
          totalIncome: parseFloat(totalIncome),
          totalExpense: parseFloat(totalExpense),
          balance: parseFloat(balance)
        }
      }
    });
  } catch (error) {
    console.error('Get expenses error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching expenses'
    });
  }
});

// @route   GET /api/expenses/:id
// @desc    Get a single expense by ID
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    res.json({
      success: true,
      data: { expense }
    });
  } catch (error) {
    console.error('Get expense error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching expense'
    });
  }
});

// @route   POST /api/expenses
// @desc    Create a new expense
// @access  Private
router.post('/', [
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Title must be between 1 and 200 characters'),
  body('amount').isDecimal({ decimal_digits: '0,2' }).withMessage('Amount must be a valid decimal'),
  body('category').isIn([
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Bills & Utilities',
    'Healthcare',
    'Travel',
    'Education',
    'Gifts & Donations',
    'Other'
  ]).withMessage('Invalid category'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('date').isISO8601().withMessage('Date must be a valid date'),
  body('notes').optional().isString().withMessage('Notes must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { title, amount, category, type, date, notes } = req.body;

    const expense = await Expense.create({
      title,
      amount,
      category,
      type,
      date,
      notes: notes || null,
      userId: req.user.id
    });

    res.status(201).json({
      success: true,
      message: 'Expense created successfully',
      data: { expense }
    });
  } catch (error) {
    console.error('Create expense error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating expense'
    });
  }
});

// @route   PUT /api/expenses/:id
// @desc    Update an expense
// @access  Private
router.put('/:id', [
  body('title').optional().trim().isLength({ min: 1, max: 200 }).withMessage('Title must be between 1 and 200 characters'),
  body('amount').optional().isDecimal({ decimal_digits: '0,2' }).withMessage('Amount must be a valid decimal'),
  body('category').optional().isIn([
    'Food & Dining',
    'Transportation',
    'Shopping',
    'Entertainment',
    'Bills & Utilities',
    'Healthcare',
    'Travel',
    'Education',
    'Gifts & Donations',
    'Other'
  ]).withMessage('Invalid category'),
  body('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('date').optional().isISO8601().withMessage('Date must be a valid date'),
  body('notes').optional().isString().withMessage('Notes must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const expense = await Expense.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    const { title, amount, category, type, date, notes } = req.body;
    
    await expense.update({
      title: title || expense.title,
      amount: amount || expense.amount,
      category: category || expense.category,
      type: type || expense.type,
      date: date || expense.date,
      notes: notes !== undefined ? notes : expense.notes
    });

    res.json({
      success: true,
      message: 'Expense updated successfully',
      data: { expense }
    });
  } catch (error) {
    console.error('Update expense error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating expense'
    });
  }
});

// @route   DELETE /api/expenses/:id
// @desc    Delete an expense
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    const expense = await Expense.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense not found'
      });
    }

    await expense.destroy();

    res.json({
      success: true,
      message: 'Expense deleted successfully'
    });
  } catch (error) {
    console.error('Delete expense error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting expense'
    });
  }
});

// @route   GET /api/expenses/export/csv
// @desc    Export expenses to CSV
// @access  Private
router.get('/export/csv', [
  query('category').optional().isString().withMessage('Category must be a string'),
  query('type').optional().isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  query('startDate').optional().isISO8601().withMessage('Start date must be a valid date'),
  query('endDate').optional().isISO8601().withMessage('End date must be a valid date')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { category, type, startDate, endDate } = req.query;

    // Build where clause
    const whereClause = { userId: req.user.id };
    
    if (category) {
      whereClause.category = category;
    }
    
    if (type) {
      whereClause.type = type;
    }
    
    if (startDate || endDate) {
      whereClause.date = {};
      if (startDate) whereClause.date[Op.gte] = startDate;
      if (endDate) whereClause.date[Op.lte] = endDate;
    }

    // Get all expenses matching the filter
    const expenses = await Expense.findAll({
      where: whereClause,
      order: [['date', 'DESC']],
      attributes: ['title', 'amount', 'category', 'type', 'date', 'notes', 'createdAt']
    });

    // Prepare CSV data
    const csvData = expenses.map(expense => ({
      title: expense.title,
      amount: expense.amount,
      category: expense.category,
      type: expense.type,
      date: expense.date,
      notes: expense.notes || '',
      created_at: expense.createdAt
    }));

    // Create CSV writer
    const csvWriter = createCsvWriter({
      path: path.join(__dirname, '../temp/expenses.csv'),
      header: [
        { id: 'title', title: 'Title' },
        { id: 'amount', title: 'Amount' },
        { id: 'category', title: 'Category' },
        { id: 'type', title: 'Type' },
        { id: 'date', title: 'Date' },
        { id: 'notes', title: 'Notes' },
        { id: 'created_at', title: 'Created At' }
      ]
    });

    // Write CSV file
    await csvWriter.writeRecords(csvData);

    // Send file as response
    res.download(path.join(__dirname, '../temp/expenses.csv'), 'expenses.csv', (err) => {
      if (err) {
        console.error('CSV download error:', err);
        res.status(500).json({
          success: false,
          message: 'Error downloading CSV file'
        });
      }
    });
  } catch (error) {
    console.error('CSV export error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while exporting CSV'
    });
  }
});

module.exports = router;
