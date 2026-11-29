const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        description: { type: String, default: '' },
        genres: [{ type: String }],
        duration: { type: Number, required: true },
        releaseDate: { type: Date, required: true },
        status: {
            type: String,
            enum: ['NOW_SHOWING', 'COMING_SOON'],
            default: 'NOW_SHOWING',
        },
        poster: { type: String, default: '' },
        trailer: { type: String, default: '' },
        ageRating: { type: String, default: 'P' },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Movie', movieSchema);
