import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { clearSeats } from '../../store/slices/seatSlice';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import SeatMap from '../../components/booking/SeatMap';
import { useCountdown } from '../../hooks/useCountdown';
import axiosClient from '../../services/axiosClient';

const SeatSelection = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showtimeId } = useParams();
  const { user, loading: authLoading } = useAuth() || {};
  const { isDark } = useTheme() || { isDark: true };
  const alertedRef = useRef(false);

  const [info, setInfo] = useState(null); // thông tin suất chiếu
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // bắt buộc đăng nhập mới được chọn ghế đặt vé
  useEffect(() => {
    if (!authLoading && !user && !alertedRef.current) {
      alertedRef.current = true;
      sessionStorage.setItem('bhc_redirect', `/booking/${showtimeId}`);
      alert('Vui lòng đăng nhập để đặt vé!');
      navigate('/login', { replace: true });
    }
  }, [authLoading, user, navigate, showtimeId]);

  const selectedSeats = useSelector((s) => s.seat?.selectedSeats || []);
  const { formattedTime, timeLeft } = useCountdown(300);

  // tính tổng tiền bằng useMemo
  const totalPrice = useMemo(
    () => selectedSeats.reduce((sum, s) => sum + (s.price || 0), 0),
    [selectedSeats]
  );

  // sinh mảng ghế từ dữ liệu API trả về
  const generateSeats = (rowsCount, seatsPerRow, vipRows, bookedSeats, prices) => {
    const result = [];
    for (let i = 0; i < rowsCount; i++) {
      const row = String.fromCharCode(65 + i);
      const isDouble = row === 'H';
      const halfCol = Math.ceil(seatsPerRow / 2);
      const count = isDouble
        ? Math.floor(halfCol / 2) + Math.floor((seatsPerRow - halfCol) / 2)
        : seatsPerRow;
      const type = isDouble ? 'DOUBLE' : vipRows.includes(row) ? 'VIP' : 'STANDARD';
      for (let n = 1; n <= count; n++) {
        const code = `${row}${n}`;
        result.push({
          _id: code,
          code,
          type,
          price: prices?.[type] || 65000,
          isBooked: (bookedSeats || []).includes(code),
        });
      }
    }
    return result;
  };

  // gọi API lấy ghế và polling mỗi 8 giây để cập nhật ghế đã bán theo thời gian thực
  useEffect(() => {
    if (!showtimeId || authLoading || !user) return;

    const loadSeats = async (showSpinner = false) => {
      if (showSpinner) setLoading(true);
      try {
        const res = await axiosClient.get(`/seats/showtime/${showtimeId}`);
        const d = res.data.data;
        setInfo(d);
        setSeats(generateSeats(d.rowsCount, d.seatsPerRow, d.vipRows, d.bookedSeats, d.prices));
        setError('');
      } catch {
        if (showSpinner) setError('Không tải được sơ đồ ghế, thử lại sau!');
      } finally {
        if (showSpinner) setLoading(false);
      }
    };

    loadSeats(true);
    const pollTimer = setInterval(() => loadSeats(false), 8000);

    // cleanup interval khi rời trang
    return () => clearInterval(pollTimer);
  }, [showtimeId, authLoading, user]);

  // hết giờ → xóa ghế và quay về
  useEffect(() => {
    if (timeLeft === 0) {
      dispatch(clearSeats());
      navigate('/schedules');
    }
  }, [timeLeft, dispatch, navigate]);

  const handleCheckout = useCallback(() => {
    if (!selectedSeats.length) {
      alert('Chọn ít nhất 1 ghế để tiếp tục!');
      return;
    }
    navigate(`/booking/${showtimeId}/checkout`);
  }, [selectedSeats.length, navigate, showtimeId]);

  if (authLoading || !user) return null;

  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-white text-center">
        <div className="animate-spin w-8 h-8 border-2 border-orange-400 border-t-transparent rounded-full mx-auto mb-3"></div>
        <p className="text-sm text-gray-400">Đang tải sơ đồ ghế...</p>
      </div>
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <p className="text-red-400">{error}</p>
    </div>
  );

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${isDark ? 'bg-gray-950 text-white' : 'bg-gray-100 text-gray-900'}`}>

      {/* tên phim + meta + stepper đồng nhất với Schedules */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-5 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <Link to="/schedules" className="text-xs text-gray-500 hover:text-gray-300 inline-flex items-center gap-1 mb-3">
            ← All showtimes
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold">{info?.movieTitle || 'Chọn ghế'}</h1>
          {info?.roomName && (
            <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
              <span>{info.roomName}</span>
              {info?.startTime && (
                <>
                  <span className="text-gray-700">·</span>
                  <span>{new Date(info.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
                </>
              )}
            </p>
          )}
        </div>

        {/* stepper 01 -> 02 -> 03 giống hệt bên Schedules */}
        <div className="flex items-center gap-3 sm:gap-4 text-xs flex-wrap">
          <div className="flex items-center gap-2 text-slate-500">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${isDark ? 'bg-[#1a2226]' : 'bg-gray-200 text-gray-600'}`}>
              01
            </span>
            <span>Show time</span>
          </div>
          <div className={`flex items-center gap-2 font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ff7347] text-[11px] font-bold text-white">
              02
            </span>
            <span>Your seats</span>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${isDark ? 'bg-[#1a2226]' : 'bg-gray-200 text-gray-600'}`}>
              03
            </span>
            <span>Checkout</span>
          </div>
        </div>
      </div>

      {/* NỘI DUNG CHÍNH */}
      <main className="flex flex-col lg:flex-row gap-5 px-4 pb-8 max-w-7xl mx-auto w-full">

        {/* panel trái: sơ đồ ghế */}
        <div className="flex-1 bg-gray-900 rounded-2xl p-4 sm:p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-lg font-bold">Make yourself comfortable.</h2>
              <p className="text-xs text-gray-400 mt-0.5">Pick your favorite spot. The big screen is waiting.</p>
            </div>
            <span className={`text-xs px-3 py-1 rounded-full font-semibold ${isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'}`}>
              2D · STANDARD
            </span>
          </div>

          <SeatMap seats={seats} prices={info?.prices} />

          {/* footer sơ đồ ghế - mobile */}
          <div className="mt-4 pt-3 border-t border-gray-800 flex flex-wrap justify-between items-center gap-2 lg:hidden">
            <div>
              <span className="text-gray-400 text-xs uppercase tracking-widest mr-2">YOUR SEATS</span>
              <span className="text-orange-400 font-bold text-sm">
                {selectedSeats.length ? selectedSeats.map(s => s.seatNumber).join(', ') : '—'}
              </span>
            </div>
            <button onClick={handleCheckout} disabled={!selectedSeats.length}
              className="bg-orange-500 hover:bg-orange-600 disabled:bg-gray-700 text-white font-bold px-5 py-2 rounded-xl text-sm transition">
              Continue →
            </button>
          </div>
        </div>

        {/* panel phải: Your booking card */}
        <div className="w-full lg:w-72 xl:w-80">
          <div className="bg-white text-gray-800 rounded-2xl p-5 shadow-2xl sticky top-4">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold">Your booking</h2>
              <span className="text-xs bg-orange-100 text-orange-600 font-semibold px-2 py-0.5 rounded-full">
                {formattedTime} left
              </span>
            </div>

            {/* thông tin rạp */}
            <div className="mb-4">
              <p className="font-bold text-base">{info?.roomName || 'Phòng chiếu'}</p>
              {info?.startTime && (
                <div className="mt-2 grid grid-cols-3 gap-2 text-xs bg-gray-50 rounded-xl p-3">
                  <div>
                    <p className="text-gray-400 uppercase tracking-wide mb-0.5">Ngày</p>
                    <p className="font-semibold">
                      {new Date(info.startTime).toLocaleDateString('vi-VN', { weekday: 'short', day: '2-digit', month: '2-digit' })}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 uppercase tracking-wide mb-0.5">Giờ</p>
                    <p className="font-semibold">
                      {new Date(info.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 uppercase tracking-wide mb-0.5">Phòng</p>
                    <p className="font-semibold">{info?.roomName?.slice(-2) || '01'}</p>
                  </div>
                </div>
              )}
            </div>

            {/* danh sách vé */}
            <div className="mb-4">
              <div className="flex justify-between text-sm font-semibold mb-2">
                <span>Tickets</span>
                <span className="text-gray-400">{selectedSeats.length} tickets</span>
              </div>
              {!selectedSeats.length ? (
                <p className="text-xs text-gray-400 italic py-2">Chưa chọn ghế nào...</p>
              ) : (
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {selectedSeats.map((s) => (
                    <div key={s.seatId} className="flex justify-between items-center text-sm">
                      <span className="bg-orange-100 text-orange-600 font-bold px-2.5 py-0.5 rounded-lg text-xs">
                        {s.seatNumber}
                      </span>
                      <span className="text-gray-500">Ticket</span>
                      <span className="font-semibold">{(s.price).toLocaleString()}đ</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* tổng tiền */}
            <div className="border-t border-gray-100 pt-3 mb-4 space-y-1 text-sm">
              <div className="flex justify-between text-gray-400">
                <span>Tickets × {selectedSeats.length}</span>
                <span>{totalPrice.toLocaleString()}đ</span>
              </div>
              <div className="flex justify-between font-black text-xl pt-1">
                <span>Total</span>
                <span>{totalPrice.toLocaleString()}đ</span>
              </div>
            </div>

            {/* nút tiếp tục */}
            <button
              onClick={handleCheckout}
              disabled={!selectedSeats.length}
              className="w-full bg-orange-500 hover:bg-orange-600 disabled:bg-gray-200 disabled:text-gray-400 text-white font-bold py-3.5 rounded-xl transition text-sm flex items-center justify-center gap-2"
            >
              Continue to checkout →
            </button>
          </div>
        </div>
      </main>

      {/* footer trang */}
      <footer className="mt-auto px-6 py-3 border-t border-gray-800 flex justify-between items-center text-xs text-gray-600">
        <button onClick={() => navigate(-1)} className="hover:text-gray-400 transition">
          ← Change showtime
        </button>
        <span>Good films. Great seats. See you at BHC.</span>
        <span>Secure checkout · All prices in VNĐ</span>
      </footer>
    </div>
  );
};

export default SeatSelection;