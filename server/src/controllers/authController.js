const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { NAME_FIELD } = require("../utils/userFields");

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

const publicUser = (u) => ({
  id: u._id,
  username: u[NAME_FIELD],
  name: u.name,
  phone: u.phone,
  email: u.email,
  role: u.role,
});

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const username = req.body.username || req.body.name;
    const { email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: "Vui lòng nhập đủ thông tin" });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: "Mật khẩu phải có ít nhất 8 ký tự" });
    }

    const name = username.trim();
    const emailLower = email.trim().toLowerCase();

    const existed = await User.findOne({
      $or: [{ email: emailLower }, { [NAME_FIELD]: name }],
    });
    if (existed) {
      return res.status(400).json({
        message:
          existed.email === emailLower
            ? "Email đã được sử dụng"
            : "Tên đăng nhập đã tồn tại",
      });
    }

    // Không nhận role từ client: tài khoản mới luôn là user thường
    const user = await User.create({
      username: name,
      name, // model của nhóm bắt buộc cả name lẫn username
      email: emailLower,
      password: await bcrypt.hash(password, 10),
    });

    res.status(201).json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login  (đăng nhập bằng email hoặc tên đăng nhập)
exports.login = async (req, res, next) => {
  try {
    const { identifier, email, password } = req.body;
    const id = (identifier || email || "").trim();
    if (!id || !password) {
      return res.status(400).json({ message: "Vui lòng nhập tài khoản và mật khẩu" });
    }

    const user = await User.findOne({
      $or: [{ email: id.toLowerCase() }, { [NAME_FIELD]: id }],
    });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Sai tài khoản hoặc mật khẩu" });
    }

    res.json({ token: signToken(user), user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};

// GET /api/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "Không tìm thấy người dùng" });
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
};