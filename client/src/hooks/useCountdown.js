import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { clearSelectedSeats } from '../store/slices/seatSlice';

// Custom Hook đếm ngược 5 phút (300s)
export const useCountdown = (initialSeconds = 300) => {
  const [timeLeft, setTimeLeft] = useState(initialSeconds);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    // 1. Khi đồng hồ đếm về 0: Báo hết giờ, xóa ghế và đá về trang chủ
    if (timeLeft <= 0) {
      alert('Đã hết 5 phút giữ ghế! Vui lòng chọn lại suất chiếu.');
      dispatch(clearSelectedSeats()); // Xóa sạch ghế trong Redux
      navigate('/');                 // Quay về trang chủ
      return;
    }

    // 2. Tạo bộ đếm ngược chạy mỗi 1 giây (1000ms)
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    // 3. CLEANUP FUNCTION =>tránh rò rỉ bộ nhớ khi rời trang
    return () => clearInterval(timer);
  }, [timeLeft, navigate, dispatch]);

  // Định dạng số giây thành dạng mm:ss (ví dụ: 04:59)
  const formatTime = () => {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  return { timeLeft, formattedTime: formatTime() };
};