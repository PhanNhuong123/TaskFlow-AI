# AlPHA - Hệ thống Quản lý Báo cáo và Giải quyết Vấn đề với AI

Hệ thống quản lý báo cáo vấn đề thông minh sử dụng AI và Pinecone Vector Database để phân tích, phân loại và đề xuất giải pháp tự động.

## 🏗️ Cấu trúc dự án

```
AlPHA/
├── server/          # Backend API (Node.js + Express)
├── client/          # Frontend React App
├── docs/            # Tài liệu dự án
├── .taskmaster/     # Quản lý task và tiến độ
└── README.md        # Hướng dẫn này
```

## 🚀 Cách chạy ứng dụng

### **Phương pháp 1: Chạy cả hai cùng lúc từ thư mục gốc (Khuyến nghị)**

#### **Sử dụng Node.js script:**
```bash
# Chạy script tự động
node start-both.js
```

#### **Sử dụng PowerShell (Windows):**
```powershell
# Chạy script PowerShell
.\start-both.ps1
```

#### **Sử dụng Batch file (Windows):**
```cmd
# Chạy script batch
start-both.bat
```

Các script này sẽ:
- Khởi động backend server trên port 3001
- Khởi động frontend React app trên port 3000
- Mở cả hai trong terminal riêng biệt
- Dừng cả hai khi đóng terminal

### **Phương pháp 2: Chạy riêng biệt**

#### **Backend (Server)**
```bash
cd server

# Cài đặt dependencies (chỉ cần làm một lần)
npm install

# Tạo file .env từ env.example
copy env.example .env

# Chỉnh sửa file .env với Pinecone credentials thực tế
# PINECONE_API_KEY=your_actual_api_key
# PINECONE_ENVIRONMENT=your_environment

# Chạy development server
npm run dev

# Hoặc chạy production server
npm start
```

**Backend sẽ chạy trên:** http://localhost:3001

#### **Frontend (Client)**
```bash
cd client

# Cài đặt dependencies (chỉ cần làm một lần)
npm install

# Chạy development server
npm start
```

**Frontend sẽ chạy trên:** http://localhost:3000

## 🔧 Cấu hình cần thiết

### **1. Pinecone Vector Database**
Tạo file `.env` trong thư mục `server/` với:

```env
PINECONE_API_KEY=your_pinecone_api_key_here
PINECONE_ENVIRONMENT=your_pinecone_environment_here
PINECONE_INDEX_NAME=reportai
PINECONE_NAMESPACE=mvp
PORT=3001
NODE_ENV=development
```

### **2. Cài đặt Pinecone Index**
```bash
cd server
npm run setup
```

## 📊 API Endpoints

### **Health Check**
- `GET /health` - Kiểm tra trạng thái server

### **Pinecone Management**
- `GET /api/pinecone/status` - Trạng thái Pinecone
- `GET /api/pinecone/index/info` - Thông tin index
- `GET /api/pinecone/index/health` - Kiểm tra sức khỏe index

### **Reports API**
- `GET /api/reports` - Lấy danh sách báo cáo
- `POST /api/reports` - Tạo báo cáo mới
- `GET /api/reports/:id` - Lấy báo cáo theo ID
- `PUT /api/reports/:id` - Cập nhật báo cáo
- `DELETE /api/reports/:id` - Xóa báo cáo

## 🧪 Testing

### **Backend Tests**
```bash
cd server
npm test
```

### **Frontend Tests**
```bash
cd client
npm test
```

### **Pinecone Tests**
```bash
cd server
npm run test-pinecone
npm run test-vectors
npm run test-query
npm run test-reports
```

## 📝 Scripts hữu ích

### **Backend Scripts**
- `npm run setup` - Thiết lập Pinecone
- `npm run init-index` - Khởi tạo index
- `npm run upsert-sample` - Thêm dữ liệu mẫu
- `npm run dev` - Development mode với auto-restart

### **Frontend Scripts**
- `npm start` - Development server
- `npm run build` - Build production
- `npm test` - Chạy tests

## 🌐 Truy cập ứng dụng

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001
- **Health Check:** http://localhost:3001/health
- **API Docs:** http://localhost:3001/api

## 🛠️ Công nghệ sử dụng

- **Backend:** Node.js, Express.js, Pinecone Vector DB
- **Frontend:** React.js, Tailwind CSS
- **AI/ML:** Pinecone Vector Search, OpenAI/Anthropic APIs
- **Database:** Pinecone Vector Database
- **Development:** Nodemon, Concurrently

## 📚 Tài liệu thêm

Xem thư mục `docs/` để biết thêm chi tiết về:
- Thiết kế schema Pinecone
- Kiến trúc hệ thống
- API documentation
- Deployment guide
