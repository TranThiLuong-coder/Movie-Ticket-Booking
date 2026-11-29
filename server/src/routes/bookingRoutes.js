const express = require('express');
const router = express.Router();
const {
  createBooking,
  getBookingById,
  getMyBookings,
  cancelBooking,
} = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

// 1. Lấy lịch sử vé của người dùng đang đăng nhập (GET /api/bookings/my)
router.get('/my', protect, getMyBookings);

// 2. Tạo đơn đặt vé mới (POST /api/bookings) - bắt buộc đăng nhập
router.post('/', protect, createBooking);

// 3. Hủy vé trước giờ chiếu 2 tiếng (PUT /api/bookings/:id/cancel)
router.put('/:id/cancel', protect, cancelBooking);

// 4. Lấy 1 vé để xuất mã QR (GET /api/bookings/:id) - bắt buộc đăng nhập
router.get('/:id', protect, getBookingById);

module.exports = router;
