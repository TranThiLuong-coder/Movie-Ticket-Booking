import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const Navbar = () => {
  const { user, logout } = useAuth() || {};
  const { isDark, toggleTheme } = useTheme() || { isDark: true };
  const navigate = useNavigate();

  const handleLogout = () => {
    if (logout) logout();
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? "text-[#f9734b]" : "text-gray-200 hover:text-[#f9734b]"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#12181d]/95 backdrop-blur border-b border-[#26313a] text-white">
      <div className="max-w-6xl mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <Link to="/" className="text-base sm:text-lg font-extrabold tracking-wide text-[#f9734b] shrink-0">
          BHC.CINE
        </Link>

        <nav className="flex items-center gap-3 sm:gap-6 text-xs sm:text-sm whitespace-nowrap">
          <NavLink to="/" end className={navLinkClass}>
            Trang chủ
          </NavLink>
          <NavLink to="/schedules" className={navLinkClass}>
            Lịch chiếu
          </NavLink>
          {user && /admin/i.test(user.role || "") && (
            <NavLink to="/admin" className={navLinkClass}>
              Quản trị
            </NavLink>
          )}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? "Chuyển giao diện sáng" : "Chuyển giao diện tối"}
            className="px-2 sm:px-2.5 py-1.5 rounded-lg bg-[#242f36] hover:bg-[#31404a] text-xs font-semibold text-gray-200 transition-colors"
          >
            {isDark ? "☀️" : "🌙"}
          </button>
          {user ? (
            <>
              <Link
                to="/profile"
                className="hidden sm:inline text-sm font-medium text-gray-200 hover:text-[#f9734b] transition-colors"
              >
                {user.name || user.username || "Tài khoản"}
              </Link>
              <Link
                to="/profile"
                className="sm:hidden px-2 py-1.5 rounded-lg bg-[#242f36] text-xs font-semibold text-gray-200"
                title="Tài khoản"
              >
                👤
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-[#242f36] hover:bg-[#31404a] text-xs font-semibold text-gray-200 transition-colors"
              >
                Đăng xuất
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-200 hover:text-[#f9734b] transition-colors"
              >
                Đăng nhập
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 rounded-lg bg-[#f9734b] hover:bg-[#e55e36] text-xs font-bold text-white transition-colors"
              >
                Đăng ký
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;