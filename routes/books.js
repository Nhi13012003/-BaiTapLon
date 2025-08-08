const express = require('express');
const { body, validationResult, query } = require('express-validator');
const Book = require('../models/Book');
const Review = require('../models/Review');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get all books with advanced filtering and search
router.get('/', [
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer'),
  query('limit').optional().isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
  query('sortBy').optional().isIn(['title', 'author', 'publishYear', 'rating', 'totalBorrows', 'createdAt']).withMessage('Invalid sort field'),
  query('sortOrder').optional().isIn(['asc', 'desc']).withMessage('Sort order must be asc or desc')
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
    const { category, search, status, author, publishYear, minRating, maxRating, available, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;

    // Build filter object
    let filter = {};
    
    if (category && category !== 'all') {
      filter.category = category;
    }
    
    if (status) {
      filter.status = status;
    }
    
    if (author) {
      filter.author = { $regex: author, $options: 'i' };
    }
    
    if (publishYear) {
      filter.publishYear = parseInt(publishYear);
    }
    
    if (minRating) {
      filter.rating = { ...filter.rating, $gte: parseFloat(minRating) };
    }
    
    if (maxRating) {
      filter.rating = { ...filter.rating, $lte: parseFloat(maxRating) };
    }
    
    if (available === 'true') {
      filter.available = { $gt: 0 };
    }
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { isbn: { $regex: search, $options: 'i' } }
      ];
    }

    // Build sort object
    const sortObj = {};
    sortObj[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const books = await Book.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(limit);

    const total = await Book.countDocuments(filter);

    res.json({
      success: true,
      data: books,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
        limit
      },
      filters: {
        category,
        search,
        status,
        author,
        publishYear,
        minRating,
        maxRating,
        available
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

// Get featured books
router.get('/featured', async (req, res) => {
  try {
    const featuredBooks = await Book.find({ status: 'active' })
      .sort({ rating: -1, totalBorrows: -1 })
      .limit(10);

    res.json({
      success: true,
      data: featuredBooks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get popular books
router.get('/popular', async (req, res) => {
  try {
    const popularBooks = await Book.find({ status: 'active' })
      .sort({ totalBorrows: -1 })
      .limit(10);

    res.json({
      success: true,
      data: popularBooks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get new arrivals
router.get('/new-arrivals', async (req, res) => {
  try {
    const newBooks = await Book.find({ status: 'active' })
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: newBooks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get book categories
router.get('/categories', async (req, res) => {
  try {
    const categories = await Book.aggregate([
      { $match: { status: 'active' } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          totalBorrows: { $sum: '$totalBorrows' }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: categories.map(cat => ({
        category: cat._id,
        bookCount: cat.count,
        totalBorrows: cat.totalBorrows
      }))
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Get single book by ID with reviews
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Get reviews for this book
    const reviews = await Review.find({ book: req.params.id })
      .populate('user', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({
      success: true,
      data: {
        ...book.toObject(),
        reviews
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

// Create new book (Admin only)
router.post('/', adminAuth, [
  body('title').trim().isLength({ min: 1 }).withMessage('Title is required'),
  body('author').trim().isLength({ min: 1 }).withMessage('Author is required'),
  body('isbn').trim().isLength({ min: 10 }).withMessage('ISBN must be at least 10 characters'),
  body('category').isIn(['Công nghệ', 'Thiết kế', 'Khoa học', 'Kinh doanh', 'Văn học', 'Lịch sử', 'Khác']).withMessage('Invalid category'),
  body('copies').isInt({ min: 1 }).withMessage('Copies must be at least 1'),
  body('publishYear').optional().isInt({ min: 1900, max: new Date().getFullYear() }).withMessage('Invalid publish year'),
  body('pages').optional().isInt({ min: 1 }).withMessage('Pages must be at least 1')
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

    // Check if ISBN already exists
    const existingBook = await Book.findOne({ isbn: req.body.isbn });
    if (existingBook) {
      return res.status(400).json({
        success: false,
        message: 'Book with this ISBN already exists'
      });
    }

    const bookData = {
      ...req.body,
      available: req.body.copies
    };

    const book = new Book(bookData);
    await book.save();

    res.status(201).json({
      success: true,
      message: 'Book created successfully',
      data: book
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Update book (Admin only)
router.put('/:id', adminAuth, [
  body('title').optional().trim().isLength({ min: 1 }).withMessage('Title cannot be empty'),
  body('author').optional().trim().isLength({ min: 1 }).withMessage('Author cannot be empty'),
  body('isbn').optional().trim().isLength({ min: 10 }).withMessage('ISBN must be at least 10 characters'),
  body('category').optional().isIn(['Công nghệ', 'Thiết kế', 'Khoa học', 'Kinh doanh', 'Văn học', 'Lịch sử', 'Khác']).withMessage('Invalid category'),
  body('copies').optional().isInt({ min: 1 }).withMessage('Copies must be at least 1')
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

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // If updating copies, adjust available count
    if (req.body.copies && req.body.copies !== book.copies) {
      const difference = req.body.copies - book.copies;
      book.available = Math.max(0, book.available + difference);
    }

    Object.assign(book, req.body);
    await book.save();

    res.json({
      success: true,
      message: 'Book updated successfully',
      data: book
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Delete book (Admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Check if book is currently borrowed
    if (book.borrowed > 0) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete book that is currently borrowed'
      });
    }

    await Book.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Book deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Bulk import books (Admin only)
router.post('/bulk-import', adminAuth, [
  body('books').isArray({ min: 1 }).withMessage('Books array is required'),
  body('books.*.title').trim().isLength({ min: 1 }).withMessage('Title is required'),
  body('books.*.author').trim().isLength({ min: 1 }).withMessage('Author is required'),
  body('books.*.isbn').trim().isLength({ min: 10 }).withMessage('ISBN must be at least 10 characters')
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

    const { books } = req.body;
    const results = {
      success: [],
      failed: []
    };

    for (let i = 0; i < books.length; i++) {
      try {
        const bookData = {
          ...books[i],
          available: books[i].copies || 1
        };

        // Check if ISBN already exists
        const existingBook = await Book.findOne({ isbn: bookData.isbn });
        if (existingBook) {
          results.failed.push({
            index: i,
            book: bookData,
            error: 'ISBN already exists'
          });
          continue;
        }

        const book = new Book(bookData);
        await book.save();
        results.success.push(book);
      } catch (error) {
        results.failed.push({
          index: i,
          book: books[i],
          error: error.message
        });
      }
    }

    res.json({
      success: true,
      message: `Imported ${results.success.length} books successfully, ${results.failed.length} failed`,
      data: results
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Add review to book
router.post('/:id/reviews', auth, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('comment').optional().trim().isLength({ max: 1000 }).withMessage('Comment must be less than 1000 characters')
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

    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({
        success: false,
        message: 'Book not found'
      });
    }

    // Check if user already reviewed this book
    const existingReview = await Review.findOne({
      user: req.user.id,
      book: req.params.id
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this book'
      });
    }

    const review = new Review({
      user: req.user.id,
      book: req.params.id,
      rating: req.body.rating,
      comment: req.body.comment
    });

    await review.save();

    // Update book rating
    const reviews = await Review.find({ book: req.params.id });
    const totalRating = reviews.reduce((sum, r) => sum + r.rating, 0);
    book.rating = totalRating / reviews.length;
    book.totalRatings = reviews.length;
    await book.save();

    await review.populate('user', 'name avatar');

    res.status(201).json({
      success: true,
      message: 'Review added successfully',
      data: review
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
