const mongoose = require('mongoose');

//Cấu trúc vé trong DB:
const bookingSchema = new mongoose.Schema(
  {
    // Mã vé hiển thị cho khách
    bookingCode: {
      type: String,
      required: true,
      unique: true,
    },

    // Người mua vé 
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false, // Khách chưa login vẫn test đc
    },

    // Suất chiếu 
    showtime: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Showtime',
      required: true,
    },

    // Danh sách các ghế khách đã chọn 
    seats: [
      {
        seatCode: { type: String, required: true }, 
        type: { type: String, default: 'STANDARD' }, // 'STANDARD', 'VIP', 'DOUBLE'
        price: { type: Number, required: true },   
      },
    ],

    // Tổng số tiền phải trả
    totalAmount: {
      type: Number,
      required: true,
    },

    // Hình thức trả tiền: MOMO, VNPAY, ATM
    paymentMethod: {
      type: String,
      default: 'MOMO',
    },

    // Trạng thái vé: 'CONFIRMED' (thành công) or 'CANCELLED' (đã hủy)
    status: {
      type: String,
      enum: ['CONFIRMED', 'CANCELLED'],
      default: 'CONFIRMED',
    },
  },
  {
    timestamps: true, // Tự động lưu ngày giờ tạo vé (createdAt)
  }
);

module.exports = mongoose.model('Booking', bookingSchema);