// POST /api/bookings - Tạo đơn đặt vé mới
exports.createBooking = async (req, res, next) => {
  try {
    const { showtimeId, seats, totalAmount, paymentMethod } = req.body;
    const userId = req.user ? req.user._id : null;

    // Giới hạn tối đa 8 ghế mỗi lần đặt
    if (!seats || seats.length === 0 || seats.length > 8) {
      return res.status(400).json({
        success: false,
        message: 'Bạn chỉ được đặt từ 1 đến 8 ghế!'
      });
    }

    const requestedSeatCodes = seats.map(s => s.seatCode);

    // Kiểm tra xem ghế đã có người đặt trước chưa
    const conflictBookings = await Booking.find({
      showtime: showtimeId,
      status: 'CONFIRMED',
      'seats.seatCode': { $in: requestedSeatCodes }
    });

    // Nếu trùng ghế -> trả về mã 409 Conflict
    if (conflictBookings.length > 0) {
      const takenSeats = [];
      conflictBookings.forEach(b => {
        b.seats.forEach(s => {
          if (requestedSeatCodes.includes(s.seatCode)) {
            takenSeats.push(s.seatCode);
          }
        });
      });

      return res.status(409).json({
        success: false,
        message: `Ghế [${[...new Set(takenSeats)].join(', ')}] đã có người đặt!`,
        conflictSeats: [...new Set(takenSeats)]
      });
    }

    // Tạo mã vé ngẫu nhiên
    const bookingCode = 'BHC-' + Math.floor(1000 + Math.random() * 9000);

    // Lưu vào database
    const newBooking = await Booking.create({
      bookingCode,
      user: userId,
      showtime: showtimeId,
      seats,
      totalAmount,
      paymentMethod: paymentMethod || 'MOMO',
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


exports.getBookingById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id).populate({
      path: 'showtime',
      populate: [
        { path: 'movie', select: 'title posterUrl duration' },
        { path: 'room', select: 'name' }
      ]
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Không tìm thấy thông tin vé này!'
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