const mongoose = require('mongoose');

// cấu trúc vé trong db
const bookingSchema = new mongoose.Schema(
  {
    // mã vé hiển thị cho khách
    bookingCode: {
      type: String,
      required: true,
      unique: true,
    },

    // người mua vé
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: false, // khách chưa login vẫn test được
    },

    // suất chiếu
    showtime: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Showtime',
      required: true,
    },

    // danh sách ghế khách đã chọn
    seats: [
      {
        seatCode: { type: String, required: true },
        type: { type: String, default: 'STANDARD' }, // STANDARD | VIP | DOUBLE
        price: { type: Number, required: true },
      },
    ],

    // tổng tiền phải trả (đã trừ giảm giá)
    totalAmount: {
      type: Number,
      required: true,
    },

    // mã voucher khách nhập (nếu có)
    voucherCode: {
      type: String,
      default: null,
    },

    // số tiền được giảm (nếu có voucher)
    discountAmount: {
      type: Number,
      default: 0,
    },

    // hình thức thanh toán
    paymentMethod: {
      type: String,
      enum: ['MOMO', 'VNPAY', 'ATM'],
      default: 'MOMO',
    },

    // trạng thái vé
    status: {
      type: String,
      enum: ['CONFIRMED', 'CANCELLED'],
      default: 'CONFIRMED',
    },
  },
  {
    timestamps: true, // tự động lưu createdAt, updatedAt
  }
);

module.exports = mongoose.model('Booking', bookingSchema);