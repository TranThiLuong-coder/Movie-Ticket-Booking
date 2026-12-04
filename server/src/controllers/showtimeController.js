const mongoose = require('mongoose');
const Movie = require('../models/Movie');
const Showtime = require('../models/Showtime');
const Booking = require('../models/Booking');
require('../models/Room');

const getShowtimes = async (req, res) => {
    try {
        const { date, movieId } = req.query;
        const filter = {};

        if (movieId && mongoose.Types.ObjectId.isValid(movieId)) {
            filter.movieId = movieId;
        }

        if (date) {
            const startOfDay = new Date(`${date}T00:00:00.000+07:00`);
            const endOfDay = new Date(`${date}T23:59:59.999+07:00`);
            if (!Number.isNaN(startOfDay.getTime()) && !Number.isNaN(endOfDay.getTime())) {
                filter.startTime = { $gte: startOfDay, $lte: endOfDay };
            }
        }

        const showtimes = await Showtime.find(filter)
        .populate('movieId', 'title poster genres duration ageRating')
        .populate("roomId", "name rowsCount seatsPerRow")
        .sort({ startTime: 1 });

        const showtimeIds = showtimes.map((s) => s._id);
        const confirmedBookings = await Booking.find({
            showtime: { $in: showtimeIds },
            status: 'CONFIRMED',
        }).select('showtime seats.seatCode');

        const bookedMap = new Map();
        confirmedBookings.forEach((b) => {
            const key = String(b.showtime);
            if (!bookedMap.has(key)) bookedMap.set(key, new Set());
            const set = bookedMap.get(key);
            (b.seats || []).forEach((seat) => {
                if (seat.seatCode) set.add(seat.seatCode);
            });
        });

        const result = showtimes.map((st) => {
            const obj = st.toObject();
            const bookedSet = new Set(bookedMap.get(String(st._id)) || []);
            (obj.seats || []).forEach((s) => {
                if (s.status === 'BOOKED' && s.seatCode) bookedSet.add(s.seatCode);
            });
            delete obj.seats;
            obj.bookedSeats = Array.from(bookedSet);
            return obj;
        });

        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi lấy lịch chiếu', error: error.message });
    }
    };

    const getShowtimeById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'ID suất chiếu không hợp lệ' });
        }

        const showtime = await Showtime.findById(id)
        .populate('movieId', 'title posterUrl duration')
        .populate("roomId", "name rowsCount seatsPerRow")

        if (!showtime) {
        return res.status(404).json({ message: 'Không tìm thấy suất chiếu' });
        }

        res.status(200).json(showtime);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi lấy chi tiết suất chiếu', error: error.message });
    }
};

module.exports = { getShowtimes, getShowtimeById };