import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { clearSeats } from '../../store/slices/seatSlice';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useCountdown } from '../../hooks/useCountdown';
import { useLocalStorage } from '../../hooks/useLocalStorage';
import axiosClient from '../../services/axiosClient';
import Payment from '../../components/booking/Payment';

const Checkout = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showtimeId } = useParams();
  const { user, loading: authLoading } = useAuth() || {};
  const { isDark } = useTheme() || { isDark: true };
  const alertedRef = useRef(false);
  const bookingDoneRef = useRef(false);

  const selectedSeats = useSelector((state) => state.seat?.selectedSeats || []);
  const { formattedTime, timeLeft } = useCountdown(300);

  // lưu tạm thông tin liên hệ bằng custom hook useLocalStorage
  const [contact, setContact] = useLocalStorage('bhc_checkout_contact', {
    fullName: '',
    phone: '',
    email: '',
  });

  const [showtimeInfo, setShowtimeInfo] = useState(null);
  const [vouchers, setVouchers] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('MOMO');
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherMsg, setVoucherMsg] = useState({ type: '', text: '' });
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  // kiểm tra đăng nhập và ghế đã chọn
  useEffect(() => {
    if (authLoading) return;
    if (!user && !alertedRef.current) {
      alertedRef.current = true;
      alert('Vui lòng đăng nhập để đặt vé!');
      navigate('/login', { replace: true });
      return;
    }
    if (user && selectedSeats.length === 0 && !bookingDoneRef.current) {
      navigate(`/booking/${showtimeId}`, { replace: true });
    }
  }, [authLoading, user, selectedSeats.length, navigate, showtimeId]);

  // tự điền thông tin từ tài khoản đang đăng nhập nếu form còn trống
  useEffect(() => {
    if (user) {
      setContact((prev) => ({
        fullName: prev.fullName || user.name || user.username || '',
        phone: prev.phone || user.phone || '',
        email: prev.email || user.email || '',
      }));
    }
  }, [user, setContact]);

  // lấy thông tin suất chiếu và danh sách voucher còn hiệu lực
  useEffect(() => {
    if (!showtimeId || !user) return;
    axiosClient
      .get(`/seats/showtime/${showtimeId}`)
      .then((res) => setShowtimeInfo(res.data.data))
      .catch(() => {});
    axiosClient
      .get('/vouchers')
      .then((res) => setVouchers(res.data.data || []))
      .catch(() => {});
  }, [showtimeId, user]);

  // hết giờ giữ ghế -> xóa ghế và về lịch chiếu
  useEffect(() => {
    if (timeLeft === 0) {
      dispatch(clearSeats());
      navigate('/schedules');
    }
  }, [timeLeft, dispatch, navigate]);

  // tính tiền gốc và tiền sau giảm giá bằng useMemo
  const subtotal = useMemo(
    () => selectedSeats.reduce((sum, s) => sum + (s.price || 0), 0),
    [selectedSeats]
  );

  const discountAmount = appliedVoucher?.discountAmount || 0;
  const finalAmount = useMemo(
    () => Math.max(subtotal - discountAmount, 0),
    [subtotal, discountAmount]
  );

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setContact((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  // kiểm tra dữ liệu form trước khi gửi
  const validateForm = () => {
    const errs = {};
    if (!contact.fullName.trim()) {
      errs.fullName = 'Vui lòng nhập họ và tên';
    }
    if (!/^(0|\+84)[0-9]{8,10}$/.test(contact.phone.trim())) {
      errs.phone = 'Số điện thoại không hợp lệ';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) {
      errs.email = 'Email không hợp lệ';
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // gọi API kiểm tra mã giảm giá
  const applyVoucherCode = async (rawCode) => {
    const code = (rawCode || '').trim().toUpperCase();
    if (!code) {
      setVoucherMsg({ type: 'error', text: 'Vui lòng nhập mã giảm giá!' });
      return;
    }

    try {
      const res = await axiosClient.get('/vouchers/check', {
        params: { code, orderAmount: subtotal },
      });
      setAppliedVoucher(res.data.data);
      setVoucherMsg({
        type: 'success',
        text: `Áp dụng thành công mã ${res.data.data.code} (-${res.data.data.discountAmount.toLocaleString()}đ)`,
      });
    } catch (err) {
      setAppliedVoucher(null);
      setVoucherMsg({
        type: 'error',
        text: err.response?.data?.message || 'Mã giảm giá không hợp lệ!',
      });
    }
  };

  const handleApplyVoucher = () => applyVoucherCode(voucherInput);

  // xác nhận đặt vé
  const handleConfirmBooking = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const payload = {
        showtimeId,
        seats: selectedSeats.map((s) => ({
          seatCode: s.seatNumber,
          type: s.type || 'STANDARD',
          price: s.price,
        })),
        paymentMethod,
        voucherCode: appliedVoucher ? appliedVoucher.code : null,
      };

      const res = await axiosClient.post('/bookings', payload);
      const created = res.data.data;

      // đánh dấu đã đặt xong để useEffect không redirect ngược về trang chọn ghế
      bookingDoneRef.current = true;
      navigate(`/booking/confirmation?id=${created._id}`, {
        state: { booking: created, showtimeInfo },
        replace: true,
      });
    } catch (err) {
      if (err.response?.status === 409) {
        // xử lý trùng ghế từ server (HTTP 409)
        const msg = err.response.data?.message || 'Ghế bạn chọn vừa có người khác đặt!';
        alert(msg);
        dispatch(clearSeats());
        navigate(`/booking/${showtimeId}`);
      } else {
        setSubmitError(err.response?.data?.message || 'Đặt vé thất bại, vui lòng thử lại!');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${isDark ? 'bg-gray-950 text-white' : 'bg-gray-100 text-gray-900'}`}>
      {/* tiêu đề + stepper đồng nhất */}
      <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 pt-5 pb-4 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <Link
            to={`/booking/${showtimeId}`}
            className="text-xs text-gray-500 hover:text-gray-300 inline-flex items-center gap-1 mb-3"
          >
            ← Quay lại chọn ghế
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold">
            {showtimeInfo?.movieTitle || 'Xác nhận đặt vé'}
          </h1>
          {showtimeInfo?.roomName && (
            <p className="text-sm text-gray-400 mt-1">
              {showtimeInfo.roomName}
              {showtimeInfo?.startTime && (
                <> · {new Date(showtimeInfo.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</>
              )}
            </p>
          )}
        </div>

        {/* stepper 01 -> 02 -> 03 */}
        <div className="flex items-center gap-3 sm:gap-4 text-xs flex-wrap">
          <div className="flex items-center gap-2 text-slate-500">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${isDark ? 'bg-[#1a2226]' : 'bg-gray-200 text-gray-600'}`}>
              01
            </span>
            <span>Show time</span>
          </div>
          <div className="flex items-center gap-2 text-slate-500">
            <span className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${isDark ? 'bg-[#1a2226]' : 'bg-gray-200 text-gray-600'}`}>
              02
            </span>
            <span>Your seats</span>
          </div>
          <div className={`flex items-center gap-2 font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#ff7347] text-[11px] font-bold text-white">
              03
            </span>
            <span>Checkout</span>
          </div>
        </div>
      </div>

      {/* nội dung chính */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 pb-10">
        <form onSubmit={handleConfirmBooking} className="flex flex-col lg:flex-row gap-6">
          {/* cột trái: thông tin khách + mã giảm giá + phương thức thanh toán */}
          <div className="flex-1 space-y-5">
            <section className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
              <h2 className="text-base font-bold mb-4">Thông tin người nhận vé</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label htmlFor="fullName" className="block text-xs text-gray-400 mb-1.5">
                    Họ và tên
                  </label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={contact.fullName}
                    onChange={handleFieldChange}
                    placeholder="Nguyễn Văn A"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#ff7347]"
                  />
                  {formErrors.fullName && (
                    <p className="text-xs text-red-400 mt-1">{formErrors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-xs text-gray-400 mb-1.5">
                    Số điện thoại
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={contact.phone}
                    onChange={handleFieldChange}
                    placeholder="0987654321"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#ff7347]"
                  />
                  {formErrors.phone && (
                    <p className="text-xs text-red-400 mt-1">{formErrors.phone}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-xs text-gray-400 mb-1.5">
                    Email nhận vé
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    value={contact.email}
                    onChange={handleFieldChange}
                    placeholder="email@example.com"
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#ff7347]"
                  />
                  {formErrors.email && (
                    <p className="text-xs text-red-400 mt-1">{formErrors.email}</p>
                  )}
                </div>
              </div>
            </section>

            {/* mã giảm giá */}
            <section className="bg-gray-900 rounded-2xl p-5 border border-gray-800">
              <label htmlFor="voucherCode" className="block text-base font-bold mb-2">
                Mã giảm giá (Voucher)
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="voucherCode"
                  type="text"
                  value={voucherInput}
                  onChange={(e) => setVoucherInput(e.target.value)}
                  placeholder="Nhập mã (VD: GIAM20K)"
                  className="flex-1 bg-gray-950 border border-gray-800 rounded-xl px-3.5 py-2.5 text-sm text-white uppercase focus:outline-none focus:border-[#ff7347]"
                />
                <button
                  type="button"
                  onClick={handleApplyVoucher}
                  className={`font-semibold px-5 py-2.5 rounded-xl text-sm transition shrink-0 ${
                    isDark
                      ? 'bg-gray-800 hover:bg-gray-700 text-white'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
                  }`}
                >
                  Áp dụng
                </button>
              </div>
              {voucherMsg.text && (
                <p
                  className={`text-xs mt-2 ${
                    voucherMsg.type === 'success' ? 'text-green-400' : 'text-red-400'
                  }`}
                >
                  {voucherMsg.text}
                </p>
              )}

              {/* danh sách voucher còn hạn để khách chọn nhanh */}
              {vouchers.length > 0 && (
                <div className="mt-4 pt-3 border-t border-gray-800">
                  <p className="text-xs text-gray-400 mb-2">Mã ưu đãi hiện có:</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {vouchers.map((v) => {
                      const eligible = subtotal >= (v.minOrderAmount || 0);
                      const isSelected = appliedVoucher?.code === v.code;
                      const discountLabel =
                        v.discountType === 'PERCENT'
                          ? `Giảm ${v.discountValue}%`
                          : `Giảm ${v.discountValue.toLocaleString()}đ`;
                      const expDate = new Date(v.expiresAt).toLocaleDateString('vi-VN');

                      return (
                        <button
                          key={v.code}
                          type="button"
                          disabled={!eligible}
                          onClick={() => {
                            setVoucherInput(v.code);
                            applyVoucherCode(v.code);
                          }}
                          className={`text-left p-3 rounded-xl border transition ${
                            !eligible
                              ? 'border-gray-800 opacity-50 cursor-not-allowed'
                              : isSelected
                              ? 'border-[#ff7347] bg-[#ff7347]/15'
                              : isDark
                              ? 'border-gray-800 bg-gray-950/60 hover:border-[#ff7347]/60'
                              : 'border-gray-200 bg-gray-50 hover:border-[#ff7347]/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-xs text-[#ff7347]">{v.code}</span>
                            <span className="text-xs font-semibold">{discountLabel}</span>
                          </div>
                          <p className="text-[11px] text-gray-400 mt-1">
                            Đơn từ {(v.minOrderAmount || 0).toLocaleString()}đ · HSD: {expDate}
                          </p>
                          {!eligible && (
                            <p className="text-[11px] text-amber-400 mt-0.5">
                              Cần thêm {(v.minOrderAmount - subtotal).toLocaleString()}đ để dùng
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>

            {/* chọn phương thức thanh toán */}
            <Payment
              paymentMethod={paymentMethod}
              onChangeMethod={setPaymentMethod}
              amount={finalAmount}
              showtimeId={showtimeId}
            />
          </div>

          {/* cột phải: tóm tắt đơn đặt vé */}
          <aside className="w-full lg:w-80">
            <div className="bg-white text-gray-800 rounded-2xl p-5 shadow-2xl sticky top-4">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-bold">Your booking</h2>
                <span className="text-xs bg-orange-100 text-orange-600 font-semibold px-2 py-0.5 rounded-full">
                  {formattedTime} left
                </span>
              </div>

              <div className="mb-4 pb-3 border-b border-gray-100">
                <p className="font-bold text-base text-gray-900">
                  {showtimeInfo?.movieTitle || 'Phim đang chọn'}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {showtimeInfo?.roomName || 'Phòng chiếu'}
                  {showtimeInfo?.startTime && (
                    <> · {new Date(showtimeInfo.startTime).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</>
                  )}
                </p>
              </div>

              <div className="mb-4 space-y-2 max-h-40 overflow-y-auto">
                {selectedSeats.map((s) => (
                  <div key={s.seatId} className="flex justify-between items-center text-sm">
                    <span className="bg-orange-100 text-orange-600 font-bold px-2.5 py-0.5 rounded-lg text-xs">
                      {s.seatNumber}
                    </span>
                    <span className="text-gray-500">{s.type || 'STANDARD'}</span>
                    <span className="font-semibold">{(s.price || 0).toLocaleString()}đ</span>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-100 pt-3 mb-4 space-y-1.5 text-sm">
                <div className="flex justify-between text-gray-500">
                  <span>Tạm tính ({selectedSeats.length} vé)</span>
                  <span>{subtotal.toLocaleString()}đ</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-600 font-medium">
                    <span>Giảm giá ({appliedVoucher?.code})</span>
                    <span>-{discountAmount.toLocaleString()}đ</span>
                  </div>
                )}
                <div className="flex justify-between font-black text-xl pt-1 text-gray-900">
                  <span>Total</span>
                  <span>{finalAmount.toLocaleString()}đ</span>
                </div>
              </div>

              {submitError && (
                <p className="text-xs text-red-600 mb-3 text-center">{submitError}</p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#ff7347] hover:bg-orange-600 disabled:bg-gray-300 text-white font-bold py-3.5 rounded-xl transition text-sm"
              >
                {submitting ? 'Đang xử lý...' : 'Xác nhận đặt vé →'}
              </button>
            </div>
          </aside>
        </form>
      </main>
    </div>
  );
};

export default Checkout;
