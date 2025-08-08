# 📊 Hướng dẫn Import Dữ liệu

## 🚀 Các cách import dữ liệu

### 1. Seed dữ liệu cơ bản (ít dữ liệu)
\`\`\`bash
npm run seed
\`\`\`

### 2. Seed dữ liệu lớn (nhiều dữ liệu)
\`\`\`bash
npm run seed-large
\`\`\`
**Tạo ra:**
- 📚 100+ sách với nhiều thể loại
- 👥 200+ người dùng với thông tin đầy đủ
- 📖 500+ giao dịch mượn/trả
- ⭐ 300+ đánh giá sách

### 3. Import từ file JSON
\`\`\`bash
# Đặt file JSON vào thư mục scripts/data/
npm run import-json
\`\`\`

### 4. Export dữ liệu hiện tại
\`\`\`bash
npm run export-json
\`\`\`

### 5. Import bằng MongoDB Shell
\`\`\`bash
mongosh library_management scripts/mongoImport.js
\`\`\`

## 📁 Cấu trúc file JSON

### books.json
\`\`\`json
[
  {
    "title": "Tên sách",
    "author": "Tác giả", 
    "isbn": "978-XXXXXXXXX",
    "category": "Danh mục",
    "copies": 5,
    "available": 3
  }
]
\`\`\`

### users.json
\`\`\`json
[
  {
    "name": "Họ tên",
    "email": "email@example.com",
    "phone": "0901234567",
    "level": "Gold",
    "status": "active"
  }
]
\`\`\`

## 🔑 Tài khoản mặc định

**Admin:**
- Email: admin@libraryhub.com
- Password: admin123

**Users:**
- Email: user1@example.com đến user200@example.com
- Password: user123

## 📊 Thống kê dữ liệu sau khi seed-large

- **Sách:** 100+ cuốn với đầy đủ thông tin
- **Người dùng:** 200+ với các cấp độ khác nhau
- **Mượn sách:** 500+ giao dịch với trạng thái đa dạng
- **Đánh giá:** 300+ review thực tế
- **Danh mục:** 7 danh mục chính
- **Trạng thái:** Active, Overdue, Returned

## 🛠️ Troubleshooting

### Lỗi kết nối MongoDB
\`\`\`bash
# Kiểm tra MongoDB đang chạy
sudo systemctl status mongod

# Khởi động MongoDB
sudo systemctl start mongod
\`\`\`

### Lỗi duplicate key
\`\`\`bash
# Xóa toàn bộ dữ liệu trước khi seed
mongosh library_management --eval "db.dropDatabase()"
\`\`\`

### Reset hoàn toàn
\`\`\`bash
# Xóa database và tạo lại
mongosh --eval "use library_management; db.dropDatabase();"
npm run seed-large
\`\`\`
