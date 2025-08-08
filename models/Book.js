const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    author: {
      type: String,
      required: [true, "Author is required"],
      trim: true,
    },
    isbn: {
      type: String,
      required: [true, "ISBN is required"],
      unique: true,
      trim: true,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Công nghệ",
        "Thiết kế",
        "Khoa học",
        "Kinh doanh",
        "Văn học",
        "Lịch sử",
        "Khác",
      ],
    },
    description: {
      type: String,
      trim: true,
    },
    publisher: {
      type: String,
      trim: true,
    },
    publishYear: {
      type: Number,
      min: 1900,
      max: new Date().getFullYear(),
    },
    pages: {
      type: Number,
      min: 1,
    },
    bookLanguage: {
      type: String,
      default: "vietnamese",
    },
    copies: {
      type: Number,
      required: [true, "Number of copies is required"],
      min: 1,
    },
    available: {
      type: Number,
      required: true,
      min: 0,
    },
    borrowed: {
      type: Number,
      default: 0,
      min: 0,
    },
    image: {
      type: String,
      default: "",
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    totalRatings: {
      type: Number,
      default: 0,
    },
    totalBorrows: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ["active", "inactive", "maintenance"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

// Index for search functionality
bookSchema.index({ title: "text", author: "text", description: "text" });

module.exports = mongoose.model("Book", bookSchema);
