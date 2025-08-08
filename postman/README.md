# 📮 Postman Collection - Library Management API

## 🚀 Cách sử dụng

### 1. Import Collection và Environment

1. Mở Postman
2. Click **Import** 
3. Chọn file `Library_Management_API.postman_collection.json`
4. Import environment `Library_Management_Environment.postman_environment.json`
5. Chọn environment "Library Management Environment"

### 2. Thiết lập Environment

Đảm bảo các biến sau được set:
- `base_url`: `http://localhost:5000/api`
- `admin_email`: `admin@libraryhub.com`
- `admin_password`: `admin123`
- `user_email`: `user1@example.com`
- `user_password`: `user123`

### 3. Workflow Test

#### Bước 1: Health Check
\`\`\`
GET {{base_url}}/health
\`\`\`

#### Bước 2: Login Admin
\`\`\`
POST {{base_url}}/auth/login
Body: {
  "email": "{{admin_email}}",
  "password": "{{admin_password}}"
}
\`\`\`
→ Token sẽ tự động lưu vào `auth_token`

#### Bước 3: Test các endpoints
1. **Books**: Tạo, sửa, xóa, tìm kiếm sách
2. **Users**: Quản lý người dùng
3. **Borrows**: Mượn/trả sách
4. **Reviews**: Đánh giá sách
5. **Statistics**: Thống kê dashboard

## 📋 Danh sách Endpoints

### 🔐 Authentication (7 endpoints)
- `POST /auth/register` - Đăng ký
- `POST /auth/login` - Đăng nhập
- `GET /auth/me` - Thông tin user hiện tại
- `PUT /auth/profile` - Cập nhật profile
- `PUT /auth/change-password` - Đổi mật khẩu
- `POST /auth/forgot-password` - Quên mật khẩu
- `POST /auth/refresh-token` - Refresh token

### 📚 Books (11 endpoints)
- `GET /books` - Danh sách sách (có filter, search, sort)
- `GET /books/featured` - Sách nổi bật
- `GET /books/popular` - Sách phổ biến
- `GET /books/new-arrivals` - Sách mới
- `GET /books/categories` - Danh mục sách
- `GET /books/:id` - Chi tiết sách
- `POST /books` - Tạo sách (Admin)
- `PUT /books/:id` - Sửa sách (Admin)
- `DELETE /books/:id` - Xóa sách (Admin)
- `POST /books/bulk-import` - Import hàng loạt (Admin)
- `POST /books/:id/reviews` - Thêm đánh giá

### 👥 Users (9 endpoints)
- `GET /users` - Danh sách users (Admin)
- `GET /users/statistics` - Thống kê users (Admin)
- `GET /users/:id` - Chi tiết user (Admin)
- `POST /users` - Tạo user (Admin)
- `PUT /users/:id` - Sửa user (Admin)
- `PATCH /users/:id/status` - Đổi trạng thái (Admin)
- `DELETE /users/:id` - Xóa user (Admin)
- `PATCH /users/bulk-update` - Cập nhật hàng loạt (Admin)
- `GET /users/export/csv` - Export CSV (Admin)

### 📖 Borrows (6 endpoints)
- `GET /borrows` - Danh sách mượn sách (Admin)
- `GET /borrows/recent` - Mượn sách gần đây (Admin)
- `POST /borrows/borrow` - Mượn sách
- `POST /borrows/return/:id` - Trả sách
- `POST /borrows/extend/:id` - Gia hạn
- `GET /borrows/my-borrows` - Sách đang mượn
- `GET /borrows/overdue` - Sách quá hạn (Admin)

### ⭐ Reviews (8 endpoints)
- `GET /reviews` - Tất cả đánh giá (Admin)
- `GET /reviews/book/:bookId` - Đánh giá theo sách
- `PUT /reviews/:id` - Sửa đánh giá
- `DELETE /reviews/:id` - Xóa đánh giá
- `POST /reviews/:id/helpful` - Đánh dấu hữu ích
- `POST /reviews/:id/report` - Báo cáo đánh giá
- `GET /reviews/reported` - Đánh giá bị báo cáo (Admin)
- `PATCH /reviews/:id/unreport` - Bỏ báo cáo (Admin)

### 📊 Statistics (2 endpoints)
- `GET /stats/dashboard` - Thống kê dashboard (Admin)
- `GET /stats/categories` - Thống kê theo danh mục (Admin)

### ❤️ Health Check (2 endpoints)
- `GET /health` - Kiểm tra API
- `GET /docs` - Tài liệu API

## 🔧 Test Scenarios

### Scenario 1: Admin Workflow
1. Login admin
2. Xem dashboard stats
3. Tạo sách mới
4. Xem danh sách users
5. Cập nhật trạng thái user
6. Xem sách quá hạn

### Scenario 2: User Workflow
1. Register user mới
2. Login user
3. Xem danh sách sách
4. Mượn sách
5. Xem sách đang mượn
6. Trả sách và đánh giá

### Scenario 3: Book Management
1. Tạo sách mới
2. Bulk import nhiều sách
3. Tìm kiếm sách
4. Cập nhật thông tin sách
5. Xóa sách

## 🎯 Tips sử dụng

### Auto-save Variables
Collection tự động lưu:
- `auth_token` sau khi login
- `user_id` từ response
- `book_id` từ response
- `borrow_id` từ response

### Query Parameters
Sử dụng query params cho filtering:
\`\`\`
GET /books?category=Công nghệ&search=javascript&page=1&limit=10&sortBy=rating&sortOrder=desc
\`\`\`

### Bulk Operations
Test bulk import books:
\`\`\`json
{
  "books": [
    {
      "title": "Book 1",
      "author": "Author 1", 
      "isbn": "978-1111111111",
      "category": "Công nghệ",
      "copies": 3
    }
  ]
}
\`\`\`

### Error Handling
API trả về format nhất quán:
\`\`\`json
{
  "success": false,
  "message": "Error message",
  "errors": [...] // validation errors
}
\`\`\`

## 🔍 Debugging

1. **Check Environment**: Đảm bảo đã chọn đúng environment
2. **Check Token**: Token có thể hết hạn, login lại
3. **Check Server**: Đảm bảo server đang chạy port 5000
4. **Check MongoDB**: Database phải có dữ liệu seed

## 📝 Notes

- Tất cả endpoints trả về JSON
- Authentication dùng Bearer Token
- Admin endpoints cần role admin
- Pagination mặc định: page=1, limit=10
- File upload chưa implement (dùng placeholder images)
