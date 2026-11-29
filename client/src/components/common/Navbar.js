import React, { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

const Navbar = () => {
  const { user, logout } = useAuth() || {};
  const { isDark, toggleTheme } = useTheme() || { isDark: true };
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    setMenuOpen(false);
    if (logout) logout();
    navigate("/login");
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-semibold transition-colors ${
      isActive ? "text-[#f9734b]" : "text-gray-200 hover:text-[#f9734b]"
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#12181d]/95 backdrop-blur border-b border-[#26313a] text-white">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="text-lg font-extrabold tracking-wide text-[#f9734b] shrink-0">
          BHC.CINE
        </Link>

        {/* menu trên máy tính */}
        <nav className="hidden sm:flex items-center gap-6">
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

        {/* nút bên phải trên máy tính + nút menu trên điện thoại */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            title={isDark ? "Chuyển giao diện sáng" : "Chuyển giao diện tối"}
            className="px-2.5 py-1.5 rounded-lg bg-[#242f36] hover:bg-[#31404a] text-xs font-semibold text-gray-200 transition-colors"
          >
            {isDark ? "☀️" : "🌙"}
          </button>

          <div className="hidden sm:flex items-center gap-3">
            {user ? (
              <>
                <Link
                  to="/profile"
                  className="text-sm font-medium text-gray-200 hover:text-[#f9734b] transition-colors"
                >
                  {user.name || user.username || "Tài khoản"}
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

          {/* nút mở menu trên điện thoại */}
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="sm:hidden px-2.5 py-1.5 rounded-lg bg-[#242f36] text-sm font-bold text-gray-200"
            aria-label="Mở menu"
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* menu xổ xuống trên điện thoại */}
      {menuOpen && (
        <div className="sm:hidden border-t border-[#26313a] bg-[#12181d] px-4 py-3 flex flex-col gap-3">
          <NavLink to="/" end className={navLinkClass} onClick={() => setMenuOpen(false)}>
            Trang chủ
          </NavLink>
          <NavLink to="/schedules" className={navLinkClass} onClick={() => setMenuOpen(false)}>
            Lịch chiếu
          </NavLink>
          {user && /admin/i.test(user.role || "") && (
            <NavLink to="/admin" className={navLinkClass} onClick={() => setMenuOpen(false)}>
              Quản trị
            </NavLink>
          )}
          <div className="border-t border-[#26313a] pt-3 flex items-center justify-between gap-2">
            {user ? (
              <>
                <Link
                  to="/profile"
                  onClick={() => setMenuOpen(false)}
                  className="text-sm font-medium text-gray-200 hover:text-[#f9734b]"
                >
                  👤 {user.name || user.username || "Tài khoản"}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg bg-[#242f36] text-xs font-semibold text-gray-200"
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <div className="flex gap-2 w-full">
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-[#242f36] text-xs font-semibold text-gray-200"
                >
                  Đăng nhập
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 text-center py-2 rounded-lg bg-[#f9734b] text-xs font-bold text-white"
                >
                  Đăng ký
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
