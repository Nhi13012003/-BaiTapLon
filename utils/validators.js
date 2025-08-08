const { body } = require('express-validator');

const bookValidation = [
  body('title').trim().isLength({ min: 1 }).withMessage('Title is required'),
  body('author').trim().isLength({ min: 1 }).withMessage('Author is required'),
  body('isbn').trim().isLength({ min: 10 }).withMessage('ISBN must be at least 10 characters'),
  body('category').isIn(['Công nghệ', 'Thiết kế', 'Khoa học', 'Kinh doanh', 'Văn học', 'Lịch sử', 'Khác']).withMessage('Invalid category'),
  body('copies').isInt({ min: 1 }).withMessage('Copies must be at least 1'),
  body('publishYear').optional().isInt({ min: 1900, max: new Date().getFullYear() }).withMessage('Invalid publish year'),
  body('pages').optional().isInt({ min: 1 }).withMessage('Pages must be at least 1')
];

const userValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').optional().isMobilePhone('vi-VN').withMessage('Invalid phone number'),
  body('dateOfBirth').optional().isISO8601().withMessage('Invalid date format')
];

const borrowValidation = [
  body('bookId').isMongoId().withMessage('Invalid book ID')
];

module.exports = {
  bookValidation,
  userValidation,
  borrowValidation
};
