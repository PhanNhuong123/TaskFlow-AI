# AlPHA Frontend - Hệ thống Quản lý Báo cáo Vấn đề

Frontend React.js với Tailwind CSS cho hệ thống quản lý báo cáo vấn đề AlPHA.

## 🚀 Tính năng

- **📝 Form báo cáo vấn đề**: Giao diện thân thiện để tạo báo cáo mới
- **📋 Danh sách báo cáo**: Xem tất cả báo cáo với bộ lọc và phân loại
- **📊 Dashboard**: Tổng quan thống kê dự án với biểu đồ trực quan
- **🔍 Navigation**: Điều hướng dễ dàng giữa các trang
- **📱 Responsive**: Tương thích với mọi thiết bị

## 🛠️ Công nghệ sử dụng

- **React 18** - Framework UI chính
- **React Router DOM** - Điều hướng trang
- **Tailwind CSS** - Framework CSS utility-first
- **PostCSS** - Xử lý CSS
- **Autoprefixer** - Tự động thêm vendor prefixes

## 📦 Cài đặt

1. **Cài đặt dependencies:**
   ```bash
   npm install
   ```

2. **Khởi động development server:**
   ```bash
   npm start
   ```

3. **Build production:**
   ```bash
   npm run build
   ```

4. **Chạy tests:**
   ```bash
   npm test
   ```

## 🏗️ Cấu trúc dự án

```
src/
├── components/           # React components
│   ├── Navigation.js     # Navigation bar
│   ├── IssueReportForm.js # Form báo cáo vấn đề
│   ├── IssueList.js      # Danh sách báo cáo
│   └── Dashboard.js      # Dashboard thống kê
├── App.js               # Component chính với routing
├── App.css              # Styles chính với Tailwind
└── index.js             # Entry point
```

## 🎯 Các trang chính

### 1. Trang chủ (/) - Form báo cáo
- Form nhập liệu với validation
- Các trường: tiêu đề, mô tả, mức độ nghiêm trọng, môi trường, người báo cáo
- Gửi dữ liệu đến backend API

### 2. Danh sách báo cáo (/issues)
- Hiển thị tất cả báo cáo đã gửi
- Phân loại theo mức độ nghiêm trọng và môi trường
- Thông tin chi tiết: tác giả, ngày tạo, trạng thái

### 3. Dashboard (/dashboard)
- Thống kê tổng quan dự án
- Biểu đồ phân bố theo mức độ nghiêm trọng
- Số liệu về tình trạng xử lý
- Hành động nhanh

## 🔧 Cấu hình

### Environment Variables
- `REACT_APP_API_URL`: URL của backend API (mặc định: http://localhost:3001)

### Tailwind CSS
- Cấu hình trong `tailwind.config.js`
- Custom colors và plugins
- Responsive breakpoints

### PostCSS
- Tailwind CSS processing
- Autoprefixer cho cross-browser compatibility

## 🚀 Development

### Khởi động development server
```bash
npm start
```
Server sẽ chạy tại http://localhost:3000

### Hot reload
Thay đổi code sẽ tự động reload trang

### Build optimization
```bash
npm run build
```
Tạo build tối ưu trong thư mục `build/`

## 📱 Responsive Design

- **Mobile-first** approach
- **Breakpoints**: sm (640px), md (768px), lg (1024px), xl (1280px)
- **Grid system** tự động điều chỉnh
- **Typography** responsive

## 🎨 UI Components

### Form Components
- Input fields với validation
- Select dropdowns
- Textarea với auto-resize
- Buttons với hover effects

### Data Display
- Cards với shadow và hover effects
- Progress bars
- Status badges
- Loading spinners

### Navigation
- Responsive navigation bar
- Active state indicators
- Mobile menu support

## 🔍 API Integration

Frontend tích hợp với backend API qua các endpoint:

- `POST /api/reports` - Tạo báo cáo mới
- `GET /api/reports` - Lấy danh sách báo cáo
- `PUT /api/reports/:id` - Cập nhật báo cáo
- `DELETE /api/reports/:id` - Xóa báo cáo

## 🧪 Testing

```bash
# Chạy tests
npm test

# Chạy tests với coverage
npm test -- --coverage

# Chạy tests trong watch mode
npm test -- --watch
```

## 📦 Build & Deploy

### Production Build
```bash
npm run build
```

### Serve Build
```bash
npx serve -s build
```

### Deploy
Build folder có thể deploy lên:
- Netlify
- Vercel
- AWS S3
- GitHub Pages

## 🐛 Troubleshooting

### Common Issues

1. **Port 3000 đã được sử dụng:**
   ```bash
   # Sử dụng port khác
   PORT=3001 npm start
   ```

2. **Tailwind CSS không hoạt động:**
   - Kiểm tra `postcss.config.js`
   - Restart development server

3. **API connection errors:**
   - Kiểm tra backend server có đang chạy không
   - Kiểm tra proxy configuration trong `package.json`

## 📚 Tài liệu tham khảo

- [React Documentation](https://reactjs.org/)
- [React Router](https://reactrouter.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Create React App](https://create-react-app.dev/)

## 🤝 Đóng góp

1. Fork dự án
2. Tạo feature branch
3. Commit changes
4. Push to branch
5. Tạo Pull Request

## 📄 License

MIT License - xem file LICENSE để biết thêm chi tiết.
