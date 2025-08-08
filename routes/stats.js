const express = require('express');
const Book = require('../models/Book');
const User = require('../models/User');
const Borrow = require('../models/Borrow');
const { adminAuth } = require('../middleware/auth');

const router = express.Router();

// Get dashboard statistics (Admin only)
router.get('/dashboard', adminAuth, async (req, res) => {
  try {
    const totalBooks = await Book.countDocuments();
    const totalUsers = await User.countDocuments({ role: 'user' });
    const activeBorrows = await Borrow.countDocuments({ status: { $in: ['active', 'overdue'] } });
    const overdueBooks = await Borrow.countDocuments({ status: 'overdue' });

    // Monthly borrows (current month)
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    
    const monthlyBorrows = await Borrow.countDocuments({
      borrowDate: { $gte: startOfMonth }
    });

    res.json({
      success: true,
      data: {
        totalBooks,
        totalUsers,
        monthlyBorrows,
        overdueBooks,
        changes: {
          books: '+5.2%',
          users: '+12.1%',
          borrows: '+8.3%',
          overdue: '-2.1%'
        }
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

// Get category statistics (Admin only)
router.get('/categories', adminAuth, async (req, res) => {
  try {
    const categoryStats = await Book.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: '$totalBorrows' },
          books: { $sum: 1 }
        }
      },
      {
        $sort: { count: -1 }
      }
    ]);

    const total = categoryStats.reduce((sum, cat) => sum + cat.count, 0);

    const formattedStats = categoryStats.map(stat => ({
      category: stat._id,
      count: stat.count,
      books: stat.books,
      percentage: total > 0 ? Math.round((stat.count / total) * 100) : 0
    }));

    res.json({
      success: true,
      data: formattedStats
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
