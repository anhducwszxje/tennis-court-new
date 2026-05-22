# Tennis Court Management System

Hệ thống quản lý và đặt sân tennis gồm 3 phần chính:

- Backend Spring Boot xử lý nghiệp vụ, xác thực, phân quyền, thanh toán, email, chatbot và API quản trị.
- Frontend React/Vite cung cấp giao diện cho khách hàng, nhân viên và quản trị viên.
- AI Recommendation Service bằng Flask gợi ý sân tennis dựa trên lịch sử đặt sân.

## Tính năng chính

- Đăng ký, đăng nhập, JWT refresh token, Google OAuth2.
- Xác thực OTP qua email khi đăng ký và quên mật khẩu.
- Phân quyền `USER`, `STAFF`, `ADMIN`.
- Khách hàng xem danh sách sân, chi tiết sân, đặt lịch, xem lịch sử đặt sân, thanh toán và đánh giá sân.
- Nhân viên/quản trị viên quản lý người dùng, sân, đơn đặt sân, khuyến mãi, đánh giá và dịch vụ bổ sung.
- Quản lý trạng thái booking: pending, confirm, cancel, complete, check-in, check-out.
- Thanh toán VNPay, xử lý callback return/IPN, thanh toán phần còn lại.
- Khuyến mãi tự động hoặc nhập mã, giới hạn theo thời gian/lượt dùng.
- Dashboard doanh thu, booking gần đây, review gần đây và sân nổi bật.
- Chatbot hỗ trợ người dùng, có tích hợp Groq AI.
- Marketing AI tạo phiên tư vấn chiến dịch và xuất PDF.
- Notification cho người dùng, kết hợp RabbitMQ cho luồng email bất đồng bộ.
- Gợi ý sân bằng service Flask và model `.pkl`.
- Lưu ảnh sân/review, hỗ trợ Cloudinary.

## Công nghệ sử dụng

### Backend

- Java 21
- Spring Boot 3.4.1
- Spring Web, Spring Data JPA, Spring Security, OAuth2 Client/Resource Server
- MySQL 8.4
- RabbitMQ
- Thymeleaf email template
- MapStruct, Lombok
- Cloudinary SDK
- Apache PDFBox
- Maven Wrapper

### Frontend

- React 18
- Vite 7
- React Router DOM
- Ant Design
- Axios
- Day.js
- Framer Motion
- Recharts

### AI Recommendation

- Python 3.11
- Flask
- Pandas, NumPy, scikit-learn, SciPy
- SQLAlchemy, PyMySQL
- Gunicorn

### Hạ tầng Docker

- MySQL
- RabbitMQ Management
- Backend Spring Boot
- AI Recommendation Service
- Frontend Nginx

## Cấu trúc thư mục

```text
.
├── src/                         # Backend Spring Boot
│   ├── main/java/.../controller # REST controllers
│   ├── main/java/.../service    # Business services
│   ├── main/java/.../entity     # JPA entities
│   ├── main/java/.../repository # Spring Data repositories
│   └── main/resources           # application config, email templates
├── frontend/                    # React/Vite frontend
│   ├── src/pages                # Các trang public, user, staff, admin
│   ├── src/components           # Layout, booking, chatbot, notification
│   └── src/services             # Axios API services
├── ai_recommendation/           # Flask recommendation service
├── init-db/                     # Schema và seed data cho MySQL Docker
├── data/                        # Model recommendation ở root
├── Dockerfile                   # Backend Dockerfile
├── docker-compose.yml           # Chạy toàn bộ hệ thống
└── pom.xml                      # Maven project
```

## Cổng mặc định

| Thành phần | URL/Cổng |
| --- | --- |
| Frontend local | `http://localhost:5173` |
| Backend API | `http://localhost:8080` |
| MySQL Docker | `127.0.0.1:3307` |
| RabbitMQ AMQP | `127.0.0.1:5672` |
| RabbitMQ UI | `http://localhost:15672` |
| AI Recommendation local | `http://localhost:5000` |

## Chạy nhanh bằng Docker Compose

Yêu cầu:

- Docker và Docker Compose
- File `.env` ở thư mục gốc

Tạo file môi trường từ mẫu:

```powershell
Copy-Item .env.example .env
```

Cập nhật các giá trị quan trọng trong `.env`:

- `MYSQL_ROOT_PASSWORD`, `MYSQL_USER`, `MYSQL_PASSWORD`
- `RABBITMQ_DEFAULT_USER`, `RABBITMQ_DEFAULT_PASS`
- `JWT_SIGNKEY`
- `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_EMAIL`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` nếu dùng Google OAuth
- `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`
- `GROQ_API_KEY` nếu bật Groq AI
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` nếu upload ảnh lên Cloudinary

Khởi động toàn bộ hệ thống:

```powershell
docker compose up --build
```

Sau khi chạy:

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8080`
- RabbitMQ UI: `http://localhost:15672`

Seed database trong `init-db` tự tạo dữ liệu mẫu khi MySQL volume được khởi tạo lần đầu, gồm 19 sân tennis, khuyến mãi và ảnh sân.

## Chạy thủ công khi phát triển

### 1. Chuẩn bị MySQL và RabbitMQ

Cách đơn giản là chạy bằng Docker Compose rồi phát triển từng phần riêng. Nếu chỉ cần database và queue, có thể dùng service trong `docker-compose.yml`:

```powershell
docker compose up mysql rabbitmq
```

Mặc định backend profile `local` đọc:

- MySQL: `jdbc:mysql://127.0.0.1:3307/tennis_court`
- RabbitMQ: `localhost:5672`
- Frontend allowed origin: `http://localhost:5173`

### 2. Chạy backend

```powershell
.\mvnw.cmd spring-boot:run
```

Backend chạy tại:

```text
http://localhost:8080
```

Profile mặc định là `local`. Có thể đổi bằng biến:

```powershell
$env:SPRING_PROFILES_ACTIVE="prod"
```

### 3. Chạy AI Recommendation Service

```powershell
cd ai_recommendation
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
python app.py
```

Service chạy tại:

```text
http://localhost:5000
```

Endpoint recommendation:

```http
GET /api/recommendations/courts?userId=<id>
```

### 4. Chạy frontend

```powershell
cd frontend
npm install
npm run dev
```

Frontend chạy tại:

```text
http://localhost:5173
```

Trong môi trường dev, Vite proxy các đường dẫn `/api`, `/oauth2`, `/login/oauth2` sang backend `http://localhost:8080`.

Nếu cần gọi backend khác địa chỉ mặc định, tạo file `frontend/.env`:

```env
VITE_API_URL=http://localhost:8080/api
VITE_BACKEND_URL=http://localhost:8080
```

## Tài khoản mặc định

Khi backend khởi động, hệ thống tự đảm bảo có các role `USER`, `STAFF`, `ADMIN` và tạo tài khoản admin nếu chưa tồn tại:

```text
Username: admin
Password: admin123456789
Email: admin@gmail.com
Role: ADMIN
```

Nên đổi mật khẩu admin ngay sau khi triển khai thật.

## API chính

Các API đều dùng prefix `/api` trừ route OAuth2 của Spring Security.

| Nhóm | Endpoint chính |
| --- | --- |
| Auth | `/api/auth/register/request-otp`, `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh`, `/api/auth/forgot-password`, `/api/auth/reset-password` |
| Users | `/api/users`, `/api/users/myInfo` |
| Roles/Permissions | `/api/roles`, `/api/permissions` |
| Courts | `/api/courts`, `/api/courts/{courtId}`, `/api/courts/admin`, `/api/courts/admin/stats`, `/api/courts/recommendations` |
| Bookings | `/api/bookings`, `/api/bookings/user`, `/api/bookings/available`, `/api/bookings/{bookingId}/confirm`, `/api/bookings/{bookingId}/checkin`, `/api/bookings/{bookingId}/checkout`, `/api/bookings/{bookingId}/service-usages` |
| Payments | `/api/payment/vnpay/create`, `/api/payment/vnpay/return`, `/api/payment/vnpay/ipn`, `/api/payment/pending-for-user` |
| Promotions | `/api/promotions`, `/api/promotions/active`, `/api/promotions/apply` |
| Reviews | `/api/reviews`, `/api/reviews/court/{courtId}`, `/api/reviews/court/{courtId}/average-rating`, `/api/reviews/court/{courtId}/review-count` |
| Dashboard | `/api/dashboard/stats`, `/api/dashboard/recent-bookings`, `/api/dashboard/recent-reviews`, `/api/dashboard/revenue-chart`, `/api/dashboard/top-court` |
| Notifications | `/api/notifications/me`, `/api/notifications/{id}/read`, `/api/notifications/me/read-all`, `/api/notifications/me/unread-count` |
| Chatbot | `/api/chatbot/chat`, `/api/chatbot/history` |
| Marketing AI | `/api/marketing-ai/sessions`, `/api/marketing-ai/sessions/{sessionId}/chat`, `/api/marketing-ai/sessions/{sessionId}/finalize`, `/api/marketing-ai/sessions/{sessionId}/export-pdf` |
| Extra services | `/api/extra-services`, `/api/extra-services/active` |
| Images | `/api/images/{imageId}`, `/api/images/migrate-to-cloudinary` |

## Luồng người dùng chính

### Khách hàng

1. Đăng ký tài khoản và xác thực OTP qua email.
2. Đăng nhập bằng tài khoản thường hoặc Google OAuth.
3. Xem danh sách sân, lọc/chọn sân và xem chi tiết.
4. Chọn khung giờ còn trống, áp dụng khuyến mãi/dịch vụ bổ sung nếu có.
5. Thanh toán qua VNPay hoặc xử lý các khoản thanh toán còn pending.
6. Xem lịch sử đặt sân và đánh giá sau khi sử dụng.

### Nhân viên

1. Quản lý người dùng ở phạm vi backoffice.
2. Quản lý danh sách sân, thêm/sửa/xóa mềm sân.
3. Quản lý booking, check-in, check-out, trạng thái đặt sân.
4. Quản lý đánh giá, khuyến mãi, dịch vụ bổ sung.
5. Sử dụng Marketing AI để tạo chiến dịch.

### Quản trị viên

1. Có toàn quyền quản lý người dùng, sân, booking, review, promotion và extra services.
2. Theo dõi dashboard thống kê.
3. Quản lý chiến dịch marketing AI và xuất PDF.

## Biến môi trường quan trọng

Backend đọc cấu hình từ `.env` thông qua `spring-dotenv` và các file:

- `src/main/resources/application.yaml`
- `src/main/resources/application-local.yaml`
- `src/main/resources/application-prod.yaml`

Một số nhóm cấu hình chính:

| Nhóm | Biến |
| --- | --- |
| Profile/app | `SPRING_PROFILES_ACTIVE`, `APP_FRONTEND_BASE_URL`, `APP_CORS_ALLOWED_ORIGINS` |
| Database | `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `MYSQL_DATABASE`, `MYSQL_USER`, `MYSQL_PASSWORD` |
| RabbitMQ | `RABBITMQ_HOST`, `RABBITMQ_PORT`, `RABBITMQ_USERNAME`, `RABBITMQ_PASSWORD` |
| JWT | `JWT_SIGNKEY`, `JWT_ACCESS_TOKEN_DURATION`, `JWT_REFRESH_TOKEN_DURATION` |
| Email/OTP | `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_ENABLED`, `REGISTER_OTP_*`, `FORGOT_PASSWORD_OTP_*` |
| Google OAuth | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI` |
| VNPay | `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `VNPAY_URL`, `VNPAY_RETURN_URL`, `VNPAY_IPN_URL` |
| Groq | `GROQ_ENABLED`, `GROQ_API_KEY`, `GROQ_MODEL`, `GROQ_MAX_TOKENS` |
| Recommendation | `ML_SERVICE_URL` |
| Cloudinary | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_FOLDER_PREFIX` |

Không commit file `.env` chứa secret thật.

## Kiểm thử và build

Chạy test backend:

```powershell
.\mvnw.cmd test
```

Build backend:

```powershell
.\mvnw.cmd clean package
```

Build frontend:

```powershell
cd frontend
npm run build
```

Lint frontend:

```powershell
cd frontend
npm run lint
```

Build toàn bộ bằng Docker:

```powershell
docker compose build
```

## Ghi chú dữ liệu và model AI

- `init-db/1-schema.sql` tạo schema ban đầu khi MySQL container khởi tạo volume mới.
- `init-db/2-data.sql` seed sân tennis, khuyến mãi và ảnh sân.
- `ai_recommendation/data/model.pkl` là model được Flask service load khi khởi động.
- Nếu database đã có volume cũ, file seed trong `init-db` sẽ không chạy lại tự động. Cần xóa volume MySQL hoặc migrate thủ công nếu muốn seed lại từ đầu.

## Lưu ý triển khai

- `docker-compose.yml` đang map service ra `127.0.0.1`, phù hợp chạy sau reverse proxy hoặc chạy local.
- Profile Docker mặc định là `prod`.
- Frontend Docker build ra static files và phục vụ bằng Nginx.
- Backend Docker build bằng Maven, sau đó chạy trên Eclipse Temurin 21 JRE Alpine.
- Trong production cần thay toàn bộ secret mặc định, đặc biệt `JWT_SIGNKEY`, mật khẩu database/RabbitMQ, VNPay, Google OAuth, email và Groq.
