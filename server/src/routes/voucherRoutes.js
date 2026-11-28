const express = require('express');
const router = express.Router();
const { checkVoucher } = require('../controllers/voucherController');
const { protect } = require('../middleware/authMiddleware');

// kiểm tra mã giảm giá (yêu cầu đăng nhập)
router.get('/check', protect, checkVoucher);

module.exports = router;
