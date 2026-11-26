import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleSeat } from '../../store/slices/seatSlice';

const SeatMap = ({ seats = [] }) => {
  const dispatch = useDispatch();
  // lấy danh sách ghế đang chọn từ redux
  const selectedSeats = useSelector((state) => state.seat.selectedSeats);

  // hàm xử lý khi click chọn ghế
  const handleSeatClick = (seat) => {
    // ghế đã bán rồi thì không cho bấm
    if (seat.isBooked) return;

    // gửi thông tin ghế lên redux
    dispatch(toggleSeat({
      seatId: seat._id || seat.code,
      seatNumber: seat.code,
      type: seat.type || 'STANDARD',
      price: seat.price || (seat.type === 'VIP' ? 90000 : 70000)
    }));
  };

  // kiểm tra xem ghế này có đang được chọn không
  const isSeatSelected = (seat) => {
    return selectedSeats.some((s) => s.seatId === (seat._id || seat.code));
  };

  // xác định màu sắc hiển thị cho từng loại ghế
  const getSeatColor = (seat) => {
    if (seat.isBooked) return 'bg-gray-700 text-gray-500 cursor-not-allowed opacity-60';
    if (isSeatSelected(seat)) return 'bg-green-500 text-white font-bold ring-2 ring-green-300';
    if (seat.type === 'VIP') return 'bg-yellow-500 hover:bg-yellow-400 text-black font-semibold';
    return 'bg-slate-700 hover:bg-slate-600 text-white'; // ghế thường
  };

  return (
    <div className="w-full flex flex-col items-center p-4 bg-gray-900 rounded-xl text-white">
      {/* màn hình chiếu */}
      <div className="w-full max-w-xl mb-8 text-center">
        <div className="h-2 w-full bg-cyan-400 rounded-full shadow-[0_0_15px_rgba(6,182,212,0.8)] mb-2"></div>
        <p className="text-xs uppercase tracking-widest text-gray-400">Màn hình chiếu</p>
      </div>

      {/* sơ đồ ghế dạng lưới */}
      <div className="grid grid-cols-8 sm:grid-cols-10 gap-2 mb-8 max-w-2xl">
        {seats.map((seat) => (
          <button
            key={seat._id || seat.code}
            type="button"
            disabled={seat.isBooked}
            onClick={() => handleSeatClick(seat)}
            className={`w-8 h-8 sm:w-10 sm:h-10 text-xs sm:text-sm rounded-t-lg transition-all duration-150 flex items-center justify-center ${getSeatColor(seat)}`}
            title={`Ghế ${seat.code} - ${seat.type || 'Thường'} - ${(seat.price || 70000).toLocaleString()}đ`}
          >
            {seat.code}
          </button>
        ))}
      </div>

      {/* chú thích các loại ghế */}
      <div className="flex flex-wrap justify-center gap-4 text-xs text-gray-300 border-t border-gray-800 pt-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-slate-700 rounded"></div>
          <span>Ghế thường (70k)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-500 rounded"></div>
          <span>Ghế VIP (90k)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span>Đang chọn</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-700 rounded opacity-60"></div>
          <span>Đã bán</span>
        </div>
      </div>
    </div>
  );
};

export default SeatMap;