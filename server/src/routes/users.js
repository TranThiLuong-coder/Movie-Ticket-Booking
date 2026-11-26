const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();
const User = require("../models/User");
const { protect } = require("../middleware/authMiddleware");
const { NAME_FIELD } = require("../utils/userFields");

router.use(protect);

const publicUser = (u) => ({
  id: u._id,
  username: u[NAME_FIELD],
  name: u.name,
  phone: u.phone,
  email: u.email,
  role: u.role,
  createdAt: u.createdAt,
});

// GET /api/users/me
router.get("/me", async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng" });
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/me  (sửa họ tên, số điện thoại, email)
router.put("/me", async (req, res, next) => {
  try {
    const { name, phone, email } = req.body;
    const update = {};

    if (name !== undefined) {
      if (!name.trim()) return res.status(400).json({ message: "Họ tên không được để trống" });
      update.name = name.trim();
    }
    if (phone !== undefined) update.phone = phone.trim();
    if (email) {
      const emailLower = email.trim().toLowerCase();
      const taken = await User.findOne({ email: emailLower, _id: { $ne: req.user.id } });
      if (taken) return res.status(400).json({ message: "Email đã được sử dụng" });
      update.email = emailLower;
    }

    const user = await User.findByIdAndUpdate(req.user.id, update, { new: true });
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

// PUT /api/users/me/password
router.put("/me/password", async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    if (!newPassword || newPassword.length < 8) {
      return res.status(400).json({ message: "Mật khẩu mới phải có ít nhất 8 ký tự" });
    }
    const user = await User.findById(req.user.id);
    if (!(await bcrypt.compare(oldPassword || "", user.password))) {
      return res.status(400).json({ message: "Mật khẩu cũ không đúng" });
    }
    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Đổi mật khẩu thành công" });
  } catch (err) {
    next(err);
  }
});

module.exports = router;