const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const Book = require("../models/Book");
const User = require("../models/User");
const Borrow = require("../models/Borrow");
const Review = require("../models/Review");

// Connect to MongoDB
mongoose.connect(
  process.env.MONGODB_URI || "mongodb://localhost:27017/library_management"
);

const categories = [
  "Công nghệ",
  "Thiết kế",
  "Khoa học",
  "Kinh doanh",
  "Văn học",
  "Lịch sử",
  "Khác",
];
const publishers = [
  "NXB Trẻ",
  "NXB Kim Đồng",
  "NXB Giáo dục",
  "NXB Thông tin và Truyền thông",
  "NXB Lao động",
  "NXB Khoa học và Kỹ thuật",
  "NXB Văn học",
];
const levels = ["Bronze", "Silver", "Gold", "Platinum"];
const statuses = ["active", "suspended", "inactive"];

// Dữ liệu sách thực tế
const booksData = [
  // Công nghệ
  {
    title: "JavaScript: The Definitive Guide",
    author: "David Flanagan",
    isbn: "978-1491952023",
    category: "Công nghệ",
    description: "Hướng dẫn toàn diện về JavaScript từ cơ bản đến nâng cao",
    publisher: "NXB Thông tin và Truyền thông",
    publishYear: 2020,
    pages: 706,
    bookLanguage: "vietnamese",
  },
  {
    title: "Clean Code: A Handbook of Agile Software Craftsmanship",
    author: "Robert C. Martin",
    isbn: "978-0132350884",
    category: "Công nghệ",
    description: "Nghệ thuật viết code sạch và dễ bảo trì",
    publisher: "NXB Khoa học và Kỹ thuật",
    publishYear: 2019,
    pages: 464,
    bookLanguage: "vietnamese",
  },
  {
    title: "Python Crash Course",
    author: "Eric Matthes",
    isbn: "978-1593279288",
    category: "Công nghệ",
    description: "Học Python nhanh chóng với các dự án thực tế",
    publisher: "NXB Khoa học và Kỹ thuật",
    publishYear: 2021,
    pages: 544,
    bookLanguage: "vietnamese",
  },
  {
    title: "React: Up & Running",
    author: "Stoyan Stefanov",
    isbn: "978-1491931820",
    category: "Công nghệ",
    description: "Xây dựng ứng dụng web với React",
    publisher: "NXB Thông tin và Truyền thông",
    publishYear: 2020,
    pages: 222,
    bookLanguage: "vietnamese",
  },
  {
    title: "Node.js Design Patterns",
    author: "Mario Casciaro",
    isbn: "978-1785885587",
    category: "Công nghệ",
    description: "Các mẫu thiết kế trong Node.js",
    publisher: "NXB Khoa học và Kỹ thuật",
    publishYear: 2021,
    pages: 396,
    bookLanguage: "vietnamese",
  },

  // Thiết kế
  {
    title: "Don't Make Me Think",
    author: "Steve Krug",
    isbn: "978-0321965516",
    category: "Thiết kế",
    description: "Nguyên tắc thiết kế web dễ sử dụng",
    publisher: "NXB Trẻ",
    publishYear: 2019,
    pages: 216,
    bookLanguage: "vietnamese",
  },
  {
    title: "The Design of Everyday Things",
    author: "Don Norman",
    isbn: "978-0465050659",
    category: "Thiết kế",
    description: "Tâm lý học trong thiết kế sản phẩm",
    publisher: "NXB Trẻ",
    publishYear: 2020,
    pages: 368,
    bookLanguage: "vietnamese",
  },
  {
    title: "Atomic Design",
    author: "Brad Frost",
    isbn: "978-0998296609",
    category: "Thiết kế",
    description: "Phương pháp thiết kế hệ thống giao diện",
    publisher: "NXB Trẻ",
    publishYear: 2021,
    pages: 272,
    bookLanguage: "vietnamese",
  },

  // Khoa học
  {
    title: "Sapiens: Lược sử loài người",
    author: "Yuval Noah Harari",
    isbn: "978-0062316097",
    category: "Khoa học",
    description: "Câu chuyện về sự tiến hóa của loài người",
    publisher: "NXB Trẻ",
    publishYear: 2018,
    pages: 443,
    bookLanguage: "vietnamese",
  },
  {
    title: "Homo Deus: Lược sử tương lai",
    author: "Yuval Noah Harari",
    isbn: "978-0062464316",
    category: "Khoa học",
    description: "Tương lai của nhân loại trong kỷ nguyên AI",
    publisher: "NXB Trẻ",
    publishYear: 2019,
    pages: 448,
    bookLanguage: "vietnamese",
  },
  {
    title: "A Brief History of Time",
    author: "Stephen Hawking",
    isbn: "978-0553380163",
    category: "Khoa học",
    description: "Lịch sử vũ trụ từ Big Bang đến hố đen",
    publisher: "NXB Khoa học và Kỹ thuật",
    publishYear: 2017,
    pages: 256,
    bookLanguage: "vietnamese",
  },

  // Kinh doanh
  {
    title: "Lean Startup",
    author: "Eric Ries",
    isbn: "978-0307887894",
    category: "Kinh doanh",
    description: "Phương pháp khởi nghiệp tinh gọn",
    publisher: "NXB Lao động",
    publishYear: 2020,
    pages: 336,
    bookLanguage: "vietnamese",
  },
  {
    title: "Zero to One",
    author: "Peter Thiel",
    isbn: "978-0804139298",
    category: "Kinh doanh",
    description: "Ghi chú về khởi nghiệp và xây dựng tương lai",
    publisher: "NXB Lao động",
    publishYear: 2019,
    pages: 224,
    bookLanguage: "vietnamese",
  },
  {
    title: "The Hard Thing About Hard Things",
    author: "Ben Horowitz",
    isbn: "978-0062273208",
    category: "Kinh doanh",
    description: "Xây dựng doanh nghiệp khi không có câu trả lời dễ dàng",
    publisher: "NXB Lao động",
    publishYear: 2021,
    pages: 304,
    bookLanguage: "vietnamese",
  },

  // Văn học
  {
    title: "Tôi thấy hoa vàng trên cỏ xanh",
    author: "Nguyễn Nhật Ánh",
    isbn: "978-6041315709",
    category: "Văn học",
    description: "Tiểu thuyết về tuổi thơ miền quê Việt Nam",
    publisher: "NXB Trẻ",
    publishYear: 2018,
    pages: 544,
    bookLanguage: "vietnamese",
  },
  {
    title: "Số đỏ",
    author: "Vũ Trọng Phụng",
    isbn: "978-6041315716",
    category: "Văn học",
    description: "Tiểu thuyết phê phán xã hội",
    publisher: "NXB Văn học",
    publishYear: 2017,
    pages: 320,
    bookLanguage: "vietnamese",
  },
  {
    title: "Dế Mèn phiêu lưu ký",
    author: "Tô Hoài",
    isbn: "978-6041315723",
    category: "Văn học",
    description: "Truyện thiếu nhi kinh điển Việt Nam",
    publisher: "NXB Kim Đồng",
    publishYear: 2019,
    pages: 280,
    bookLanguage: "vietnamese",
  },

  // Lịch sử
  {
    title: "Lịch sử Việt Nam",
    author: "Trần Trọng Kim",
    isbn: "978-6041315730",
    category: "Lịch sử",
    description: "Lịch sử dân tộc Việt Nam qua các thời kỳ",
    publisher: "NXB Giáo dục",
    publishYear: 2018,
    pages: 456,
    bookLanguage: "vietnamese",
  },
  {
    title: "Đại Việt sử ký toàn thư",
    author: "Ngô Sĩ Liên",
    isbn: "978-6041315747",
    category: "Lịch sử",
    description: "Sử sách cổ nhất của Việt Nam",
    publisher: "NXB Giáo dục",
    publishYear: 2017,
    pages: 680,
    bookLanguage: "vietnamese",
  },
];

// Tên người Việt Nam thực tế
const vietnameseNames = [
  "Nguyễn Văn An",
  "Trần Thị Bình",
  "Lê Văn Cường",
  "Phạm Thị Dung",
  "Hoàng Văn Em",
  "Vũ Thị Phương",
  "Đặng Văn Giang",
  "Bùi Thị Hoa",
  "Ngô Văn Inh",
  "Đinh Thị Kim",
  "Lý Văn Long",
  "Mai Thị Minh",
  "Tạ Văn Nam",
  "Chu Thị Oanh",
  "Đỗ Văn Phúc",
  "Phan Thị Quỳnh",
  "Võ Văn Rồng",
  "Lưu Thị Sương",
  "Trịnh Văn Tài",
  "Hồ Thị Uyên",
  "Cao Văn Vinh",
  "Dương Thị Xuân",
  "Lâm Văn Yên",
  "Tôn Thị Zung",
  "Huỳnh Văn Bảo",
  "Lê Thị Cẩm",
  "Nguyễn Văn Đức",
  "Trần Thị Ế",
  "Phạm Văn Phong",
  "Hoàng Thị Giang",
  "Vũ Văn Hải",
  "Đặng Thị Ích",
  "Bùi Văn Khánh",
  "Ngô Thị Linh",
  "Đinh Văn Minh",
  "Lý Thị Nga",
  "Mai Văn Ông",
  "Tạ Thị Phượng",
  "Chu Văn Quang",
  "Đỗ Thị Rạng",
  "Phan Văn Sơn",
  "Võ Thị Tâm",
  "Lưu Văn Ước",
  "Trịnh Thị Vân",
  "Hồ Văn Xuân",
  "Cao Thị Yến",
  "Dương Văn Zung",
  "Lâm Thị Ánh",
  "Tôn Văn Bình",
  "Huỳnh Thị Cúc",
];

const generateRandomDate = (start, end) => {
  return new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime())
  );
};

const generateRandomPhone = () => {
  const prefixes = ["090", "091", "094", "083", "084", "085", "081", "082"];
  const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
  const number = Math.floor(Math.random() * 10000000)
    .toString()
    .padStart(7, "0");
  return prefix + number;
};

const seedLargeData = async () => {
  try {
    console.log("🌱 Starting to seed large dataset...");

    // Clear existing data
    await Book.deleteMany({});
    await User.deleteMany({});
    await Borrow.deleteMany({});
    await Review.deleteMany({});
    console.log("✅ Cleared existing data");

    // Create admin user
    const adminPassword = await bcrypt.hash("admin123", 10);
    const admin = new User({
      name: "Admin User",
      email: "admin@libraryhub.com",
      password: adminPassword,
      role: "admin",
      status: "active",
      phone: "0901234567",
      address: "Hà Nội, Việt Nam",
      joinDate: new Date("2023-01-01"),
    });
    await admin.save();
    console.log("✅ Created admin user");

    // Create books with multiple copies
    const books = [];
    for (let i = 0; i < booksData.length; i++) {
      const bookData = booksData[i];
      const copies = Math.floor(Math.random() * 8) + 3; // 3-10 copies
      const borrowed = Math.floor(Math.random() * Math.floor(copies * 0.7)); // Up to 70% borrowed
      const available = copies - borrowed;
      const totalBorrows = Math.floor(Math.random() * 200) + 50; // 50-250 total borrows
      const totalRatings = Math.floor(Math.random() * 100) + 20; // 20-120 ratings
      const rating = (Math.random() * 2 + 3).toFixed(1); // 3.0-5.0 rating

      const book = new Book({
        ...bookData,
        copies,
        available,
        borrowed,
        totalBorrows,
        totalRatings,
        rating: parseFloat(rating),
        status: "active",
        image: `/placeholder.svg?height=300&width=200&text=${encodeURIComponent(
          bookData.title
        )}`,
      });

      books.push(book);
    }

    // Add more random books to reach 100+ books
    const additionalTitles = [
      "Lập trình Android nâng cao",
      "iOS Development với Swift",
      "Machine Learning cơ bản",
      "Data Science với Python",
      "Blockchain và Cryptocurrency",
      "Cloud Computing AWS",
      "Docker và Kubernetes",
      "Microservices Architecture",
      "GraphQL và REST API",
      "Vue.js Complete Guide",
      "Angular Framework",
      "Flutter Mobile Development",
      "Photoshop CC 2023",
      "Illustrator cho Designer",
      "Figma UI/UX Design",
      "Sketch App Tutorial",
      "InDesign Layout Design",
      "After Effects Animation",
      "Premiere Pro Video Editing",
      "Cinema 4D 3D Modeling",
      "Blender 3D Animation",
      "Unity Game Development",
      "Unreal Engine 4",
      "Game Design Principles",
      "Digital Marketing 2023",
      "SEO và Content Marketing",
      "Social Media Strategy",
      "E-commerce Business",
      "Startup Funding Guide",
      "Leadership và Management",
      "Project Management",
      "Agile và Scrum",
      "Product Management",
      "Financial Analysis",
      "Investment Strategy",
      "Cryptocurrency Trading",
      "Personal Finance",
      "Real Estate Investment",
      "Stock Market Analysis",
      "Tâm lý học đại cương",
      "Triết học phương Đông",
      "Xã hội học hiện đại",
      "Nhân học văn hóa",
      "Chính trị học",
      "Kinh tế học vi mô",
      "Toán học cao cấp",
      "Vật lý đại cương",
      "Hóa học hữu cơ",
      "Sinh học phân tử",
      "Địa lý tự nhiên",
      "Thiên văn học",
      "Truyện Kiều",
      "Chí Phèo",
      "Lão Hạc",
      "Tắt đèn",
      "Vợ nhặt",
      "Hai đứa trẻ",
    ];

    const authors = [
      "Nguyễn Văn A",
      "Trần Thị B",
      "Lê Văn C",
      "Phạm Thị D",
      "Hoàng Văn E",
      "John Smith",
      "Jane Doe",
      "Michael Johnson",
      "Sarah Wilson",
      "David Brown",
      "Emily Davis",
      "Robert Miller",
      "Lisa Anderson",
      "James Taylor",
      "Maria Garcia",
    ];

    for (let i = 0; i < 50; i++) {
      const title =
        additionalTitles[i % additionalTitles.length] +
        ` (Phiên bản ${Math.floor(i / additionalTitles.length) + 1})`;
      const author = authors[Math.floor(Math.random() * authors.length)];
      const category =
        categories[Math.floor(Math.random() * categories.length)];
      const publisher =
        publishers[Math.floor(Math.random() * publishers.length)];
      const copies = Math.floor(Math.random() * 8) + 3;
      const borrowed = Math.floor(Math.random() * Math.floor(copies * 0.7));
      const available = copies - borrowed;

      const book = new Book({
        title,
        author,
        isbn: `978-${Math.floor(Math.random() * 1000000000)
          .toString()
          .padStart(9, "0")}`,
        category,
        description: `Cuốn sách hay về ${category.toLowerCase()} dành cho người mới bắt đầu và chuyên gia`,
        publisher,
        publishYear: Math.floor(Math.random() * 10) + 2014, // 2014-2023
        pages: Math.floor(Math.random() * 500) + 200, // 200-700 pages
        bookLanguage: Math.random() > 0.3 ? "vietnamese" : "vietnamese",
        copies,
        available,
        borrowed,
        totalBorrows: Math.floor(Math.random() * 150) + 20,
        totalRatings: Math.floor(Math.random() * 80) + 10,
        rating: parseFloat((Math.random() * 2 + 3).toFixed(1)),
        status: "active",
        image: `/placeholder.svg?height=300&width=200&text=${encodeURIComponent(
          title
        )}`,
      });

      books.push(book);
    }

    const savedBooks = await Book.insertMany(books);
    console.log(`✅ Created ${savedBooks.length} books`);

    // Create users
    const users = [];
    const userPassword = await bcrypt.hash("user123", 10);

    for (let i = 0; i < 200; i++) {
      const name =
        vietnameseNames[i % vietnameseNames.length] +
        ` ${Math.floor(i / vietnameseNames.length) + 1}`;
      const email = `user${i + 1}@example.com`;
      const level = levels[Math.floor(Math.random() * levels.length)];
      const status =
        i < 180
          ? "active"
          : statuses[Math.floor(Math.random() * statuses.length)]; // Most users active
      const totalBorrowed = Math.floor(Math.random() * 50) + 1;
      const currentBorrowed = Math.floor(Math.random() * 4); // 0-3 current borrows
      const points = Math.floor(Math.random() * 2000) + 100;
      const joinDate = generateRandomDate(
        new Date("2022-01-01"),
        new Date("2024-01-01")
      );

      const user = new User({
        name,
        email,
        password: userPassword,
        phone: generateRandomPhone(),
        dateOfBirth: generateRandomDate(
          new Date("1980-01-01"),
          new Date("2005-01-01")
        ),
        gender: Math.random() > 0.5 ? "male" : "female",
        address: `${Math.floor(Math.random() * 100) + 1} Đường ${
          Math.floor(Math.random() * 50) + 1
        }, Quận ${Math.floor(Math.random() * 12) + 1}, TP.HCM`,
        role: "user",
        status,
        level,
        totalBorrowed,
        currentBorrowed,
        points,
        joinDate,
      });

      users.push(user);
    }

    const savedUsers = await User.insertMany(users);
    console.log(`✅ Created ${savedUsers.length} users`);

    // Create borrow records
    const borrows = [];
    const borrowStatuses = ["active", "returned", "overdue"];

    for (let i = 0; i < 500; i++) {
      const user = savedUsers[Math.floor(Math.random() * savedUsers.length)];
      const book = savedBooks[Math.floor(Math.random() * savedBooks.length)];
      const borrowDate = generateRandomDate(new Date("2023-01-01"), new Date());
      const dueDate = new Date(borrowDate.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days later
      const status =
        borrowStatuses[Math.floor(Math.random() * borrowStatuses.length)];
      const returnDate =
        status === "returned" ? generateRandomDate(borrowDate, dueDate) : null;
      const progress = Math.floor(Math.random() * 100);

      const borrow = new Borrow({
        user: user._id,
        book: book._id,
        borrowDate,
        dueDate,
        returnDate,
        status,
        progress,
        fine:
          status === "overdue" ? Math.floor(Math.random() * 50000) + 10000 : 0, // 10k-60k VND fine
      });

      borrows.push(borrow);
    }

    const savedBorrows = await Borrow.insertMany(borrows);
    console.log(`✅ Created ${savedBorrows.length} borrow records`);

    // Create reviews
    const reviews = [];
    const reviewComments = [
      "Cuốn sách rất hay và bổ ích!",
      "Nội dung dễ hiểu, phù hợp cho người mới bắt đầu",
      "Tác giả viết rất chi tiết và có tính thực tiễn cao",
      "Đây là cuốn sách tôi khuyên mọi người nên đọc",
      "Kiến thức trong sách rất cập nhật và hữu ích",
      "Cách trình bày rõ ràng, logic",
      "Sách có nhiều ví dụ thực tế hay",
      "Đọc xong có thêm nhiều kiến thức mới",
      "Nội dung phong phú và đa dạng",
      "Tôi rất thích phong cách viết của tác giả",
      "Sách này đáng đọc nhiều lần",
      "Kiến thức chuyên sâu và chất lượng",
      "Rất phù hợp cho công việc hiện tại của tôi",
      "Cuốn sách mở mang tầm nhìn",
      "Nội dung thú vị và không nhàm chán",
    ];

    for (let i = 0; i < 300; i++) {
      const user = savedUsers[Math.floor(Math.random() * savedUsers.length)];
      const book = savedBooks[Math.floor(Math.random() * savedBooks.length)];
      const rating = Math.floor(Math.random() * 5) + 1; // 1-5 stars
      const comment =
        reviewComments[Math.floor(Math.random() * reviewComments.length)];
      const helpful = Math.floor(Math.random() * 20); // 0-19 helpful votes

      // Check if review already exists for this user-book combination
      const existingReview = reviews.find(
        (r) =>
          r.user.toString() === user._id.toString() &&
          r.book.toString() === book._id.toString()
      );

      if (!existingReview) {
        const review = new Review({
          user: user._id,
          book: book._id,
          rating,
          comment,
          helpful,
          reported: Math.random() < 0.05, // 5% chance of being reported
        });

        reviews.push(review);
      }
    }

    const savedReviews = await Review.insertMany(reviews);
    console.log(`✅ Created ${savedReviews.length} reviews`);

    console.log("\n🎉 Large dataset seeded successfully!");
    console.log("📊 Summary:");
    console.log(`   📚 Books: ${savedBooks.length}`);
    console.log(`   👥 Users: ${savedUsers.length + 1} (including admin)`);
    console.log(`   📖 Borrows: ${savedBorrows.length}`);
    console.log(`   ⭐ Reviews: ${savedReviews.length}`);
    console.log("\n🔑 Login credentials:");
    console.log("   📚 Admin: admin@libraryhub.com / admin123");
    console.log("   👤 User: user1@example.com / user123");
    console.log("   👤 User: user2@example.com / user123");
    console.log("   ... (user1 to user200)");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding large dataset:", error);
    process.exit(1);
  }
};

seedLargeData();
