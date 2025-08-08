const express = require('express');
const { body, validationResult, query } = require('express-validator');
const mongoose = require('mongoose');
const moment = require('moment');
const Borrow = require('../models/Borrow');
const Book = require('../models/Book');
const User = require('../models/User');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all borrows (Admin only)
router.get('/', adminAuth, [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('status').optional().isIn(['active', 'returned', 'overdue', 'lost']).withMessage('Invalid status'),
  query('user').optional().isMongoId().withMessage('Invalid user ID')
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
    const skip = (page - 1) * limit;
    const { status, user } = req.query;

    // Build filter object
    let filter = {};
    if (status) {
      filter.status = status;
    }
    if (user) {
      filter.user = user;
    }

    const borrows = await Borrow.find(filter)
      .populate('user', 'name email')
      .populate('book', 'title author image')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Borrow.countDocuments(filter);

    res.json({
      success: true,
      data: borrows,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        limit
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get recent borrows (Admin only)
router.get('/recent', adminAuth, async (req, res) => {
  try {
    const recentBorrows = await Borrow.find()
      .populate('user', 'name')
      .populate('book', 'title')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: recentBorrows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Borrow a book
router.post('/borrow', auth, [
  body('bookId').isMongoId().withMessage('Invalid book ID')
], async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      });
    }

    const { bookId } = req.body;
    const userId = req.user.id;

    // Check if user exists and is active
    const user = await User.findById(userId).session(session);
    if (!user || user.status !== 'active') {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'User account is not active'
      });
    }

    // Check if user has reached borrowing limit
    if (user.currentBorrowed >= user.maxBorrow) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: `You have reached your borrowing limit of ${user.maxBorrow} books`
      });
    }

    // Check if book exists and is available
    const book = await Book.findById(bookId).session(session);
    if (!book) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    if (book.available <= 0) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Book is not available for borrowing'
      });
    }

    // Check if user already has this book borrowed
    const existingBorrow = await Borrow.findOne({
      user: userId,
      book: bookId,
      status: { $in: ['active', 'overdue'] }
    }).session(session);

    if (existingBorrow) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'You already have this book borrowed'
      });
    }

    // Create borrow record
    const dueDate = moment().add(30, 'days').toDate(); // 30 days borrowing period
    const borrow = new Borrow({
      user: userId,
      book: bookId,
      dueDate
    });

    await borrow.save({ session });

    // Update book availability
    book.available -= 1;
    book.borrowed += 1;
    book.totalBorrows += 1;
    await book.save({ session });

    // Update user borrowing count
    user.currentBorrowed += 1;
    user.totalBorrowed += 1;
    user.points += 10; // Award points for borrowing
    user.updateLevel(); // Update user level based on points
    await user.save({ session });

    await session.commitTransaction();

    // Populate the borrow record for response
    await borrow.populate('book', 'title author image');

    res.status(201).json({
      success: true,
      message: 'Book borrowed successfully',
      data: borrow
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  } finally {
    session.endSession();
  }
});

// Return a book
router.post('/return/:borrowId', auth, async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { borrowId } = req.params;
    const { rating, review } = req.body;

    // Find the borrow record
    const borrow = await Borrow.findById(borrowId)
      .populate('book')
      .populate('user')
      .session(session);

    if (!borrow) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: 'Borrow record not found'
      });
    }

    // Check if user owns this borrow record or is admin
    if (borrow.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      await session.abortTransaction();
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check if book is already returned
    if (borrow.status === 'returned') {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: 'Book is already returned'
      });
    }

    // Calculate fine if overdue
    if (borrow.isOverdue) {
      borrow.calculateFine();
    }

    // Update borrow record
    borrow.status = 'returned';
    borrow.returnDate = new Date();
    if (rating) borrow.rating = rating;
    if (review) borrow.review = review;
    await borrow.save({ session });

    // Update book availability
    const book = await Book.findById(borrow.book._id).session(session);
    book.available += 1;
    book.borrowed -= 1;
    await book.save({ session });

    // Update user borrowing count
    const user = await User.findById(borrow.user._id).session(session);
    user.currentBorrowed -= 1;
    user.points += 5; // Award points for returning on time
    if (!borrow.isOverdue) {
      user.points += 5; // Bonus points for returning on time
    }
    user.updateLevel();
    await user.save({ session });

    await session.commitTransaction();

    res.json({
      success: true,
      message: 'Book returned successfully',
      data: borrow,
      fine: borrow.fine
    });
  } catch (error) {
    await session.abortTransaction();
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  } finally {
    session.endSession();
  }
});

// Extend borrow period
router.post('/extend/:borrowId', auth, async (req, res) => {
  try {
    const { borrowId } = req.params;

    const borrow = await Borrow.findById(borrowId)
      .populate('user')
      .populate('book');

    if (!borrow) {
      return res.status(404).json({
        success: false,
        message: 'Borrow record not found'
      });
    }

    // Check if user owns this borrow record or is admin
    if (borrow.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Check if book is not returned and not already extended
    if (borrow.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'Cannot extend this borrow'
      });
    }

    if (borrow.extendedDate) {
      return res.status(400).json({
        success: false,
        message: 'Borrow period has already been extended'
      });
    }

    // Extend due date by 15 days
    borrow.dueDate = moment(borrow.dueDate).add(15, 'days').toDate();
    borrow.extendedDate = new Date();
    await borrow.save();

    res.json({
      success: true,
      message: 'Borrow period extended successfully',
      data: borrow
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get user's current borrows
router.get('/my-borrows', auth, async (req, res) => {
  try {
    const borrows = await Borrow.find({
      user: req.user.id,
      status: { $in: ['active', 'overdue'] }
    })
      .populate('book', 'title author image')
      .sort({ dueDate: 1 });

    res.json({
      success: true,
      data: borrows
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get overdue books (Admin only)
router.get('/overdue', adminAuth, async (req, res) => {
  try {
    const overdueBooks = await Borrow.find({
      status: 'active',
      dueDate: { $lt: new Date() }
    })
      .populate('user', 'name email phone')
      .populate('book', 'title author')
      .sort({ dueDate: 1 });

    // Update status to overdue
    await Borrow.updateMany(
      { status: 'active', dueDate: { $lt: new Date() } },
      { status: 'overdue' }
    );

    res.json({
      success: true,
      data: overdueBooks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

module.exports = router;
