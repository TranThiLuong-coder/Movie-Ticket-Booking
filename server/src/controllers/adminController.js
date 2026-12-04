const mongoose = require("mongoose");
const { pick } = require("../utils/schemaPick");

// Nạp model theo tên; nếu file không tồn tại thì thử lấy model đã đăng ký
const load = (name) => {
  try {
    return require(`../models/${name}`);
  } catch {
    return mongoose.models[name];
  }
};
const need = (Model, name) => {
  if (!Model) throw new Error(`Không tìm thấy model ${name} trong server/src/models`);
  return Model;
};
const Movie = () => need(load("Movie"), "Movie");
const Room = () => need(load("Room"), "Room");
const Showtime = () => need(load("Showtime"), "Showtime");
const Booking = () => need(load("Booking"), "Booking");

const STATUSES = ["NOW_SHOWING", "COMING_SOON"];

// Điền giá trị mặc định cho các field bắt buộc mà form admin không có
const fillDefaults = (Model, data, defaults) => {
  Object.entries(defaults).forEach(([k, v]) => {
    if (Model.schema.path(k) && data[k] === undefined) data[k] = v;
  });
  return data;
};

/* ===================== PHIM ===================== */
const toMovie = (m) => ({
  id: m._id,
  title: m.title,
  genre: (m.genres && m.genres.join(", ")) || m.genre || "",
  genres: m.genres || [],
  duration: m.duration,
  status: m.status,
  releaseDate: m.releaseDate,
});

exports.listMovies = async (req, res, next) => {
  try {
    const movies = await Movie().find().sort({ createdAt: -1 });
    res.json({ movies: movies.map(toMovie) });
  } catch (err) {
    next(err);
  }
};

exports.createMovie = async (req, res, next) => {
  try {
    const { title, genre, genres, duration, status, releaseDate, description, poster, trailer, ageRating } = req.body;
    const genreList = Array.isArray(genres) && genres.length > 0
      ? genres.filter(Boolean)
      : genre
      ? [genre]
      : [];

    if (!title?.trim()) return res.status(400).json({ message: "Vui lòng nhập tên phim" });
    if (genreList.length === 0) return res.status(400).json({ message: "Vui lòng chọn ít nhất 1 thể loại" });
    if (!(Number(duration) > 0))
      return res.status(400).json({ message: "Thời lượng phải lớn hơn 0 phút" });
    if (!STATUSES.includes(status))
      return res.status(400).json({ message: "Vui lòng chọn trạng thái" });
    if (!releaseDate || isNaN(new Date(releaseDate)))
      return res.status(400).json({ message: "Ngày khởi chiếu không hợp lệ" });

    const data = fillDefaults(
      Movie(),
      {
        title: title.trim(),
        genres: genreList,
        duration: Number(duration),
        status,
        releaseDate: new Date(releaseDate),
        ...(description?.trim() ? { description: description.trim() } : {}),
        ...(poster?.trim() ? { poster: poster.trim() } : {}),
        ...(trailer?.trim() ? { trailer: trailer.trim() } : {}),
        ...(ageRating?.trim() ? { ageRating: ageRating.trim() } : {}),
      },
      {
        description: "Đang cập nhật nội dung",
        poster: "https://placehold.co/300x450?text=Poster",
        trailer: "https://www.youtube.com",
        ageRating: "P",
      }
    );
    const movie = await Movie().create(data);
    res.status(201).json({ movie: toMovie(movie) });
  } catch (err) {
    next(err);
  }
};

exports.updateMovie = async (req, res, next) => {
  try {
    const { title, genre, duration, status, releaseDate } = req.body;
    const update = {};
    if (title) update.title = title.trim();
    if (genre) update.genres = [genre];
    if (duration) update.duration = Number(duration);
    if (STATUSES.includes(status)) update.status = status;
    if (releaseDate) update.releaseDate = new Date(releaseDate);

    const movie = await Movie().findByIdAndUpdate(req.params.id, update, { new: true });
    if (!movie) return res.status(404).json({ message: "Không tìm thấy phim" });
    res.json({ movie: toMovie(movie) });
  } catch (err) {
    next(err);
  }
};

exports.deleteMovie = async (req, res, next) => {
  try {
    const f = stFields();
    const used = await Showtime().exists({ [f.movie]: req.params.id });
    if (used) {
      return res
        .status(400)
        .json({ message: "Phim đang có suất chiếu, hãy xóa suất chiếu trước" });
    }
    const movie = await Movie().findByIdAndDelete(req.params.id);
    if (!movie) return res.status(404).json({ message: "Không tìm thấy phim" });
    res.json({ message: "Đã xóa phim" });
  } catch (err) {
    next(err);
  }
};

/* ===================== PHÒNG CHIẾU ===================== */
exports.listRooms = async (req, res, next) => {
  try {
    const R = Room();
    const colField = pick(R, ["seatsPerRow", "seatsPerRows", "columnsCount", "colsCount"]);
    const rooms = await R.find().sort({ name: 1 });
    res.json({
      rooms: rooms.map((r) => {
        const rows = r.rowsCount || 0;
        const cols = colField ? r[colField] : 0;
        return {
          id: r._id,
          name: r.name,
          rows,
          cols,
          vipRows: r.vipRows || [],
          totalSeats: (r.seats && r.seats.length) || rows * cols,
        };
      }),
    });
  } catch (err) {
    next(err);
  }
};

exports.createRoom = async (req, res, next) => {
  try {
    const { name, rowsCount, seatsPerRow, vipRows } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: "Vui lòng nhập tên phòng" });

    const rows = Number(rowsCount);
    const cols = Number(seatsPerRow);
    if (!(rows >= 1 && rows <= 12)) {
      return res.status(400).json({ message: "Số hàng ghế phải từ 1 đến 12" });
    }
    if (!(cols >= 4 && cols <= 14)) {
      return res.status(400).json({ message: "Số ghế mỗi hàng phải từ 4 đến 14" });
    }

    const exists = await Room().findOne({ name: name.trim() });
    if (exists) {
      return res.status(409).json({ message: "Tên phòng chiếu đã tồn tại" });
    }

    const parsedVipRows = Array.isArray(vipRows)
      ? vipRows.map((v) => String(v).trim().toUpperCase()).filter(Boolean)
      : String(vipRows || "")
          .split(",")
          .map((v) => v.trim().toUpperCase())
          .filter(Boolean);

    // sinh danh sách ghế mẫu theo số hàng, số ghế mỗi hàng và hàng VIP
    const seats = [];
    const halfCol = Math.ceil(cols / 2);
    for (let i = 0; i < rows; i++) {
      const row = String.fromCharCode(65 + i);
      const isDouble = row === "H";
      const count = isDouble
        ? Math.floor(halfCol / 2) + Math.floor((cols - halfCol) / 2)
        : cols;
      const seatType = isDouble ? "DOUBLE" : parsedVipRows.includes(row) ? "VIP" : "STANDARD";

      for (let num = 1; num <= count; num++) {
        seats.push({
          seatCode: `${row}${num}`,
          row,
          number: num,
          seatType,
        });
      }
    }

    const room = await Room().create({
      name: name.trim(),
      rowsCount: rows,
      seatsPerRow: cols,
      vipRows: parsedVipRows,
      seats,
    });

    res.status(201).json({
      room: {
        id: room._id,
        name: room.name,
        rows: room.rowsCount,
        cols: room.seatsPerRow,
        vipRows: room.vipRows,
        totalSeats: room.seats.length,
      },
    });
  } catch (err) {
    next(err);
  }
};

/* ===================== SUẤT CHIẾU ===================== */
function stFields() {
  const S = Showtime();
  const f = {
    movie: pick(S, ["movie", "movieId"]),
    room: pick(S, ["room", "roomId"]),
    start: pick(S, ["startTime", "startAt", "start", "showTime", "time", "date"]),
    end: pick(S, ["endTime", "endAt", "end"]),
    price: pick(S, ["price", "basePrice", "ticketPrice", "standardPrice"]),
  };
  if (!f.movie || !f.room || !f.start) {
    throw new Error(
      "Model Showtime không có field phim/phòng/giờ chiếu như dự đoán, hãy gửi ảnh file Showtime.js để chỉnh lại"
    );
  }
  return f;
}

const BUFFER_MIN = 15; // nghỉ giữa 2 suất

exports.listShowtimes = async (req, res, next) => {
  try {
    const f = stFields();
    const list = await Showtime()
      .find()
      .populate(f.movie, "title duration")
      .populate(f.room, "name")
      .sort({ [f.start]: 1 });
    res.json({
      showtimes: list.map((s) => ({
        id: s._id,
        movieTitle: s[f.movie]?.title || "(phim đã xóa)",
        roomName: s[f.room]?.name || "(phòng đã xóa)",
        start: s[f.start],
      })),
    });
  } catch (err) {
    next(err);
  }
};

exports.createShowtime = async (req, res, next) => {
  try {
    const f = stFields();
    const { movieId, roomId, date, time, price } = req.body;
    if (!movieId) return res.status(400).json({ message: "Vui lòng chọn phim" });
    if (!roomId) return res.status(400).json({ message: "Vui lòng chọn phòng chiếu" });
    if (!date || !time) return res.status(400).json({ message: "Vui lòng nhập ngày và giờ chiếu" });

    const movie = await Movie().findById(movieId);
    const room = await Room().findById(roomId);
    if (!movie) return res.status(404).json({ message: "Không tìm thấy phim" });
    if (!room) return res.status(404).json({ message: "Không tìm thấy phòng chiếu" });

    const start = new Date(`${date}T${time}:00+07:00`);
    if (isNaN(start)) return res.status(400).json({ message: "Ngày giờ không hợp lệ" });
    const end = new Date(start.getTime() + ((movie.duration || 0) + BUFFER_MIN) * 60000);

    // Kiểm tra trùng giờ trong cùng một phòng
    const sameRoom = await Showtime().find({ [f.room]: roomId }).populate(f.movie, "duration");
    const conflict = sameRoom.some((s) => {
      const s0 = new Date(s[f.start]);
      const e0 =
        f.end && s[f.end]
          ? new Date(s[f.end])
          : new Date(s0.getTime() + ((s[f.movie]?.duration || 120) + BUFFER_MIN) * 60000);
      return start < e0 && end > s0;
    });
    if (conflict) {
      return res.status(400).json({ message: "Phòng này đã có suất chiếu trùng giờ" });
    }

    const doc = { [f.movie]: movieId, [f.room]: roomId, [f.start]: start };
    if (f.end) doc[f.end] = end;
    if (f.price) doc[f.price] = Number(price) || 90000;
    if (Showtime().schema.path("seats") && room.seats?.length) {
      doc.seats = room.seats.map((s) => ({
        seatCode: s.seatCode,
        seatType: s.seatType,
        status: "AVAILABLE",
      }));
    }

    const created = await Showtime().create(doc);
    res.status(201).json({ id: created._id });
  } catch (err) {
    next(err);
  }
};

exports.deleteShowtime = async (req, res, next) => {
  try {
    const bShowtime = pick(Booking(), ["showtime", "showtimeId"]);
    if (bShowtime) {
      const booked = await Booking().exists({ [bShowtime]: req.params.id });
      if (booked) {
        return res.status(400).json({ message: "Suất chiếu đã có vé được đặt, không thể xóa" });
      }
    }
    const st = await Showtime().findByIdAndDelete(req.params.id);
    if (!st) return res.status(404).json({ message: "Không tìm thấy suất chiếu" });
    res.json({ message: "Đã xóa suất chiếu" });
  } catch (err) {
    next(err);
  }
};

/* ===================== THỐNG KÊ DOANH THU (AGGREGATION PIPELINE) ===================== */
exports.revenueStats = async (req, res, next) => {
  try {
    const B = Booking();
    const bf = {
      showtime: pick(B, ["showtime", "showtimeId"]),
      price: pick(B, ["totalPrice", "totalAmount", "total", "amount", "finalPrice", "price"]),
      seats: pick(B, ["seats", "seatCodes", "selectedSeats"]),
      status: pick(B, ["status", "paymentStatus"]),
    };
    if (!bf.showtime || !bf.price) {
      throw new Error(
        "Model Booking không có field suất chiếu/tổng tiền như dự đoán, hãy gửi ảnh file Booking.js để chỉnh lại"
      );
    }
    const f = stFields();
    const showtimeCol = Showtime().collection.name;
    const movieCol = Movie().collection.name;

    const matchStage = bf.status ? { [bf.status]: { $ne: "CANCELLED" } } : {};
    const ticketExpr = bf.seats
      ? { $cond: [{ $isArray: `$${bf.seats}` }, { $size: `$${bf.seats}` }, 1] }
      : 1;

    const { month } = req.query; // định dạng YYYY-MM (nếu có)
    const monthFilterStages = [];
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const [y, m] = month.split("-").map(Number);
      const startOfMonth = new Date(`${month}-01T00:00:00.000+07:00`);
      const nextMonthYear = m === 12 ? y + 1 : y;
      const nextMonth = String(m === 12 ? 1 : m + 1).padStart(2, "0");
      const endOfMonth = new Date(`${nextMonthYear}-${nextMonth}-01T00:00:00.000+07:00`);
      monthFilterStages.push({
        $match: {
          [`st.${f.start}`]: { $gte: startOfMonth, $lt: endOfMonth },
        },
      });
    }

    const basePipeline = [
      { $match: matchStage },
      {
        $lookup: {
          from: showtimeCol,
          localField: bf.showtime,
          foreignField: "_id",
          as: "st",
        },
      },
      { $unwind: "$st" },
    ];

    const [byMovie, byDay, monthDocs] = await Promise.all([
      B.aggregate([
        ...basePipeline,
        ...monthFilterStages,
        {
          $lookup: {
            from: movieCol,
            localField: `st.${f.movie}`,
            foreignField: "_id",
            as: "mv",
          },
        },
        { $unwind: { path: "$mv", preserveNullAndEmptyArrays: true } },
        {
          $group: {
            _id: { $ifNull: ["$mv.title", "Khác"] },
            revenue: { $sum: { $ifNull: [`$${bf.price}`, 0] } },
            tickets: { $sum: ticketExpr },
          },
        },
        { $project: { _id: 0, title: "$_id", revenue: 1, tickets: 1 } },
        { $sort: { revenue: -1 } },
      ]),
      B.aggregate([
        ...basePipeline,
        ...monthFilterStages,
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: `$st.${f.start}`,
                timezone: "Asia/Ho_Chi_Minh",
              },
            },
            revenue: { $sum: { $ifNull: [`$${bf.price}`, 0] } },
            tickets: { $sum: ticketExpr },
          },
        },
        { $project: { _id: 0, date: "$_id", revenue: 1, tickets: 1 } },
        { $sort: { date: -1 } },
      ]),
      B.aggregate([
        ...basePipeline,
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m",
                date: `$st.${f.start}`,
                timezone: "Asia/Ho_Chi_Minh",
              },
            },
          },
        },
        { $sort: { _id: -1 } },
      ]),
    ]);

    const availableMonths = monthDocs.map((d) => d._id).filter(Boolean);
    res.json({ byMovie, byDay, availableMonths });
  } catch (err) {
    next(err);
  }
};