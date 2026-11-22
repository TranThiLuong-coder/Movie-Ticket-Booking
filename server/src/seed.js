require("dotenv").config();
const bcrypt = require("bcryptjs");
const connectDB = require("./config/db");

const User = require("./models/User");
const Movie = require("./models/Movie");
const Room = require("./models/Room");
const Showtime = require("./models/Showtime");
const Voucher = require("./models/Voucher");
const Booking = require("./models/Booking");

const generateRoomSeats = (rowsCount = 8, seatsPerRow = 8, vipRows = ["D", "E", "F", "G"]) => {
  const seats = [];
  for (let i = 0; i < rowsCount; i++) {
    const row = String.fromCharCode(65 + i);
    const isDouble = row === "H";
    const count = isDouble ? Math.floor(seatsPerRow / 2) : seatsPerRow;
    const seatType = isDouble ? "DOUBLE" : vipRows.includes(row) ? "VIP" : "STANDARD";

    for (let num = 1; num <= count; num++) {
      seats.push({
        seatCode: `${row}${num}`,
        row,
        number: num,
        seatType,
      });
    }
  }
  return seats;
};

const addHours = (daysFromNow, hour, minute = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(hour, minute, 0, 0);
  return d;
};

const calcEndTime = (startTime, durationMinutes) => {
  return new Date(startTime.getTime() + (durationMinutes + 15) * 60 * 1000);
};

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      User.deleteMany({}),
      Movie.deleteMany({}),
      Room.deleteMany({}),
      Showtime.deleteMany({}),
      Voucher.deleteMany({}),
      Booking.deleteMany({}),
    ]);

    const hashedPassword = await bcrypt.hash("123456", 10);

    const [admin, member] = await User.insertMany([
      {
        username: "admin",
        name: "Quản trị viên",
        email: "admin@cinema.com",
        phone: "0901234567",
        password: hashedPassword,
        role: "ADMIN",
      },
      {
        username: "member01",
        name: "Nguyễn Văn A",
        email: "member@cinema.com",
        phone: "0987654321",
        password: hashedPassword,
        role: "MEMBER",
      },
    ]);

    const movies = await Movie.insertMany([
      {
        title: "The Last Orbit",
        description: "Hành trình sinh tồn ngoài không gian khi trạm quỹ đạo mất liên lạc với Trái Đất.",
        duration: 138,
        releaseDate: new Date("2026-11-01"),
        poster: "https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=500",
        trailer: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        ageRating: "T13",
        status: "NOW_SHOWING",
        genres: ["Khoa học viễn tưởng", "Phiêu lưu"],
      },
      {
        title: "Đêm Mưa Hà Nội",
        description: "Câu chuyện tình cảm nhẹ nhàng giữa hai người trẻ gặp lại nhau sau năm năm xa cách.",
        duration: 112,
        releaseDate: new Date("2026-11-10"),
        poster: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=500",
        trailer: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        ageRating: "T16",
        status: "NOW_SHOWING",
        genres: ["Tình cảm", "Tâm lý"],
      },
      {
        title: "Truy Kích Bóng Đêm",
        description: "Một đặc vụ giải nghệ buộc phải trở lại phá đường dây tội phạm công nghệ cao.",
        duration: 124,
        releaseDate: new Date("2026-11-15"),
        poster: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500",
        trailer: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        ageRating: "T18",
        status: "NOW_SHOWING",
        genres: ["Hành động", "Hình sự"],
      },
      {
        title: "Vương Quốc Mây",
        description: "Cuộc phiêu lưu kỳ ảo của cô bé lạc vào thành phố lơ lửng trên tầng mây.",
        duration: 98,
        releaseDate: new Date("2026-12-20"),
        poster: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=500",
        trailer: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        ageRating: "P",
        status: "COMING_SOON",
        genres: ["Hoạt hình", "Phiêu lưu"],
      },
    ]);

    const vipRows = ["D", "E", "F", "G"];
    const seatTemplate = generateRoomSeats(8, 8, vipRows);
    const [room1, room2] = await Room.insertMany([
      { name: "Phòng chiếu 01", rowsCount: 8, seatsPerRow: 8, vipRows, status: "ACTIVE", seats: seatTemplate },
      { name: "Phòng chiếu 02", rowsCount: 8, seatsPerRow: 8, vipRows, status: "ACTIVE", seats: seatTemplate },
    ]);

    const mapShowtimeSeats = (roomSeats) =>
      roomSeats.map((s) => ({
        seatCode: s.seatCode,
        seatType: s.seatType,
        status: "AVAILABLE",
      }));

    const st0Start = addHours(0, 19, 30);
    const st1Start = addHours(1, 20, 0);
    const st2Start = addHours(1, 18, 0);
    const st3Start = addHours(2, 21, 15);

    const showtimes = await Showtime.insertMany([
      {
        movieId: movies[0]._id,
        roomId: room1._id,
        startTime: st0Start,
        endTime: calcEndTime(st0Start, movies[0].duration),
        prices: { STANDARD: 75000, VIP: 95000, DOUBLE: 180000 },
        seats: mapShowtimeSeats(room1.seats),
      },
      {
        movieId: movies[0]._id,
        roomId: room2._id,
        startTime: st1Start,
        endTime: calcEndTime(st1Start, movies[0].duration),
        prices: { STANDARD: 75000, VIP: 95000, DOUBLE: 180000 },
        seats: mapShowtimeSeats(room2.seats),
      },
      {
        movieId: movies[1]._id,
        roomId: room1._id,
        startTime: st2Start,
        endTime: calcEndTime(st2Start, movies[1].duration),
        prices: { STANDARD: 70000, VIP: 90000, DOUBLE: 170000 },
        seats: mapShowtimeSeats(room1.seats),
      },
      {
        movieId: movies[2]._id,
        roomId: room2._id,
        startTime: st3Start,
        endTime: calcEndTime(st3Start, movies[2].duration),
        prices: { STANDARD: 80000, VIP: 100000, DOUBLE: 190000 },
        seats: mapShowtimeSeats(room2.seats),
      },
    ]);

    const [voucherFixed] = await Voucher.insertMany([
      {
        code: "GIAM20K",
        discountType: "FIXED",
        discountValue: 20000,
        minOrderAmount: 100000,
        maxUsage: 100,
        usedCount: 1,
        expiresAt: addHours(30, 23, 59),
      },
      {
        code: "SALE10",
        discountType: "PERCENT",
        discountValue: 10,
        minOrderAmount: 150000,
        maxUsage: 50,
        usedCount: 0,
        expiresAt: addHours(30, 23, 59),
      },
    ]);

    const firstShowtime = showtimes[0];
    firstShowtime.seats.forEach((seat) => {
      if (["D4", "D5"].includes(seat.seatCode)) {
        seat.status = "BOOKED";
      }
    });
    await firstShowtime.save();

    await Booking.create({
      bookingCode: "BK20260001",
      userId: member._id,
      showtimeId: firstShowtime._id,
      voucherId: voucherFixed._id,
      seats: [
        { seatCode: "D4", seatType: "VIP", price: 95000 },
        { seatCode: "D5", seatType: "VIP", price: 95000 },
      ],
      totalAmount: 190000,
      discountAmount: 20000,
      finalAmount: 170000,
      paymentMethod: "QR",
      status: "CONFIRMED",
    });

    console.log("Seed data completed!");
    console.log("Admin:  admin@cinema.com / 123456");
    console.log("Member: member@cinema.com / 123456");
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
};

seedData();