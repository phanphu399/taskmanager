# Hệ Thống Quản Lý Công Việc Nhóm (Team Task Management)

![Java](https://img.shields.io/badge/Java_17+-ED8B00?style=for-the-badge&logo=java&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot_3.x-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white)
![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL_8.0-005C84?style=for-the-badge&logo=mysql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

Hệ thống Quản lý Công việc Nhóm là một ứng dụng Web toàn diện (Full-stack Web Application) được phát triển dựa trên kiến trúc **Client-Server đa tầng (Multi-layered Architecture)**. Dự án ra đời nhằm giải quyết bài toán phân công, theo dõi tiến độ và cộng tác trực tuyến.

---

##  Mục lục

1. [Kiến trúc & Công nghệ](#-kiến-trúc--công-nghệ)
2. [Design Patterns Nổi Bật](#-design-patterns-nổi-bật)
---

##  Kiến trúc & Công nghệ

Dự án áp dụng triệt để sự phân tách mối quan tâm (Separation of Concerns) giữa Frontend và Backend, giao tiếp thông qua **RESTful API** với định dạng JSON và bảo mật bằng **JWT (JSON Web Token)**.

### Frontend (Client-side)

- **Core:** React 18, TypeScript, Vite.
- **UI Layer:** Tailwind CSS, Radix UI (Shadcn), Recharts (Vẽ biểu đồ), Lucide Icons.
- **State Management & Network:** Zustand (Global Store), Axios + Interceptors (Auto JWT attach & Error Handling).

### Backend (Server-side)

- **Core:** Java 17, Spring Boot 3.x.
- **Security:** Spring Security 6, JWT (JSON Web Token), BCrypt Password Encoder.
- **Data Access:** Spring Data JPA, Hibernate ORM.

### Database & Testing

- **Storage:** MySQL Server (Port 3307).
- **Testing:** JUnit 5 + Mockito (25+ Test Cases kiểm thử logic cốt lõi).

---

##  Design Patterns Nổi Bật

Điểm nhấn kỹ thuật của dự án là việc áp dụng linh hoạt các Mẫu thiết kế phần mềm để giải quyết các bài toán phức tạp, đảm bảo tính dễ bảo trì và dễ mở rộng (Design for Change):

- **Strategy Pattern (Filter Engine):** Tách biệt logic lọc công việc thành 5 lớp chiến lược độc lập (Status, Priority, Deadline, Overdue, AssignedTo). Tránh rẽ nhánh `if/else` phức tạp trong Service.
- **Observer & Factory Pattern (Notification):** Tách rời logic nghiệp vụ chính và logic gửi thông báo. Sử dụng xử lý bất đồng bộ (`@Async`) để ghi thông báo xuống DB song song mà không làm chậm thời gian phản hồi của API chính.
- **Template Method (Reporting):** Chuẩn hóa quy trình tạo báo cáo tiến độ qua một bộ khung (skeleton) duy nhất, cho phép các lớp con tùy biến cách định dạng dữ liệu đầu ra (Summary / Detailed Report).

---

### Yêu cầu môi trường

Đảm bảo máy tính của bạn đã cài đặt các phần mềm sau:

- **Java 17** hoặc cao hơn.
- **Node.js** (Phiên bản 18.x LTS trở lên).
- **MySQL Server** (Khuyến nghị bản 8.0+).
- **MySQL Workbench**.
- **Docker**.
- **VSCode**.
- **IntelliJ**.


---

## ?? Author
- **Phan M? Ph�**
- **GitHub:** [@phanphu399](https://github.com/phanphu399)
- **Email:** phanphu399@gmail.com
- **University:** �?i h?c C?n Tho (Can Tho University)
