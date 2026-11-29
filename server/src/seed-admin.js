// Chạy 1 lần từ thư mục server:  node src/seed-admin.js
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const { NAME_FIELD, ADMIN_ROLE } = require("./utils/userFields");

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    const email = (process.env.ADMIN_EMAIL || "admin@bhc.cine").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "admin12345";

    const existing = await User.findOne({ email });
    if (existing) {
      existing.role = ADMIN_ROLE;
      await existing.save();
      console.log("Đã nâng quyền admin cho:", email);
    } else {
      await User.create({
        [NAME_FIELD]: "admin",
        email,
        password: await bcrypt.hash(password, 10),
        role: ADMIN_ROLE,
      });
      console.log("Đã tạo admin:", email, "/", password, "(role:", ADMIN_ROLE + ")");
    }
  } catch (err) {
    console.error("Lỗi seed admin:", err.message);
  } finally {
    await mongoose.disconnect();
  }
})();