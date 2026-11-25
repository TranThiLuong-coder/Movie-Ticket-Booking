const express = require('express');
const router = express.Router();
const { createBooking, getBookingById } = require('../controllers/bookingController');

// 1. Tạo đơn đặt vé mới (POST /api/bookings)
router.post('/', createBooking);

// 2. Lấy 1 vé để xuất mã QR (GET /api/bookings/:id)
router.get('/:id', getBookingById);

module.exports = router;