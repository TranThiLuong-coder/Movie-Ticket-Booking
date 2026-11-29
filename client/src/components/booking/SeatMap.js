import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { toggleSeat } from '../../store/slices/seatSlice';

const SeatMap = ({ seats = [], prices = {} }) => {
  const dispatch = useDispatch();
  const selectedSeats = useSelector((s) => s.seat?.selectedSeats || []);

  const isSelected = (seat) =>
    selectedSeats.some((s) => s.seatId === seat._id);

  const handleClick = (seat) => {
    if (seat.isBooked) return;
    dispatch(toggleSeat({
      seatId: seat._id,
      seatNumber: seat.code,
      type: seat.type,
      price: seat.price,
    }));
  };

  // nhóm ghế theo hàng A, B, C...
  const rows = {};
  seats.forEach((seat) => {
    const row = seat.code[0];
    if (!rows[row]) rows[row] = [];
    rows[row].push(seat);
  });
  const rowKeys = Object.keys(rows).sort();

  // lấy số ghế nhiều nhất (để vẽ số cột)
  const standardRow = rowKeys.find((r) => rows[r][0]?.type !== 'DOUBLE');
  const colCount = standardRow ? rows[standardRow].length : 8;
  const halfCol = Math.ceil(colCount / 2);

  const getSeatClass = (seat) => {
    const sel = isSelected(seat);
    const base = 'flex items-center justify-center rounded-t-md text-xs font-semibold transition-all duration-150 cursor-pointer select-none';
    if (seat.isBooked) return `${base} bg-gray-700/50 text-gray-600 cursor-not-allowed`;
    if (sel) return `${base} bg-orange-500 text-white ring-2 ring-orange-300 scale-105`;
    if (seat.type === 'VIP') return `${base} bg-red-500/80 hover:bg-red-400 text-white`;
    if (seat.type === 'DOUBLE') return `${base} bg-purple-600/80 hover:bg-purple-500 text-white`;
    return `${base} bg-slate-600 hover:bg-slate-500 text-white`;
  };

  return (
    <div className="w-full overflow-x-auto pb-2">
      {/* chú thích màu ghế */}
      <div className="flex flex-wrap gap-3 mb-5 text-xs text-gray-400">
        {[
          { color: 'bg-slate-600', label: 'Available' },
          { color: 'bg-orange-500', label: 'Selected' },
          { color: 'bg-gray-700/50', label: 'Unavailable' },
          { color: 'bg-red-500/80', label: 'VIP' },
          { color: 'bg-purple-600/80 w-8', label: 'Double seat' },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-1.5">
            <div className={`h-3.5 ${item.color.includes('w-8') ? 'w-7' : 'w-3.5'} rounded ${item.color}`}></div>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      {/* màn chiếu */}
      <div className="text-center mb-5">
        <div className="h-0.5 w-4/5 mx-auto bg-gradient-to-r from-transparent via-gray-400 to-transparent mb-1 rounded-full"></div>
        <span className="text-[10px] uppercase tracking-[0.2em] text-gray-500">SCREEN</span>
      </div>

      {/* số cột */}
      <div className="flex items-center mb-1.5">
        <div className="w-6 shrink-0"></div>
        <div className="flex-1 flex gap-1 sm:gap-1.5 md:gap-2 justify-end">
          {Array.from({ length: halfCol }, (_, i) => (
            <div key={i} className="w-7 sm:w-9 md:w-10 text-center text-[10px] sm:text-xs text-gray-500">
              {i + 1}
            </div>
          ))}
        </div>
        <div className="w-3 sm:w-5 md:w-6 shrink-0"></div>
        <div className="flex-1 flex gap-1 sm:gap-1.5 md:gap-2 justify-start">
          {Array.from({ length: colCount - halfCol }, (_, i) => (
            <div key={i + halfCol} className="w-7 sm:w-9 md:w-10 text-center text-[10px] sm:text-xs text-gray-500">
              {i + halfCol + 1}
            </div>
          ))}
        </div>
        <div className="w-6 shrink-0"></div>
      </div>

      {/* lưới ghế */}
      {rowKeys.map((rowKey) => {
        const rowSeats = rows[rowKey];
        const isDoubleRow = rowSeats[0]?.type === 'DOUBLE';
        const splitIdx = isDoubleRow ? Math.floor(halfCol / 2) : halfCol;
        const leftSeats = rowSeats.slice(0, splitIdx);
        const rightSeats = rowSeats.slice(splitIdx);

        const renderSeatBtn = (seat) => (
          <button
            key={seat._id}
            onClick={() => handleClick(seat)}
            disabled={seat.isBooked}
            className={`${isDoubleRow ? 'w-[60px] sm:w-[78px] md:w-[88px]' : 'w-7 sm:w-9 md:w-10'} h-7 sm:h-8 md:h-9 ${getSeatClass(seat)}`}
            title={`${seat.code} - ${seat.type} - ${(seat.price || 0).toLocaleString()}đ`}
          >
            {isSelected(seat) ? seat.code : isDoubleRow ? '— —' : ''}
          </button>
        );

        return (
          <div key={rowKey} className="flex items-center mb-1.5 sm:mb-2">
            <span className="w-6 shrink-0 text-center text-[11px] sm:text-xs font-medium text-gray-500">{rowKey}</span>

            <div className="flex-1 flex gap-1 sm:gap-1.5 md:gap-2 justify-end">
              {leftSeats.map(renderSeatBtn)}
            </div>

            {/* lối đi giữa luôn thẳng hàng từ trên xuống dưới */}
            <div className="w-3 sm:w-5 md:w-6 shrink-0"></div>

            <div className="flex-1 flex gap-1 sm:gap-1.5 md:gap-2 justify-start">
              {rightSeats.map(renderSeatBtn)}
            </div>

            <span className="w-6 shrink-0 text-center text-[11px] sm:text-xs font-medium text-gray-500">{rowKey}</span>
          </div>
        );
      })}

      {/* footer ghế đang chọn */}
      {selectedSeats.length > 0 && (
        <div className="mt-5 flex justify-between items-center text-sm border-t border-gray-700 pt-3">
          <div>
            <span className="text-gray-400 uppercase text-xs tracking-widest mr-2">YOUR SEATS</span>
            <span className="text-orange-400 font-bold">
              {selectedSeats.map((s) => s.seatNumber).join(', ')}
            </span>
          </div>
          <span className="text-gray-500 text-xs italic">A great view, right in the middle.</span>
        </div>
      )}
    </div>
  );
};

export default SeatMap;