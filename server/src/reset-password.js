// Đặt lại mật khẩu cho 1 tài khoản (tự mã hóa bcrypt).
// Chạy trong thư mục server:
//   node src/reset-password.js <email> <mat_khau_moi>
// Ví dụ:
//   node src/reset-password.js admin@cinema.com 123456
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

(async () => {
  const [email, newPassword] = process.argv.slice(2);
  if (!email || !newPassword) {
    console.log("Cách dùng: node src/reset-password.js <email> <mat_khau_moi>");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.log("Không tìm thấy tài khoản có email:", email);
    } else {
      user.password = await bcrypt.hash(newPassword, 10);
      await user.save();
      console.log("Đã đặt lại mật khẩu cho", email, "-> mật khẩu mới:", newPassword);
      console.log("Role hiện tại:", user.role);
    }
  } catch (err) {
    console.error("Lỗi:", err.message);
  } finally {
    await mongoose.disconnect();
  }
})();