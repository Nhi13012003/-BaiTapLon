const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const Book = require('../models/Book');
const User = require('../models/User');
const Borrow = require('../models/Borrow');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/library_management');

const importFromJSON = async () => {
  try {
    console.log('📥 Starting JSON import...');

    // Read JSON files
    const booksPath = path.join(__dirname, 'data', 'books.json');
    const usersPath = path.join(__dirname, 'data', 'users.json');
    const borrowsPath = path.join(__dirname, 'data', 'borrows.json');

    if (fs.existsSync(booksPath)) {
      const booksData = JSON.parse(fs.readFileSync(booksPath, 'utf8'));
      await Book.insertMany(booksData);
      console.log(`✅ Imported ${booksData.length} books from JSON`);
    }

    if (fs.existsSync(usersPath)) {
      const usersData = JSON.parse(fs.readFileSync(usersPath, 'utf8'));
      await User.insertMany(usersData);
      console.log(`✅ Imported ${usersData.length} users from JSON`);
    }

    if (fs.existsSync(borrowsPath)) {
      const borrowsData = JSON.parse(fs.readFileSync(borrowsPath, 'utf8'));
      await Borrow.insertMany(borrowsData);
      console.log(`✅ Imported ${borrowsData.length} borrows from JSON`);
    }

    console.log('🎉 JSON import completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error importing from JSON:', error);
    process.exit(1);
  }
};

importFromJSON();
