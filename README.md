# Library Management System

## 🚀 Cài đặt và chạy

### 1. Cài đặt dependencies
\`\`\`bash
npm install
\`\`\`

### 2. Cài đặt shadcn/ui components
\`\`\`bash
npx shadcn@latest init
npx shadcn@latest add button card input table tabs badge avatar progress dialog select label textarea separator
\`\`\`

### 3. Khởi động MongoDB
Đảm bảo MongoDB đang chạy trên máy của bạn.

### 4. Seed dữ liệu mẫu
\`\`\`bash
npm run seed
\`\`\`

### 5. Chạy server
\`\`\`bash
# Development mode
npm run dev

# Production mode
npm start
\`\`\`

Backend API sẽ chạy tại: `http://localhost:5000`
Frontend sẽ chạy tại: `http://localhost:3000`

## 🔗 Kết nối Backend

Đảm bảo backend API đang chạy tại `http://localhost:5000`

## 🔑 Thông tin đăng nhập

**Admin:**
- Email: admin@libraryhub.com
- Password: admin123

**User:**
- Email: user1@example.com  
- Password: user123

## ✨ Tính năng

### Backend
- **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Admin/User)
  - Password hashing with bcrypt

- **Book Management**
  - CRUD operations for books
  - Search and filtering
  - Category management
  - Availability tracking

- **User Management**
  - User registration and profile management
  - User levels (Bronze, Silver, Gold, Platinum)
  - Points system
  - Status management (Active, Suspended, Inactive)

- **Borrowing System**
  - Book borrowing and returning
  - Due date tracking
  - Extension functionality
  - Overdue management with fines
  - Borrowing limits based on user level

- **Statistics & Reports**
  - Dashboard statistics
  - Monthly borrowing trends
  - Category popularity
  - Performance metrics

### Frontend
- **Dashboard tổng quan** với thống kê realtime
- **Quản lý sách** - CRUD operations
- **Quản lý người dùng** - xem, chỉnh sửa, khóa tài khoản
- **Quản lý mượn trả** - theo dõi tình trạng mượn sách
- **Báo cáo và thống kê** - phân tích dữ liệu
- **Authentication** - đăng nhập bảo mật
- **Responsive design** - tương thích mobile

## 🛠️ Tech Stack

### Backend
- Node.js + Express.js
- MongoDB + Mongoose
- JWT Authentication
- bcryptjs for password hashing
- express-validator for validation

### Frontend
- Next.js 14 (App Router)
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui components
- Lucide React icons

## Database Models

### User
- Personal information (name, email, phone, etc.)
- Authentication (password, role)
- Library-specific data (level, points, borrowing limits)
- Status tracking

### Book
- Book details (title, author, ISBN, etc.)
- Inventory management (copies, available, borrowed)
- Metadata (category, rating, description)
- Statistics (total borrows, ratings)

### Borrow
- Borrowing relationship between user and book
- Date tracking (borrow, due, return dates)
- Status management (active, returned, overdue, lost)
- Fine calculation for overdue books

### Review
- User reviews and ratings for books
- Comment system with moderation

## Development

Start the development server with auto-reload:
\`\`\`bash
npm run dev
\`\`\`

The API will be available at `http://localhost:5000`

## License

MIT License
