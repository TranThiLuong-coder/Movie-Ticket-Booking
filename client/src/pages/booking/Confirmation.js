import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { QRCodeSVG } from 'qrcode.react';
import { clearSeats } from '../../store/slices/seatSlice';
import { useTheme } from '../../context/ThemeContext';
import axiosClient from '../../services/axiosClient';

const Confirmation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isDark } = useTheme() || { isDark: true };
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('id');

  const [booking, setBooking] = useState(location.state?.booking || null);
  const [showtimeInfo] = useState(location.state?.showtimeInfo || null);
  const [loading, setLoading] = useState(!location.state?.booking && Boolean(bookingId));

  // xóa ghế đã chọn trong redux khi đã hoàn tất đặt vé
  useEffect(() => {
    dispatch(clearSeats());
  }, [dispatch]);

  // nếu F5 lại trang confirmation thì gọi API lấy lại vé theo id
  useEffect(() => {
    if (booking || !bookingId) return;
    setLoading(true);
    axiosClient
      .get(`/bookings/${bookingId}`)
      .then((res) => setBooking(res.data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [booking, bookingId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center text-gray-300 text-sm">
        Đang tải thông tin vé...
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-6 text-center">
        <p className="text-gray-400 mb-4">Không tìm thấy thông tin vé vừa đặt.</p>
        <Link
          to="/"
          className="bg-[#ff7347] hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-xl text-sm transition"
        >
          Về Trang Chủ
        </Link>
      </div>
    );
  }

  const movieTitle =
    booking.showtime?.movieId?.title || showtimeInfo?.movieTitle || 'Vé xem phim BHC.CINE';
  const roomName =
    booking.showtime?.roomId?.name || showtimeInfo?.roomName || 'Phòng chiếu';
  const startTime = booking.showtime?.startTime || showtimeInfo?.startTime;
  const qrPayload = JSON.stringify({
    code: booking.bookingCode,
    seats: booking.seats?.map((s) => s.seatCode),
    total: booking.totalAmount,
  });

  const isCancelled = booking.status === 'CANCELLED';

  return (
    <main className={`min-h-screen py-10 px-4 flex items-center justify-center transition-colors ${isDark ? 'bg-gray-950 text-white' : 'bg-gray-100 text-gray-900'}`}>
      <section className="w-full max-w-lg bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-2xl">
        {/* tiêu đề trạng thái vé */}
        <div className="text-center mb-6">
          <span
            className={`inline-block text-xs font-bold px-3 py-1 rounded-full mb-3 border ${
              isCancelled
                ? 'bg-red-500/15 text-red-400 border-red-500/30'
                : 'bg-green-500/15 text-green-400 border-green-500/30'
            }`}
          >
            {isCancelled ? 'ĐÃ HỦY VÉ' : 'ĐÃ XÁC NHẬN'}
          </span>
          <h1 className="text-2xl font-black text-white tracking-tight">
            {isCancelled ? 'VÉ ĐÃ BỊ HỦY' : 'ĐẶT VÉ THÀNH CÔNG'}
          </h1>
          <p className="text-xs text-gray-400 mt-1">
            {isCancelled
              ? 'Vé này đã được hủy và mã QR không còn hiệu lực.'
              : 'Vui lòng đưa mã QR này cho nhân viên soát vé tại rạp'}
          </p>
        </div>

        {/* mã QR vé (chỉ hiện khi vé còn hiệu lực) */}
        {!isCancelled && (
          <div className="bg-white rounded-2xl p-5 flex flex-col items-center text-gray-900 mb-6">
            <QRCodeSVG value={qrPayload} size={160} />
            <p className="mt-3 text-xs text-gray-500 uppercase tracking-widest">Mã đặt vé</p>
            <p className="text-xl font-black text-[#ff7347] tracking-wider">
              {booking.bookingCode}
            </p>
          </div>
        )}

        {/* chi tiết vé */}
        <div className="space-y-3 text-sm border-t border-gray-800 pt-5 mb-6">
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">Phim</span>
            <span className="font-semibold text-right">{movieTitle}</span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">Phòng chiếu</span>
            <span className="font-semibold">{roomName}</span>
          </div>
          {startTime && (
            <div className="flex justify-between gap-4">
              <span className="text-gray-400">Suất chiếu</span>
              <span className="font-semibold">
                {new Date(startTime).toLocaleString('vi-VN', {
                  hour: '2-digit',
                  minute: '2-digit',
                  day: '2-digit',
                  month: '2-digit',
                  year: 'numeric',
                })}
              </span>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">Ghế đã đặt</span>
            <span className="font-bold text-[#ff7347]">
              {booking.seats?.map((s) => s.seatCode).join(', ')}
            </span>
          </div>
          <div className="flex justify-between gap-4">
            <span className="text-gray-400">Thanh toán</span>
            <span className="font-semibold">{booking.paymentMethod}</span>
          </div>
          {booking.discountAmount > 0 && (
            <div className="flex justify-between gap-4 text-green-400">
              <span>Giảm giá ({booking.voucherCode})</span>
              <span>-{booking.discountAmount.toLocaleString()}đ</span>
            </div>
          )}
          <div className="flex justify-between gap-4 border-t border-gray-800 pt-3 text-base font-black">
            <span>Tổng thanh toán</span>
            <span className="text-[#ff7347]">
              {(booking.totalAmount || 0).toLocaleString()}đ
            </span>
          </div>
        </div>

        {/* nút điều hướng */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex-1 bg-[#ff7347] hover:bg-orange-600 text-white font-bold py-3 rounded-xl text-sm transition"
          >
            Về Trang Chủ
          </button>
          <button
            type="button"
            onClick={() => navigate('/profile')}
            className={`flex-1 font-semibold py-3 rounded-xl text-sm transition ${
              isDark
                ? 'bg-gray-800 hover:bg-gray-700 text-white'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
            }`}
          >
            Xem vé của tôi
          </button>
        </div>
      </section>
    </main>
  );
};

export default Confirmation;
