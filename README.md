# BHC.CINE — Website Đặt Vé Xem Phim Trực Tuyến

Bài tập lớn cuối kỳ môn Lập trình Web (`RIPT1306-20261-03`) — Ứng dụng đặt vé xem phim mini xây dựng bằng MERN Stack (MongoDB, Express.js, React.js, Node.js).

- **Demo Online (Vercel)**: https://movie-ticket-booking-khaki-eight.vercel.app
- **Cấu trúc Repository**: gồm 2 thư mục chính `client/` (Front-end React) và `server/` (Back-end Express API).

---

## Thành viên nhóm

| Họ và tên | Mã SV | Vai trò |
|---|---|---|
| Trần Thị Lương | B25DCCC133 | Nhóm trưởng (Đặt vé, Sơ đồ ghế, Voucher, QR, Theme, Aggregation, Deploy) |
| Trần Thu Huyền | B25DCCC086 | Phim, Tìm kiếm/Lọc, Chi tiết phim, Lịch chiếu |
| Trịnh Phương Linh | B25DCCC128 | Xác thực JWT, Hồ sơ cá nhân, Quản trị Admin |

---

## Công nghệ sử dụng

- **Front-end (`client/`)**: React.js, Redux Toolkit, React Router, Context API (`AuthContext`, `ThemeContext`), Tailwind CSS, Axios, `qrcode.react`
- **Back-end (`server/`)**: Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`
- **Cơ sở dữ liệu**: MongoDB Atlas (6 collections: `Users`, `Movies`, `Rooms`, `Showtimes`, `Bookings`, `Vouchers`)
- **Triển khai**: Vercel (Front-end) & Render (Back-end)

---

## Hướng dẫn cài đặt và chạy dự án

### 1. Clone repository
```bash
git clone <link-repo-cua-ban>
cd <ten-thu-muc-repo>
```

### 2. Cài đặt & cấu hình Back-end (`server/`)
```bash
cd server
npm install
```
Tạo file `.env` trong thư mục `server/` (tham khảo `.env.example`) với nội dung:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/bhccine
MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/bhccine
JWT_SECRET=bhccine_secret_key_2026
JWT_EXPIRES_IN=7d
```

Chạy server Back-end:
```bash
npm run dev
# hoặc: node src/server.js
```
Server chạy tại `http://localhost:5000` (kiểm tra nhanh tại `http://localhost:5000/api/health`).

### 3. Cài đặt & chạy Front-end (`client/`)
Mở terminal mới tại thư mục gốc:
```bash
cd client
npm install
```
Tạo file `.env` trong thư mục `client/` (tùy chọn, mặc định đã trỏ về `http://localhost:5000/api`):
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Chạy ứng dụng React:
```bash
npm start
```
Giao diện mở tại `http://localhost:3000`.

---

## Cách chạy script Seed dữ liệu mẫu

Tại thư mục `server/`, chạy lệnh:
```bash
node src/seed.js
```
Script này sẽ khởi tạo sẵn dữ liệu mẫu gồm: tài khoản Admin/Member, danh sách phim, phòng chiếu, suất chiếu, mã giảm giá (`GIAM20K`, `SALE10`) và đơn đặt vé mẫu.

*(Ngoài ra có 2 script phụ hỗ trợ khi cần, không xóa dữ liệu hiện có:)*
- `node src/seed-admin.js`: Tạo hoặc nâng quyền tài khoản Admin mặc định (`admin@bhc.cine` / `admin12345`) — lưu ý file này đọc biến `MONGO_URI` trong `.env`.
- `node src/reset-password.js <email> <mat_khau_moi>`: Đặt lại mật khẩu cho một tài khoản bất kỳ trong DB — cũng đọc biến `MONGO_URI` trong `.env`.

---

## Tài khoản Demo theo từng vai trò

| Vai trò | Email / Tên đăng nhập | Mật khẩu | Quyền hạn |
|---|---|---|---|
| **Admin** (Quản trị viên) | `admin@cinema.com` *(hoặc `admin`)* | `123456` | Xem thống kê doanh thu (lọc theo tháng), quản lý phim, phòng chiếu, suất chiếu, voucher |
| **Member** (Thành viên) | `member@cinema.com` *(hoặc `member01`)* | `123456` | Chọn suất chiếu, chọn ghế, áp dụng voucher, đặt vé nhận mã QR, xem lịch sử & hủy vé trước 2 tiếng |
| **Khách vãng lai** | *Không cần đăng nhập* | — | Xem phim đang/sắp chiếu, tìm kiếm/lọc phim, xem chi tiết phim (trailer) & lịch chiếu |

**Mã giảm giá mẫu khi đặt vé**: `GIAM20K` (giảm 20.000đ cho đơn từ 100.000đ), `SALE10` (giảm 10% cho đơn từ 150.000đ).
