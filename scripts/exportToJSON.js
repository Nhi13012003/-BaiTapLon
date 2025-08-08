const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const Book = require('../models/Book');
const User = require('../models/User');
const Borrow = require('../models/Borrow');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/library_management');

const exportToJSON = async () => {
  try {
    console.log('📤 Starting data export...');

    // Create data directory if it doesn't exist
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir);
    }

    // Export books
    const books = await Book.find({}).lean();
    fs.writeFileSync(
      path.join(dataDir, 'books.json'),
      JSON.stringify(books, null, 2)
    );
    console.log(`✅ Exported ${books.length} books`);

    // Export users (without passwords)
    const users = await User.find({}).select('-password').lean();
    fs.writeFileSync(
      path.join(dataDir, 'users.json'),
      JSON.stringify(users, null, 2)
    );
    console.log(`✅ Exported ${users.length} users`);

    // Export borrows
    const borrows = await Borrow.find({}).populate('user', 'name email').populate('book', 'title author').lean();
    fs.writeFileSync(
      path.join(dataDir, 'borrows.json'),
      JSON.stringify(borrows, null, 2)
    );
    console.log(`✅ Exported ${borrows.length} borrows`);

    console.log('🎉 Data export completed!');
    console.log(`📁 Files saved in: ${dataDir}`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error exporting data:', error);
    process.exit(1);
  }
};

exportToJSON();
