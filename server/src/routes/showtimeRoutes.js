const express = require('express');
const router = express.Router();
const {
    getShowtimes,
    getShowtimeById,
} = require('../controllers/showtimeController');

router.get('/', getShowtimes);
router.get('/:id', getShowtimeById);

module.exports = router;
