const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/authMiddleware");
const { ADMIN_ROLE } = require("../utils/userFields");
const c = require("../controllers/adminController");
const vc = require("../controllers/voucherController");

// Mọi route /api/admin/* đều yêu cầu đăng nhập + quyền admin
router.use(protect, authorize(ADMIN_ROLE));

router.get("/ping", (req, res) => res.json({ message: "Xin chào admin", user: req.user }));

// Phim
router.get("/movies", c.listMovies);
router.post("/movies", c.createMovie);
router.put("/movies/:id", c.updateMovie);
router.delete("/movies/:id", c.deleteMovie);

// Phòng chiếu
router.get("/rooms", c.listRooms);
router.post("/rooms", c.createRoom);

// Suất chiếu
router.get("/showtimes", c.listShowtimes);
router.post("/showtimes", c.createShowtime);
router.delete("/showtimes/:id", c.deleteShowtime);

// Thống kê doanh thu
router.get("/stats/revenue", c.revenueStats);

// Voucher
router.get("/vouchers", vc.listAllVouchers);
router.post("/vouchers", vc.createVoucher);
router.patch("/vouchers/:id", vc.updateVoucher);
router.delete("/vouchers/:id", vc.deleteVoucher);

module.exports = router;