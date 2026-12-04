const mongoose = require('mongoose');
const Movie = require('../models/Movie');
const Showtime = require('../models/Showtime');
require('../models/Room');

const syncReleasedMovies = async () => {
    const todayVN = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Ho_Chi_Minh' });
    const endOfTodayVN = new Date(`${todayVN}T23:59:59.999+07:00`);
    await Movie.updateMany(
        { status: 'COMING_SOON', releaseDate: { $lte: endOfTodayVN } },
        { $set: { status: 'NOW_SHOWING' } }
    );
};

const getMovies = async (req, res) => {
    try {
        await syncReleasedMovies();
        const { search, genre, status, page = 1, limit = 40 } = req.query;
        const filter = {};

        if (search) {
            filter.title = { $regex: search.trim(), $options: 'i' };
        }
        if (genre && genre !== 'all') {
            filter.genres = genre;
        }
        if (status && status !== 'all') {
            filter.status = status;
        }

        const pageNum = Math.max(1, Number(page));
        const limitNum = Math.max(1, Number(limit));
        const skip = (pageNum - 1) * limitNum;

        const [movies, total] = await Promise.all([
            Movie.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limitNum),
            Movie.countDocuments(filter),
        ]);

        res.status(200).json({
            movies,
            pagination: {
                total,
                page: pageNum,
                totalPages: Math.ceil(total / limitNum),
            },
        });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi lấy danh sách phim', error: error.message });
    }
    };

    const getTopMovies = async (req, res) => {
        try {
            await syncReleasedMovies();
            const movies = await Movie.find({ status: 'NOW_SHOWING' })
            .sort({ releaseDate: -1 })
            .limit(5);
            res.status(200).json(movies);
        } catch (error) {
            res.status(500).json({ message: 'Lỗi lấy top phim', error: error.message });
        }
    };

    const getMovieById = async (req, res) => {
    try {
        await syncReleasedMovies();
        const { id } = req.params;
            if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'ID phim không hợp lệ' });
        }

        const movie = await Movie.findById(id);
        if (!movie) {
            return res.status(404).json({ message: 'Không tìm thấy phim' });
        }

        const showtimes = await Showtime.find({
            movieId: id,
            startTime: { $gte: new Date() },
        })
        .populate('roomId', 'name')
        .sort({ startTime: 1 });

        res.status(200).json({ movie, showtimes });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi lây chi tiết phim', error: error.message });
    }
};

module.exports = { getMovies, getTopMovies, getMovieById };