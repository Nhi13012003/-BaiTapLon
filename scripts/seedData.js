const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const Book = require('../models/Book');
const User = require('../models/User');
const Borrow = require('../models/Borrow');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/library_management');

const seedData = async () => {
  try {
    console.log('🌱 Starting to seed data...');

    // Clear existing data
    await Book.deleteMany({});
    await User.deleteMany({});
    await Borrow.deleteMany({});
    console.log('✅ Cleared existing data');

    // Create admin user
    const adminPassword = await bcrypt.hash('admin123', 10);
    const admin = new User({
      name: 'Admin User',
      email: 'admin@libraryhub.com',
      password: adminPassword,
      role: 'admin',
      status: 'active'
    });
    await admin.save();

    // Create sample users based on your data
    const userPassword = await bcrypt.hash('user123', 10);
    const users = [
      {
        name: 'Nguyễn Văn A',
        email: 'user1@example.com',
        password: userPassword,
        phone: '0901234567',
        role: 'user',
        status: 'active',
        level: 'Gold',
        totalBorrowed: 24,
        currentBorrowed: 2,
        points: 1250,
        joinDate: new Date('2023-01-15')
      },
      {
        name: 'Trần Thị B',
        email: 'user2@example.com',
        password: userPassword,
        phone: '0901234568',
        role: 'user',
        status: 'active',
        level: 'Silver',
        totalBorrowed: 18,
        currentBorrowed: 3,
        points: 890,
        joinDate: new Date('2023-03-20')
      },
      {
        name: 'Lê Văn C',
        email: 'user3@example.com',
        password: userPassword,
        phone: '0901234569',
        role: 'user',
        status: 'suspended',
        level: 'Bronze',
        totalBorrowed: 8,
        currentBorrowed: 1,
        points: 320,
        joinDate: new Date('2023-06-10')
      }
    ];

    const savedUsers = await User.insertMany(users);
    console.log(`✅ Created ${savedUsers.length} users`);

    // Create books based on your featured books data
    const books = [
      {
        title: 'Lập trình JavaScript hiện đại',
        author: 'Nguyễn Văn A',
        isbn: '978-604-2-12345-6',
        category: 'Công nghệ',
        description: 'Hướng dẫn toàn diện về JavaScript ES6+ và các framework hiện đại',
        publisher: 'NXB Công nghệ',
        publishYear: 2023,
        pages: 450,
        copies: 5,
        available: 2,
        borrowed: 3,
        rating: 4.8,
        totalRatings: 156,
        totalBorrows: 89,
        image: '/placeholder.svg?height=300&width=200',
        status: 'active'
      },
      {
        title: 'Thiết kế UI/UX chuyên nghiệp',
        author: 'Trần Thị B',
        isbn: '978-604-2-12346-7',
        category: 'Thiết kế',
        description: 'Nguyên tắc và thực hành thiết kế giao diện người dùng hiệu quả',
        publisher: 'NXB Thiết kế',
        publishYear: 2023,
        pages: 380,
        copies: 3,
        available: 1,
        borrowed: 2,
        rating: 4.6,
        totalRatings: 98,
        totalBorrows: 67,
        image: '/placeholder.svg?height=300&width=200',
        status: 'active'
      },
      {
        title: 'Khoa học dữ liệu với Python',
        author: 'Lê Văn C',
        isbn: '978-604-2-12347-8',
        category: 'Khoa học',
        description: 'Phân tích dữ liệu và machine learning với Python',
        publisher: 'NXB Khoa học',
        publishYear: 2022,
        pages: 520,
        copies: 4,
        available: 0,
        borrowed: 4,
        rating: 4.9,
        totalRatings: 203,
        totalBorrows: 134,
        image: '/placeholder.svg?height=300&width=200',
        status: 'active'
      },
      {
        title: 'Marketing số trong thời đại 4.0',
        author: 'Phạm Thị D',
        isbn: '978-604-2-12348-9',
        category: 'Kinh doanh',
        description: 'Chiến lược marketing hiệu quả trên các nền tảng số',
        publisher: 'NXB Kinh tế',
        publishYear: 2023,
        pages: 320,
        copies: 6,
        available: 3,
        borrowed: 3,
        rating: 4.5,
        totalRatings: 87,
        totalBorrows: 56,
        image: '/placeholder.svg?height=300&width=200',
        status: 'active'
      }
    ];

    const savedBooks = await Book.insertMany(books);
    console.log(`✅ Created ${savedBooks.length} books`);

    // Create borrow records based on your borrowed books data
    const borrows = [
      {
        user: savedUsers[0]._id,
        book: savedBooks[0]._id,
        borrowDate: new Date('2024-01-15'),
        dueDate: new Date('2024-02-14'),
        status: 'active',
        progress: 65
      },
      {
        user: savedUsers[1]._id,
        book: savedBooks[1]._id,
        borrowDate: new Date('2024-01-20'),
        dueDate: new Date('2024-02-19'),
        status: 'active',
        progress: 30
      },
      {
        user: savedUsers[0]._id,
        book: savedBooks[3]._id,
        borrowDate: new Date('2024-01-10'),
        dueDate: new Date('2024-02-09'),
        status: 'overdue',
        progress: 85
      }
    ];

    const savedBorrows = await Borrow.insertMany(borrows);
    console.log(`✅ Created ${savedBorrows.length} borrow records`);

    console.log('\n🎉 Sample data seeded successfully!');
    console.log('📚 Admin login: admin@libraryhub.com / admin123');
    console.log('👤 User login: user1@example.com / user123');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
