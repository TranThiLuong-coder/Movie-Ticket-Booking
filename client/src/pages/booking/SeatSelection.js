import React, { useState, useEffect, useMemo } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import SeatMap from "../../components/booking/SeatMap";
import { useCountdown } from '../../hooks/useCountdown';

const SeatSelection = () => {
  const navigate = useNavigate();
  const { showtimeId } = useParams(); // lấy id suất chiếu từ url nếu có
  const [seats, setSeats] = useState([]);
  const [loading, setLoading] = useState(true);

  // lấy danh sách ghế đang chọn từ redux
  const selectedSeats = useSelector((state) => state.seat?.selectedSeats || []);

  // dùng custom hook đếm ngược 5 phút (300 giây) giữ ghế
  const { formattedTime } = useCountdown(300);

  // tính tổng tiền bằng useMemo để tối ưu không bị tính lại thừa thãi
  const totalPrice = useMemo(() => {
    return selectedSeats.reduce((sum, seat) => sum + (seat.price || 0), 0);
  }, [selectedSeats]);

  // tạo dữ liệu mẫu danh sách ghế (8 hàng x 8 cột) nếu chưa có api
  useEffect(() => {
    // giả lập gọi api lấy ghế
    const fetchSeats = () => {
      setLoading(true);
      const rows = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
      const mockSeats = [];

      rows.forEach((row) => {
        for (let col = 1; col <= 8; col++) {
          const code = `${row}${col}`;
          // hàng E, F là ghế VIP, còn lại là ghế thường
          const isVip = row === 'E' || row === 'F';
          // giả lập vài ghế đã có người đặt trước
          const isBooked = ['C3', 'C4', 'E5', 'E6'].includes(code);

          mockSeats.push({
            _id: `seat-${code}`,
            code,
            type: isVip ? 'VIP' : 'STANDARD',
            price: isVip ? 90000 : 70000,
            isBooked
          });
        }
      });

      setSeats(mockSeats);
      setLoading(false);
    };

    fetchSeats();
  }, [showtimeId]);

  // chuyển sang bước thanh toán
  const handleProceedToCheckout = () => {
    if (selectedSeats.length === 0) {
      alert('Bạn vui lòng chọn ít nhất 1 ghế để tiếp tục nha!');
      return;
    }
    // điều hướng qua trang checkout
    navigate('/booking/checkout');
  };

  if (loading) {
    return <div className="text-center p-8 text-white">Đang tải sơ đồ ghế...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-950 text-white p-4 sm:p-8 flex flex-col items-center">
      {/* tiêu đề và đồng hồ đếm ngược */}
      <div className="w-full max-w-4xl flex flex-col sm:flex-row justify-between items-center mb-6 bg-gray-900 p-4 rounded-xl border border-gray-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-cyan-400">Chọn Ghế Xem Phim</h1>
          <p className="text-sm text-gray-400">Suất chiếu: 19:30 - Rạp 03</p>
        </div>
        <div className="mt-3 sm:mt-0 flex items-center gap-2 bg-red-950/60 border border-red-700/50 px-4 py-2 rounded-lg">
          <span className="text-xs text-red-300">Thời gian giữ ghế:</span>
          <span className="font-mono font-bold text-lg text-red-400">{formattedTime}</span>
        </div>
      </div>

      {/* sơ đồ ghế */}
      <div className="w-full max-w-4xl mb-24">
        <SeatMap seats={seats} />
      </div>

      {/* thanh tóm tắt đơn đặt vé dán ở mép dưới màn hình */}
      <div className="fixed bottom-0 left-0 right-0 bg-gray-900/95 backdrop-blur border-t border-gray-800 p-4 shadow-2xl">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <p className="text-xs text-gray-400">Ghế bạn đã chọn ({selectedSeats.length}/8):</p>
            <p className="font-semibold text-cyan-300 text-sm sm:text-base">
              {selectedSeats.length > 0
                ? selectedSeats.map((s) => s.seatNumber).join(', ')
                : 'Chưa chọn ghế nào'}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <p className="text-xs text-gray-400">Tổng cộng:</p>
              <p className="text-xl font-bold text-yellow-400">
                {totalPrice.toLocaleString()} đ
              </p>
            </div>

            <button
              onClick={handleProceedToCheckout}
              disabled={selectedSeats.length === 0}
              className="bg-cyan-500 hover:bg-cyan-600 disabled:bg-gray-700 disabled:cursor-not-allowed text-gray-950 font-bold px-6 py-3 rounded-xl transition duration-200"
            >
              Tiếp tục đặt vé
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeatSelection;