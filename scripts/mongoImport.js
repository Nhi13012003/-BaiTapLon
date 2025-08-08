// MongoDB Shell Script
// Chạy bằng lệnh: mongosh library_management scripts/mongoImport.js

// Xóa dữ liệu cũ
db.books.deleteMany({});
db.users.deleteMany({});
db.borrows.deleteMany({});
db.reviews.deleteMany({});

print("✅ Cleared existing data");

// Import sách
const books = [
  {
    title: "JavaScript: The Good Parts",
    author: "Douglas Crockford",
    isbn: "978-0596517748",
    category: "Công nghệ",
    description: "Khám phá những phần tốt nhất của JavaScript",
    publisher: "NXB Thông tin và Truyền thông",
    publishYear: 2020,
    pages: 176,
    language: "Tiếng Anh",
    copies: 6,
    available: 4,
    borrowed: 2,
    rating: 4.5,
    totalRatings: 89,
    totalBorrows: 156,
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    title: "You Don't Know JS",
    author: "Kyle Simpson",
    isbn: "978-1491924464",
    category: "Công nghệ", 
    description: "Series sách về JavaScript chuyên sâu",
    publisher: "NXB Khoa học và Kỹ thuật",
    publishYear: 2021,
    pages: 278,
    language: "Tiếng Anh",
    copies: 4,
    available: 2,
    borrowed: 2,
    rating: 4.7,
    totalRatings: 134,
    totalBorrows: 203,
    status: "active",
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

db.books.insertMany(books);
print(`✅ Inserted ${books.length} books`);

// Import users
const users = [
  {
    name: "Nguyễn Văn Test",
    email: "test@example.com",
    password: "$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi", // password
    phone: "0901234567",
    role: "user",
    status: "active",
    level: "Gold",
    totalBorrowed: 15,
    currentBorrowed: 2,
    points: 750,
    joinDate: new Date("2023-06-15"),
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

db.users.insertMany(users);
print(`✅ Inserted ${users.length} users`);

print("🎉 MongoDB import completed!");
