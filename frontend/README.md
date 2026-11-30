# 📋 TaskManager Client (Frontend)

Ứng dụng giao diện người dùng cho Hệ Thống Quản Lý Công Việc Nhóm (Team Task Management), được xây dựng bằng React 18, TypeScript, Tailwind CSS và Vite.

---

## ✨ Tính Năng Nổi Bật

- **Quản lý dự án & công việc:** Tạo, phân công, gắn nhãn độ ưu tiên, cập nhật trạng thái (Kanban board & List view).
- **Phân quyền người dùng:** Vai trò Admin, Project Owner và Member với quyền hạn chặt chẽ.
- **Thống kê & Báo cáo trực quan:** Biểu đồ tiến độ, phân bố công việc theo trạng thái với Recharts.
- **Hệ thống thông báo thời gian thực:** Nhận thông báo khi được giao việc, thay đổi hạn chót hoặc trạng thái task.
- **Giao diện hiện đại:** Được xây dựng bằng Tailwind CSS, Radix UI (Shadcn UI), hiệu ứng mượt mà và hỗ trợ Dark/Light mode.

---

## 🛠️ Công Nghệ Sử Dụng

- **Core:** React 18, TypeScript, Vite
- **UI & Icons:** Tailwind CSS, Radix UI primitives, Lucide Icons, Recharts
- **State & HTTP:** Zustand, Axios + Interceptors (tự động gắn JWT token và xử lý lỗi xác thực)
- **Routing:** React Router v7

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy

### 1. Yêu cầu hệ thống
- **Node.js:** Phiên bản 18.x LTS trở lên
- **npm** hoặc **yarn** / **pnpm**

### 2. Cài đặt các gói phụ thuộc
```bash
npm install
```

### 3. Cấu hình môi trường (Tùy chọn)
Tạo file `.env` từ file mẫu:
```bash
cp .env.example .env
```
Nội dung mặc định:
```env
VITE_API_URL=/api
```

### 4. Chạy chế độ Development
```bash
npm run dev
```
Ứng dụng sẽ chạy tại địa chỉ: `http://localhost:5173` (Vite dev server đã được cấu hình proxy tự động chuyển tiếp request `/api` sang backend `http://localhost:8080`).

### 5. Build cho Production
```bash
npm run build
```
Kết quả đóng gói sẽ nằm trong thư mục `dist/`.
