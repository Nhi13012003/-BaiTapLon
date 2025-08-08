const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

// Import routes
const authRoutes = require("./routes/auth");
const bookRoutes = require("./routes/books");
const userRoutes = require("./routes/users");
const borrowRoutes = require("./routes/borrows");
const reviewRoutes = require("./routes/reviews");
const statsRoutes = require("./routes/stats");

const app = express();

// Middleware
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:3001"],
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Connect to MongoDB
mongoose
  .connect(
    process.env.MONGODB_URI || "mongodb://localhost:27017/library_management"
  )
  .then(() => console.log("✅ Connected to MongoDB"))
  .catch((err) => console.error("❌ MongoDB connection error:", err));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/users", userRoutes);
app.use("/api/borrows", borrowRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/stats", statsRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Library Management API is running",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    endpoints: {
      auth: "/api/auth",
      books: "/api/books",
      users: "/api/users",
      borrows: "/api/borrows",
      reviews: "/api/reviews",
      stats: "/api/stats",
    },
  });
});

// API documentation endpoint
app.get("/api/docs", (req, res) => {
  res.json({
    title: "Library Management API Documentation",
    version: "1.0.0",
    description: "Complete REST API for Library Management System",
    baseURL: `${req.protocol}://${req.get("host")}/api`,
    endpoints: {
      authentication: {
        "POST /auth/register": "Register new user",
        "POST /auth/login": "User login",
        "GET /auth/me": "Get current user",
        "PUT /auth/profile": "Update profile",
        "PUT /auth/change-password": "Change password",
        "POST /auth/forgot-password": "Forgot password",
        "POST /auth/refresh-token": "Refresh JWT token",
      },
      books: {
        "GET /books": "Get all books with filtering",
        "GET /books/featured": "Get featured books",
        "GET /books/popular": "Get popular books",
        "GET /books/new-arrivals": "Get new arrivals",
        "GET /books/categories": "Get book categories",
        "GET /books/:id": "Get book by ID",
        "POST /books": "Create book (Admin)",
        "PUT /books/:id": "Update book (Admin)",
        "DELETE /books/:id": "Delete book (Admin)",
        "POST /books/bulk-import": "Bulk import books (Admin)",
        "POST /books/:id/reviews": "Add review to book",
      },
      users: {
        "GET /users": "Get all users (Admin)",
        "GET /users/statistics": "Get user statistics (Admin)",
        "GET /users/:id": "Get user by ID (Admin)",
        "POST /users": "Create user (Admin)",
        "PUT /users/:id": "Update user (Admin)",
        "PATCH /users/:id/status": "Update user status (Admin)",
        "DELETE /users/:id": "Delete user (Admin)",
        "PATCH /users/bulk-update": "Bulk update users (Admin)",
        "GET /users/export/csv": "Export users CSV (Admin)",
      },
      borrows: {
        "GET /borrows": "Get all borrows (Admin)",
        "GET /borrows/recent": "Get recent borrows (Admin)",
        "POST /borrows/borrow": "Borrow book",
        "POST /borrows/return/:id": "Return book",
        "POST /borrows/extend/:id": "Extend borrow",
        "GET /borrows/my-borrows": "Get user borrows",
        "GET /borrows/overdue": "Get overdue books (Admin)",
      },
      reviews: {
        "GET /reviews": "Get all reviews (Admin)",
        "GET /reviews/book/:bookId": "Get reviews by book",
        "PUT /reviews/:id": "Update review",
        "DELETE /reviews/:id": "Delete review",
        "POST /reviews/:id/helpful": "Mark review helpful",
        "POST /reviews/:id/report": "Report review",
        "GET /reviews/reported": "Get reported reviews (Admin)",
        "PATCH /reviews/:id/unreport": "Unreport review (Admin)",
      },
      statistics: {
        "GET /stats/dashboard": "Get dashboard stats (Admin)",
        "GET /stats/categories": "Get category stats (Admin)",
      },
    },
    authentication: {
      type: "Bearer Token",
      header: "Authorization: Bearer <token>",
      note: "Get token from /auth/login endpoint",
    },
    sampleCredentials: {
      admin: {
        email: "admin@libraryhub.com",
        password: "admin123",
      },
      user: {
        email: "user1@example.com",
        password: "user123",
      },
    },
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: "Something went wrong!",
    error: process.env.NODE_ENV === "development" ? err.message : {},
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api/docs`);
  console.log(`❤️  Health Check: http://localhost:${PORT}/api/health`);
});

module.exports = app;
