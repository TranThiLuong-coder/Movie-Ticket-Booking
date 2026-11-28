const Voucher = require('../models/Voucher');

// GET /api/vouchers/check?code=GIAM20K&orderAmount=180000
// kiểm tra mã giảm giá có hợp lệ không và tính số tiền được giảm
exports.checkVoucher = async (req, res, next) => {
  try {
    const code = (req.query.code || '').trim().toUpperCase();
    const orderAmount = Number(req.query.orderAmount) || 0;

    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập mã giảm giá!'
      });
    }

    const voucher = await Voucher.findOne({ code });
    if (!voucher || !voucher.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Mã giảm giá không tồn tại hoặc đã ngừng áp dụng!'
      });
    }

    if (new Date(voucher.expiresAt) < new Date()) {
      return res.status(400).json({
        success: false,
        message: 'Mã giảm giá đã hết hạn sử dụng!'
      });
    }

    if (voucher.usedCount >= voucher.maxUsage) {
      return res.status(400).json({
        success: false,
        message: 'Mã giảm giá đã hết lượt sử dụng!'
      });
    }

    if (orderAmount < voucher.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Đơn tối thiểu ${voucher.minOrderAmount.toLocaleString()}đ mới dùng được mã này!`
      });
    }

    // tính số tiền được giảm theo loại PERCENT hoặc FIXED
    let discountAmount = 0;
    if (voucher.discountType === 'PERCENT') {
      discountAmount = Math.round((orderAmount * voucher.discountValue) / 100);
    } else {
      discountAmount = voucher.discountValue;
    }

    // không giảm vượt quá tổng tiền đơn hàng
    discountAmount = Math.min(discountAmount, orderAmount);

    res.status(200).json({
      success: true,
      data: {
        code: voucher.code,
        discountType: voucher.discountType,
        discountValue: voucher.discountValue,
        discountAmount
      }
    });
  } catch (error) {
    next(error);
  }
};
