const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    duration: { type: Number, required: true },
    releaseDate: { type: Date, required: true },
    poster: { type: String, required: true },
    trailer: { type: String, default: "" },
    ageRating: { type: String, default: "P" },
    status: {
      type: String,
      enum: ["NOW_SHOWING", "COMING_SOON", "ENDED"],
      default: "NOW_SHOWING",
    },
    genres: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("Movie", movieSchema);