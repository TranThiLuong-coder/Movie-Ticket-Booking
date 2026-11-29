const Voucher = require('../models/Voucher');

// GET /api/vouchers - lấy danh sách voucher còn hiệu lực để hiển thị cho khách
exports.getAvailableVouchers = async (req, res, next) => {
  try {
    const now = new Date();
    const vouchers = await Voucher.find({
      isActive: true,
      expiresAt: { $gte: now },
      $expr: { $lt: ['$usedCount', '$maxUsage'] }
    })
      .select('code discountType discountValue minOrderAmount expiresAt')
      .sort({ minOrderAmount: 1 });

    res.status(200).json({
      success: true,
      data: vouchers
    });
  } catch (error) {
    next(error);
  }
};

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

// GET /api/admin/vouchers - admin xem toàn bộ voucher
exports.listAllVouchers = async (req, res, next) => {
  try {
    const vouchers = await Voucher.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, vouchers });
  } catch (error) {
    next(error);
  }
};

// POST /api/admin/vouchers - admin tạo voucher mới
exports.createVoucher = async (req, res, next) => {
  try {
    const { code, discountType, discountValue, minOrderAmount, maxUsage, expiresAt } = req.body;
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode) return res.status(400).json({ message: 'Vui lòng nhập mã voucher' });
    if (!['FIXED', 'PERCENT'].includes(discountType)) {
      return res.status(400).json({ message: 'Loại giảm giá không hợp lệ' });
    }
    const val = Number(discountValue);
    if (!(val > 0)) return res.status(400).json({ message: 'Giá trị giảm phải lớn hơn 0' });
    if (discountType === 'PERCENT' && val > 100) {
      return res.status(400).json({ message: 'Giảm theo phần trăm tối đa 100%' });
    }
    if (!expiresAt || isNaN(new Date(expiresAt))) {
      return res.status(400).json({ message: 'Ngày hết hạn không hợp lệ' });
    }

    const exists = await Voucher.findOne({ code: cleanCode });
    if (exists) return res.status(409).json({ message: 'Mã voucher này đã tồn tại' });

    const exp = new Date(expiresAt);
    exp.setHours(23, 59, 59, 999);

    const voucher = await Voucher.create({
      code: cleanCode,
      discountType,
      discountValue: val,
      minOrderAmount: Math.max(0, Number(minOrderAmount) || 0),
      maxUsage: Math.max(1, Number(maxUsage) || 100),
      expiresAt: exp,
      isActive: true,
    });

    res.status(201).json({ success: true, voucher });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/vouchers/:id - admin bật/tắt hoặc gia hạn voucher
exports.updateVoucher = async (req, res, next) => {
  try {
    const { isActive, expiresAt } = req.body;
    const update = {};
    if (typeof isActive === 'boolean') update.isActive = isActive;
    if (expiresAt) {
      const exp = new Date(expiresAt);
      if (isNaN(exp)) return res.status(400).json({ message: 'Ngày hết hạn không hợp lệ' });
      exp.setHours(23, 59, 59, 999);
      update.expiresAt = exp;
    }

    const voucher = await Voucher.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!voucher) return res.status(404).json({ message: 'Không tìm thấy voucher' });
    res.status(200).json({ success: true, voucher });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/admin/vouchers/:id - admin xóa voucher
exports.deleteVoucher = async (req, res, next) => {
  try {
    const voucher = await Voucher.findByIdAndDelete(req.params.id);
    if (!voucher) return res.status(404).json({ message: 'Không tìm thấy voucher' });
    res.status(200).json({ success: true, message: 'Đã xóa voucher' });
  } catch (error) {
    next(error);
  }
};
