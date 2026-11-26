const mongoose = require('mongoose');

const seatTemplateSchema = new mongoose.Schema(
  {
    seatCode: { type: String, required: true },
    row: { type: String, required: true },
    number: { type: Number, required: true },
    seatType: { type: String, enum: ["STANDARD", "VIP", "DOUBLE"], default: "STANDARD" },
  },
  { _id: false }
);

const roomSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    rowsCount: { type: Number, required: true, default: 8 },
    seatsPerRow: { type: Number, required: true, default: 8 },
    vipRows: [{ type: String, trim: true }],
    status: { type: String, enum: ["ACTIVE", "MAINTENANCE"], default: "ACTIVE" },
    seats: [seatTemplateSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model("Room", roomSchema);
