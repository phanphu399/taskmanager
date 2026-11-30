# Hệ Thống Quản Lý Công Việc Nhóm (Team Task Management)

![Java](https://img.shields.io/badge/Java_17+-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot_3.x-6DB33F?style=for-the-badge&logo=spring-boot&logoColor=white)
![React](https://img.shields.io/badge/React_18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL_8.0-005C84?style=for-the-badge&logo=mysql&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![JUnit 5](https://img.shields.io/badge/JUnit_5-25A162?style=for-the-badge&logo=junit5&logoColor=white)

Hệ thống Quản lý Công việc Nhóm là một ứng dụng Web toàn diện (Full-stack Web Application) được phát triển dựa trên kiến trúc **Client-Server đa tầng (Multi-layered Architecture)**. Dự án ra đời nhằm giải quyết bài toán phân công, theo dõi tiến độ, cộng tác trực tuyến và tự động hóa cảnh báo hạn chót trong các đội nhóm phát triển phần mềm.

---

## 📌 Mục Lục

1. [Kiến Trúc & Công Nghệ](#-kiến-trúc--công-nghệ)
2. [Mẫu Thiết Kế Phần Mềm (Design Patterns)](#-mẫu-thiết-kế-phần-mềm-design-patterns)
3. [Kiểm Thử Tự Động (Automated Testing)](#-kiểm-thử-tự-động-automated-testing)
4. [Cấu Trúc Thư Mục](#-cấu-trúc-thư-mục)
5. [Hướng Dẫn Cài Đặt & Khởi Chạy](#-hướng-dẫn-cài-đặt--khởi-chạy)
6. [Tài Liệu API Chính](#-tài-liệu-api-chính)
7. [Tác Giả](#-tác-giả)

---

## 🏗️ Kiến Trúc & Công Nghệ

Dự án áp dụng triệt để nguyên tắc phân tách mối quan tâm (**Separation of Concerns**) giữa Frontend và Backend, giao tiếp thông qua **RESTful API** với định dạng JSON và bảo mật bằng **JWT (JSON Web Token)**.

```mermaid
flowchart LR
    subgraph Client["Frontend (React 18 + TS + Tailwind)"]
        UI["UI Components (Radix/Shadcn)"]
        Store["Zustand Store"]
        Axios["Axios + JWT Interceptors"]
        UI --> Store
        Store --> Axios
    end

    subgraph Server["Backend (Spring Boot 3.x + Java 17)"]
        Security["Spring Security 6 (JWT Filter)"]
        Controller["REST Controllers"]
        Service["Business Services & Design Patterns"]
        Repo["Spring Data JPA / Hibernate"]
        Security --> Controller
        Controller --> Service
        Service --> Repo
    end

    subgraph Storage["Database"]
        MySQL[("MySQL 8.0 Server")]
        H2[("H2 In-Memory (Test Scope)")]
    end

    Axios -->|"HTTPS / JSON"| Security
    Repo -->|"Production"| MySQL
    Repo -.->|"Unit & Integration Tests"| H2
```

### Frontend (Client-side)
- **Core:** React 18, TypeScript, Vite.
- **UI Layer:** Tailwind CSS, Radix UI (Shadcn UI), Recharts (biểu đồ thống kê), Lucide Icons.
- **State Management & Network:** Zustand (quản lý state toàn cục), Axios + Interceptors (tự động đính kèm Bearer token và chuyển hướng khi phiên hết hạn).

### Backend (Server-side)
- **Core:** Java 17+, Spring Boot 3.x.
- **Security:** Spring Security 6, JWT (JSON Web Token), BCrypt Password Encoder.
- **Data Access:** Spring Data JPA, Hibernate ORM, HikariCP Connection Pool.
- **Task Scheduling:** `@Scheduled` và `@Async` cho tác vụ kiểm tra deadline và xử lý thông báo ngầm.

### Database & DevOps
- **Database:** MySQL 8.0 (Production / Local), H2 Database (Test Profile).
- **Containerization:** Docker, Dockerfile đa tầng (Multi-stage build), Docker Compose.
- **Reverse Proxy:** Nginx (phục vụ static client và reverse proxy API).

---

## 🧩 Mẫu Thiết Kế Phần Mềm (Design Patterns)

Điểm nhấn kỹ thuật của dự án là việc áp dụng linh hoạt các Mẫu thiết kế phần mềm kinh điển nhằm giải quyết bài toán thực tế, đảm bảo code dễ kiểm thử, bảo trì và mở rộng:

1. **Strategy Pattern (Filter Engine):**
   - Tách biệt logic lọc công việc thành các lớp chiến lược độc lập: `StatusFilterStrategy`, `PriorityFilterStrategy`, `DeadlineFilterStrategy`, `OverdueFilterStrategy`, `AssignedToFilterStrategy`.
   - Giúp tránh các khối rẽ nhánh `if/else` cồng kềnh trong Service, cho phép bổ sung tiêu chí lọc mới mà không sửa đổi mã nguồn hiện có (Open/Closed Principle).

2. **Observer Pattern (Event Notification):**
   - Tách rời luồng nghiệp vụ chính khỏi việc gửi thông báo. `NotificationService` đóng vai trò là `Subject` phát sự kiện cho các `Observer` (ví dụ `DatabaseObserver`).
   - Kết hợp `@Async` để ghi thông báo xuống DB song song trên luồng riêng, tối ưu thời gian phản hồi (response time) của API.

3. **Factory Pattern (Notification Creation):**
   - `NotificationFactory` chuẩn hóa việc tạo các đối tượng thông báo (`PROJECT`, `TASK`, `DEADLINE`, `SYSTEM`), loại bỏ hoàn toàn magic strings và trùng lặp cấu trúc dữ liệu.

4. **Template Method Pattern (Reporting Engine):**
   - `ProjectReportTemplate` định nghĩa khung xương (skeleton) thuật toán tạo báo cáo (`collectTasks` -> `processData` -> `formatOutput`).
   - Các lớp con `SummaryProjectReport` và `DetailedProjectReport` tùy biến cách tính toán chỉ số thống kê và định dạng dữ liệu đầu ra theo nhu cầu cụ thể.

---

## 🧪 Kiểm Thử Tự Động (Automated Testing)

Toàn bộ logic nghiệp vụ cốt lõi và các Design Patterns được kiểm thử tự động với bộ **31 Test Cases** sử dụng **JUnit 5 + Mockito**:

- **TaskFilterStrategyTest (9 tests):** Kiểm thử lọc task theo trạng thái, mức độ ưu tiên, hạn chót sắp đến, task quá hạn, phân công người dùng.
- **ProjectReportTemplateTest (2 tests):** Kiểm thử tính toán tỉ lệ hoàn thành, tổng hợp số liệu theo trạng thái, phát hiện task trễ hạn của Summary và Detailed Report.
- **NotificationFactoryTest (4 tests):** Kiểm thử tính toàn vẹn dữ liệu cho các loại thông báo Project, Task, Deadline, System.
- **ObserverPatternTest (2 tests):** Kiểm thử cơ chế đăng ký (attach), hủy đăng ký (detach) và phát thông báo đến Observer.
- **JwtServiceTest (4 tests):** Kiểm thử sinh JWT, trích xuất Claims, kiểm tra tính hợp lệ và cơ chế từ chối token hết hạn.
- **UserServiceTest (9 tests):** Kiểm thử đăng ký người dùng mới, kiểm tra trùng lặp username, xác thực đăng nhập, phân quyền Admin/User khi cập nhật hoặc xóa tài khoản.
- **ContextLoadTest (1 test):** Kiểm thử nạp Spring Application Context với cấu hình H2 in-memory.

Chạy toàn bộ test suites không cần cài đặt trước MySQL:
```bash
cd backend
./mvnw test        # Trên Linux / macOS
.\mvnw.cmd test    # Trên Windows
```

---

## 📁 Cấu Trúc Thư Mục

```text
taskmanager-ct240/
├── backend/                        # Spring Boot 3 Backend
│   ├── src/main/java/              # Source code chính
│   │   └── com/nhom3/task_manage/
│   │       ├── server/config/      # Security & JWT filter configuration
│   │       ├── server/controllers/ # REST API endpoints
│   │       ├── server/models/      # Entity & DTO models
│   │       ├── server/patterns/    # Strategy, Observer, Factory, Template
│   │       ├── server/repositories/# Spring Data JPA repositories
│   │       └── server/services/    # Core business services
│   ├── src/test/java/              # JUnit 5 & Mockito test suites (31 tests)
│   ├── Dockerfile                  # Multi-stage Docker build cho backend
│   └── pom.xml                     # Maven dependencies & build plugins
├── frontend/                       # React 18 + TypeScript Client
│   ├── src/
│   │   ├── app/                    # Pages, routes, layouts, modals
│   │   ├── components/             # Reusable UI & Shadcn components
│   │   ├── service/                # Axios API client & interceptors
│   │   └── types/                  # TypeScript interface definitions
│   ├── Dockerfile                  # Multi-stage Docker build cho frontend
│   └── vite.config.ts              # Vite configuration & dev proxy
├── docker-compose.yml              # One-command orchestration (MySQL + Backend + Frontend)
├── render.yaml                     # Cấu hình cloud deployment (Render.com)
└── README.md                       # Tài liệu dự án
```

---

## 🚀 Hướng Dẫn Cài Đặt & Khởi Chạy

### Cách 1: Khởi chạy nhanh bằng Docker Compose (Khuyên dùng)

Đảm bảo máy đã cài đặt **Docker** và **Docker Compose**:

```bash
# Clone repository
git clone https://github.com/phanphu399/taskmanager.git
cd taskmanager

# Khởi chạy toàn bộ hệ thống (MySQL + Backend + Frontend)
docker compose up -d --build
```

Sau khi khởi chạy:
- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:8080/api`
- **MySQL Database:** `localhost:3306`

---

### Cách 2: Khởi chạy thủ công (Local Development)

#### 1. Yêu cầu môi trường
- **Java 17** hoặc cao hơn
- **Node.js 18.x** trở lên
- **MySQL Server 8.0+**

#### 2. Cấu hình Database
Tạo cơ sở dữ liệu MySQL:
```sql
CREATE DATABASE projectManager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### 3. Chạy Backend (Spring Boot)
```bash
cd backend

# Chạy trực tiếp qua Maven Wrapper
./mvnw spring-boot:run        # Linux / macOS
.\mvnw.cmd spring-boot:run    # Windows
```
Backend sẽ khởi động tại `http://localhost:8080`.

#### 4. Chạy Frontend (React + Vite)
```bash
cd frontend

# Cài đặt thư viện
npm install

# Khởi chạy máy chủ phát triển
npm run dev
```
Frontend sẽ chạy tại `http://localhost:5173`.

---

## 📡 Tài Liệu API Chính

| Nhóm Endpoint | Method | URI | Mô tả | Quyền truy cập |
|---|---|---|---|---|
| **Auth** | POST | `/api/auth/register` | Đăng ký tài khoản người dùng mới | Public |
| **Auth** | POST | `/api/auth/login` | Đăng nhập và nhận JWT token | Public |
| **Projects** | GET | `/api/projects` | Lấy danh sách dự án của người dùng | Authenticated |
| **Projects** | POST | `/api/projects` | Tạo dự án mới | Authenticated |
| **Projects** | GET | `/api/projects/{id}/report?type=summary` | Xuất báo cáo tóm tắt (Template Method) | Authenticated |
| **Projects** | GET | `/api/projects/{id}/report?type=detailed` | Xuất báo cáo chi tiết (Template Method) | Authenticated |
| **Tasks** | GET | `/api/tasks?filter={strategy}&value={val}` | Lọc công việc theo tiêu chí (Strategy) | Authenticated |
| **Tasks** | POST | `/api/tasks` | Tạo mới và phân công công việc | Authenticated |
| **Tasks** | PUT | `/api/tasks/{id}/status` | Cập nhật trạng thái tiến độ | Authenticated |
| **Notifications** | GET | `/api/notifications` | Lấy danh sách thông báo người dùng | Authenticated |
| **Users** | GET | `/api/users/profile` | Lấy thông tin cá nhân | Authenticated |
| **Users** | DELETE | `/api/users/{id}` | Xóa tài khoản người dùng | ADMIN |

---

## 👨‍💻 Tác Giả

- **Họ và tên:** Phan Mỹ Phú
- **GitHub:** [@phanphu399](https://github.com/phanphu399)
- **Email:** [phanphu399@gmail.com](mailto:phanphu399@gmail.com)
- **Trường:** Đại học Cần Thơ (Can Tho University)
