const express = require("express");
const cors = require("cors");
require("dotenv").config();
const connectDB = require("./config/db");
const { notFound, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "OK", message: "Server is running" });
});

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/users", require("./routes/users"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/movies", require("./routes/movieRoutes"));
app.use("/api/showtimes", require("./routes/showtimeRoutes"));
app.use("/api/seats", require("./routes/seatRoutes"));
app.use("/api/bookings", require("./routes/bookingRoutes"));
app.use("/api/vouchers", require("./routes/voucherRoutes"));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on port ${PORT}`);
});