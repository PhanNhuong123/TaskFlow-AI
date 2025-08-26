# AlPHA Backend

Backend API server cho hệ thống Quản lý Báo cáo và Giải quyết Vấn đề với AI và Pinecone.

## Cài đặt

```bash
npm install
```

## Cấu hình Environment

Copy `env.example` thành `.env` và cập nhật các biến môi trường:

```bash
cp env.example .env
```

## Chạy Development Server

```bash
npm run dev
```

Server sẽ chạy tại [http://localhost:3001](http://localhost:3001).

## Chạy Production

```bash
npm start
```

## Scripts

- `npm run setup` - Thiết lập Pinecone index
- `npm run init-index` - Khởi tạo index
- `npm run test-pinecone` - Test kết nối Pinecone
- `npm run upsert-sample` - Thêm dữ liệu mẫu
- `npm test` - Chạy tests

## Cấu trúc

- `routes/` - API routes
- `services/` - Business logic
- `models/` - Data models
- `middleware/` - Express middleware
- `config/` - Configuration files
- `utils/` - Utility functions
- `scripts/` - Setup và test scripts

## API Endpoints

- `POST /api/reports` - Tạo báo cáo mới
- `GET /api/reports` - Lấy danh sách báo cáo
- `GET /api/reports/:id` - Lấy báo cáo theo ID
