USE movie_booking;

-- 1. Users
INSERT INTO users (username, name, email, phone, password, role) VALUES
('admin', 'Quản trị viên BHC', 'admin@bhccine.vn', '0901234567', '12345678', 'ADMIN'),
('minhanh.nguyen', 'Nguyễn Minh Anh', 'minhanh.nguyen@gmail.com', '0898466870', '12345678', 'MEMBER');

-- 2. Genres
INSERT INTO genres (name) VALUES
('Tình cảm'),
('Phiêu lưu'),
('Hành động'),
('Hoạt hình'),
('Khoa học viễn tưởng');

-- 3. Movies
INSERT INTO movies (title, description, duration, release_date, poster, trailer, age_rating, status) VALUES
('Chị Chị Em Em 3', 'Câu chuyện kịch tính về tình chị em và những bí mật giấu kín.', 120, '2026-10-16', 'https://placehold.co/400x600?text=Chi+Chi+Em+Em+3', 'https://youtube.com', 'T18', 'NOW_SHOWING'),
('The Last Orbit', 'Hành trình sinh tồn ngoài không gian của phi hành đoàn cuối cùng.', 138, '2026-11-01', 'https://placehold.co/400x600?text=The+Last+Orbit', 'https://youtube.com', 'PG-13', 'NOW_SHOWING'),
('Bên kia đường chân trời', 'Cuộc phiêu lưu vượt đại dương tìm vùng đất mới.', 128, '2026-11-05', 'https://placehold.co/400x600?text=Ben+Kia+Duong+Chan+Troi', 'https://youtube.com', 'T13', 'NOW_SHOWING'),
('Thành phố không ngủ', 'Cuộc truy đuổi nghẹt thở giữa lòng đô thị về đêm.', 115, '2026-11-10', 'https://placehold.co/400x600?text=Thanh+Pho+Khong+Ngu', 'https://youtube.com', 'T16', 'NOW_SHOWING'),
('Mùa hè năm ấy', 'Ký ức thanh xuân tươi đẹp của nhóm bạn cấp ba.', 102, '2026-12-01', 'https://placehold.co/400x600?text=Mua+He+Nam+Ay', 'https://youtube.com', 'P', 'COMING_SOON'),
('Khu rừng kỳ diệu', 'Thế giới phép thuật đầy màu sắc dành cho cả gia đình.', 95, '2026-12-15', 'https://placehold.co/400x600?text=Khu+Rung+Ky+Dieu', 'https://youtube.com', 'P', 'COMING_SOON');

-- 4. Movie Genres
INSERT INTO movie_genres (movie_id, genre_id) VALUES
(1, 1),
(2, 5), (2, 2),
(3, 2),
(4, 3),
(5, 1),
(6, 4);

-- 5. Rooms
INSERT INTO rooms (name) VALUES
('Phòng 03'),
('Phòng 04');

-- 6. Seats
INSERT INTO seats (room_id, seat_code, row_name, seat_number, seat_type) VALUES
(1, 'A1', 'A', 1, 'STANDARD'), (1, 'A2', 'A', 2, 'STANDARD'), (1, 'A3', 'A', 3, 'STANDARD'), (1, 'A4', 'A', 4, 'STANDARD'),
(1, 'D4', 'D', 4, 'VIP'),      (1, 'D7', 'D', 7, 'VIP'),      (1, 'D8', 'D', 8, 'VIP'),      (1, 'D9', 'D', 9, 'VIP'),
(1, 'E7', 'E', 7, 'VIP'),      (1, 'E8', 'E', 8, 'VIP'),      (1, 'E9', 'E', 9, 'STANDARD'), (1, 'F7', 'F', 7, 'STANDARD'),
(1, 'F8', 'F', 8, 'STANDARD'), (1, 'G1', 'G', 1, 'STANDARD'), (1, 'G2', 'G', 2, 'STANDARD'), (1, 'G3', 'G', 3, 'STANDARD'),
(1, 'H1', 'H', 1, 'DOUBLE'),   (1, 'H2', 'H', 2, 'DOUBLE'),   (1, 'H3', 'H', 3, 'DOUBLE'),   (1, 'H4', 'H', 4, 'DOUBLE');

-- 7. Showtimes
INSERT INTO showtimes (movie_id, room_id, format, start_time, end_time) VALUES
(1, 1, '2D Phụ đề',  '2026-11-22 19:30:00', '2026-11-22 21:30:00'),
(1, 1, '2D Vietsub', '2026-11-22 22:00:00', '2026-11-23 00:00:00'),
(2, 2, 'IMAX Laser', '2026-11-22 19:30:00', '2026-11-22 21:48:00');

-- 8. Showtime Prices
INSERT INTO showtime_prices (showtime_id, seat_type, price) VALUES
(1, 'STANDARD', 65000),
(1, 'VIP', 90000),
(1, 'DOUBLE', 150000);

-- 9. Showtime Seats
INSERT INTO showtime_seats (showtime_id, seat_id, status)
SELECT 1, id, 'AVAILABLE' FROM seats WHERE room_id = 1;

-- 10. Vouchers
INSERT INTO vouchers (code, discount_type, discount_value, min_order_amount, expires_at) VALUES
('BHC20K', 'FIXED', 20000, 100000, '2026-12-31 23:59:59'),
('GIAM10', 'PERCENT', 10, 150000, '2026-12-31 23:59:59');

-- 11. Bookings & Booking Details
INSERT INTO bookings (user_id, showtime_id, booking_code, total_amount, payment_method, discount_amount, status) VALUES
(2, 1, 'BHC26112208', 130000, 'MOMO', 0, 'CONFIRMED');

INSERT INTO booking_details (booking_id, seat_id, price) VALUES
(1, 12, 65000),
(1, 13, 65000);

UPDATE showtime_seats SET status = 'BOOKED', booking_detail_id = 1 WHERE showtime_id = 1 AND seat_id = 12;
UPDATE showtime_seats SET status = 'BOOKED', booking_detail_id = 2 WHERE showtime_id = 1 AND seat_id = 13;