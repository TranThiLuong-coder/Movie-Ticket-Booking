const Showtime = require('../models/Showtime');
const Booking = require('../models/Booking');

// GET /api/seats/showtime/:showtimeId
// Lấy sơ đồ ghế và danh sách ghế đã bán
exports.getSeatsByShowtime = async (req, res, next) => {
  try {
    const { showtimeId } = req.params;

    // 1. Tìm suất chiếu trong Database, lấy luôn thông tin Phòng chiếu (room) và Phim (movie)
    const showtime = await Showtime.findById(showtimeId).populate('room').populate('movie');
    
    if (!showtime) {
      return res.status(404).json({ 
        success: false, 
        message: 'Không tìm thấy suất chiếu này!' 
      });
    }

    const room = showtime.room;

    // 2. Vào bảng Booking tìm xem suất chiếu này ĐÃ CÓ AI MUA VÉ CHƯA
    const confirmedBookings = await Booking.find({
      showtime: showtimeId,
      status: 'CONFIRMED'
    });

    // 3. Gom tất cả các mã ghế đã bán thành 1 mảng (Ví dụ: ['F7', 'F8', 'D4'])
    const bookedSeats = confirmedBookings.flatMap(booking => 
      booking.seats.map(seat => seat.seatCode)
    );

    // 4. Trả toàn bộ dữ liệu này về cho Frontend (React) vẽ lên màn hình
    res.status(200).json({
      success: true,
      data: {
        movieTitle: showtime.movie ? showtime.movie.title : 'Phim',
        roomName: room ? room.name : 'Phòng chiếu',
        rowsCount: room ? room.rowsCount : 8,       // Mặc định 8 hàng: A -> H
        seatsPerRow: room ? room.seatsPerRow : 12,   // Mặc định 12 ghế mỗi hàng: 1 -> 12
        vipRows: (room && room.vipRows) ? room.vipRows : ['D', 'E'], // Hàng D, E là ghế VIP
        bookedSeats: bookedSeats, // Danh sách ghế ĐÃ BÁN (để React tô màu xám khóa lại)
        prices: {
          STANDARD: 65000, // Giá ghế thường: 65.000đ
          VIP: 90000,      // Giá ghế VIP: 90.000đ
          DOUBLE: 150000   // Giá ghế đôi: 150.000đ
        }
      }
    });

  } catch (error) {
    next(error); // Chuyển lỗi sang errorMiddleware xử lý
  }
};