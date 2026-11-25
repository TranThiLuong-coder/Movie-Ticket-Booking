require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const movieRoutes = require('./routes/movieRoutes');
const showtimeRoutes = require('./routes/showtimeRoutes');

const app = express();
app.use(express.json());

const cors = require('cors');
app.use(cors());
app.use('/api/movies', movieRoutes);
app.use('/api/showtimes', showtimeRoutes);
connectDB().then(() => {
  app.listen(process.env.PORT || 5000, () => {
    console.log(`Server đang chạy tại cổng ${process.env.PORT || 5000}`);
  });
});