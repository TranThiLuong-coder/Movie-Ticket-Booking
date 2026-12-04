const Booking = require('../models/Booking');
const Showtime = require('../models/Showtime');
const Voucher = require('../models/Voucher');

// POST /api/bookings - tạo đơn đặt vé mới
exports.createBooking = async (req, res, next) => {
  try {
    const { showtimeId, seats, paymentMethod, voucherCode } = req.body;
    const userId = req.user ? (req.user.id || req.user._id) : null;

    // kiểm tra dữ liệu đầu vào
    if (!showtimeId) {
      return res.status(400).json({
        success: false,
        message: 'Thiếu thông tin suất chiếu!'
      });
    }

    if (!Array.isArray(seats) || seats.length === 0 || seats.length > 8) {
      return res.status(400).json({
        success: false,
        message: 'Bạn chỉ được đặt từ 1 đến 8 ghế!'
      });
    }

    const validMethods = ['MOMO', 'VNPAY', 'ATM'];
    const method = validMethods.includes(paymentMethod) ? paymentMethod : 'MOMO';

    // kiểm tra suất chiếu có tồn tại không
    const showtime = await Showtime.findById(showtimeId);
    if (!showtime) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy suất chiếu này!'
      });
    }

    // không cho phép đặt vé cho suất đã qua giờ hoặc sát giờ chiếu (dưới 15 phút)
    if (new Date(showtime.startTime).getTime() <= Date.now() + 15 * 60 * 1000) {
      return res.status(400).json({
        success: false,
        message: 'Đã hết thời gian đặt vé online (cần đặt trước giờ chiếu ít nhất 15 phút)!'
      });
    }

    const requestedSeatCodes = seats.map((s) => s.seatCode);

    // kiểm tra xem ghế đã có người đặt trước chưa
    const conflictBookings = await Booking.find({
      showtime: showtimeId,
      status: 'CONFIRMED',
      'seats.seatCode': { $in: requestedSeatCodes }
    });

    // nếu trùng ghế -> trả về mã 409 Conflict và báo rõ ghế nào bị đặt
    if (conflictBookings.length > 0) {
      const takenSeats = [];
      conflictBookings.forEach((b) => {
        b.seats.forEach((s) => {
          if (requestedSeatCodes.includes(s.seatCode)) {
            takenSeats.push(s.seatCode);
          }
        });
      });

      const uniqueTaken = [...new Set(takenSeats)];
      return res.status(409).json({
        success: false,
        message: `Ghế [${uniqueTaken.join(', ')}] đã có người đặt!`,
        conflictSeats: uniqueTaken
      });
    }

    // tính lại tổng tiền gốc ở server
    const subtotal = seats.reduce((sum, s) => sum + (Number(s.price) || 0), 0);
    let discountAmount = 0;
    let appliedVoucherCode = null;

    // nếu có mã giảm giá thì kiểm tra lại ở server trước khi lưu
    if (voucherCode && voucherCode.trim()) {
      const cleanCode = voucherCode.trim().toUpperCase();
      const voucher = await Voucher.findOne({ code: cleanCode });

      if (
        voucher &&
        voucher.isActive &&
        new Date(voucher.expiresAt) >= new Date() &&
        voucher.usedCount < voucher.maxUsage &&
        subtotal >= voucher.minOrderAmount
      ) {
        discountAmount =
          voucher.discountType === 'PERCENT'
            ? Math.round((subtotal * voucher.discountValue) / 100)
            : voucher.discountValue;
        discountAmount = Math.min(discountAmount, subtotal);
        appliedVoucherCode = voucher.code;

        voucher.usedCount += 1;
        await voucher.save();
      }
    }

    const finalAmount = Math.max(subtotal - discountAmount, 0);

    // tạo mã vé ngẫu nhiên
    const bookingCode = 'BHC-' + Math.floor(1000 + Math.random() * 9000);

    // lưu vào database
    const newBooking = await Booking.create({
      bookingCode,
      user: userId,
      showtime: showtimeId,
      seats,
      totalAmount: finalAmount,
      voucherCode: appliedVoucherCode,
      discountAmount,
      paymentMethod: method,
      status: 'CONFIRMED'
    });

    res.status(201).json({
      success: true,
      message: 'Đặt vé thành công!',
      data: newBooking
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings/:id - lấy chi tiết 1 vé để hiển thị xác nhận + mã QR
exports.getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id).populate({
      path: 'showtime',
      populate: [
        { path: 'movieId', select: 'title poster duration' },
        { path: 'roomId', select: 'name' }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin vé này!'
      });
    }

    // chỉ chủ vé hoặc admin mới được xem chi tiết vé
    const reqUserId = req.user ? String(req.user.id || req.user._id) : null;
    if (
      booking.user &&
      reqUserId &&
      String(booking.user) !== reqUserId &&
      req.user.role !== 'ADMIN'
    ) {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền xem vé này!'
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/bookings/my - lấy danh sách vé của người dùng đang đăng nhập
exports.getMyBookings = async (req, res, next) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : null;
    const bookings = await Booking.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate({
        path: 'showtime',
        populate: [
          { path: 'movieId', select: 'title poster duration' },
          { path: 'roomId', select: 'name' }
        ]
      });

    // bổ sung movieTitle để Profile.jsx đọc được ngay
    const data = bookings.map((b) => {
      const obj = b.toObject();
      obj.movieTitle = obj.showtime?.movieId?.title || 'Vé xem phim';
      return obj;
    });

    res.status(200).json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/bookings/:id/cancel - hủy vé trước giờ chiếu ít nhất 2 tiếng
exports.cancelBooking = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user ? String(req.user.id || req.user._id) : null;

    const booking = await Booking.findById(id).populate('showtime');
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy vé này!'
      });
    }

    if (booking.user && userId && String(booking.user) !== userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Bạn không có quyền hủy vé này!'
      });
    }

    if (booking.status === 'CANCELLED') {
      return res.status(400).json({
        success: false,
        message: 'Vé này đã được hủy trước đó!'
      });
    }

    const startTime = booking.showtime?.startTime ? new Date(booking.showtime.startTime) : null;
    if (startTime) {
      const diffHours = (startTime.getTime() - Date.now()) / (1000 * 60 * 60);
      if (diffHours < 2) {
        return res.status(400).json({
          success: false,
          message: 'Chỉ được hủy vé trước giờ chiếu ít nhất 2 tiếng!'
        });
      }
    }

    booking.status = 'CANCELLED';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Hủy vé thành công!',
      data: booking
    });
  } catch (error) {
    next(error);
  }
};
