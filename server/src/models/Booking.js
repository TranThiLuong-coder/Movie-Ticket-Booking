const mongoose = require("mongoose");

const bookedSeatSchema = new mongoose.Schema(
  {
    seatCode: { type: String, required: true },
    seatType: { type: String, enum: ["STANDARD", "VIP", "DOUBLE"], required: true },
    price: { type: Number, required: true },
  },
  { _id: false }
);

const bookingSchema = new mongoose.Schema(
  {
    bookingCode: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    showtimeId: { type: mongoose.Schema.Types.ObjectId, ref: "Showtime", required: true },
    voucherId: { type: mongoose.Schema.Types.ObjectId, ref: "Voucher", default: null },
    seats: [bookedSeatSchema],
    totalAmount: { type: Number, required: true },
    discountAmount: { type: Number, default: 0 },
    finalAmount: { type: Number, required: true },
    paymentMethod: { type: String, enum: ["QR", "MOMO", "CASH"], default: "QR" },
    status: { type: String, enum: ["PENDING", "CONFIRMED", "CANCELLED"], default: "PENDING" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);