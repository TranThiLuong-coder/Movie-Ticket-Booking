const express = require('express');
const router = express.Router();
const {
    getMovies,
    getTopMovies,
    getMovieById,
} = require('../controllers/movieController');

router.get('/', getMovies);
router.get('/top', getTopMovies);
router.get('/:id', getMovieById);

module.exports = router;
