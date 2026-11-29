import React from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const NotFound = () => {
  const { isDark } = useTheme() || { isDark: true };

  return (
    <main
      className={`min-h-[calc(100vh-64px)] flex flex-col items-center justify-center px-4 text-center transition-colors ${
        isDark ? 'bg-gray-950 text-white' : 'bg-[#eaedf2] text-gray-900'
      }`}
    >
      <p className="text-6xl font-black text-[#ff7347] mb-2">404</p>
      <h1 className="text-2xl font-bold mb-2">Không tìm thấy trang</h1>
      <p className="text-sm text-gray-400 max-w-md mb-6">
        Đường dẫn bạn truy cập không tồn tại hoặc đã bị thay đổi.
      </p>
      <Link
        to="/"
        className="bg-[#ff7347] hover:bg-orange-600 text-white font-bold px-6 py-3 rounded-xl text-sm transition"
      >
        Về Trang Chủ
      </Link>
    </main>
  );
};

export default NotFound;
