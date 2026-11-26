const mongoose = require("mongoose");

const showtimeSeatSchema = new mongoose.Schema(
  {
    seatCode: { type: String, required: true },
    seatType: {
      type: String,
      enum: ["STANDARD", "VIP", "DOUBLE"],
      required: true,
    },
    status: {
      type: String,
      enum: ["AVAILABLE", "HELD", "BOOKED"],
      default: "AVAILABLE",
    },
    heldBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
    holdExpiresAt: { type: Date, default: null },
  },
  { _id: false }
);

const showtimeSchema = new mongoose.Schema(
  {
    movieId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Movie",
      required: true,
    },
    roomId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Room",
      required: true,
    },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
    price: { type: Number },
    prices: {
      STANDARD: { type: Number },
      VIP: { type: Number },
      DOUBLE: { type: Number },
    },
    seats: [showtimeSeatSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Showtime", showtimeSchema);