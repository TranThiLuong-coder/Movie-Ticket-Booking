const express = require('express');
const router = express.Router();
const { checkVoucher, getAvailableVouchers } = require('../controllers/voucherController');
const { protect } = require('../middleware/authMiddleware');

// lấy danh sách voucher còn hạn sử dụng
router.get('/', protect, getAvailableVouchers);

// kiểm tra mã giảm giá (yêu cầu đăng nhập)
router.get('/check', protect, checkVoucher);

module.exports = router;
