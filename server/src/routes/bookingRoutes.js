const express = require('express');
const router = express.Router();
const { createBooking, getBookingById } = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

// 1. Tạo đơn đặt vé mới (POST /api/bookings) - bắt buộc đăng nhập
router.post('/', protect, createBooking);

// 2. Lấy 1 vé để xuất mã QR (GET /api/bookings/:id) - bắt buộc đăng nhập
router.get('/:id', protect, getBookingById);

module.exports = router;
