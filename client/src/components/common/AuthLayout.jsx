import { useState } from "react";
import { Link } from "react-router-dom";
import "../../pages/auth/Auth.css";

// Khung chung cho trang Đăng nhập / Đăng ký (header + tiêu đề + thẻ + footer)
export default function AuthLayout({ children }) {
  return (
    <div className="auth-page">
      <header className="auth-header">
        <Link to="/" className="auth-brand">
          <span className="auth-logo">BHC.CINE</span>
          <span className="auth-tagline">A better place for the big screen.</span>
        </Link>
        <nav className="auth-nav">
          <Link to="/" className="auth-pill">Trang Chủ</Link>
          <Link to="/showtimes" className="auth-pill">Lịch Chiếu</Link>
          <Link to="/login" className="auth-pill auth-pill--primary">Đăng nhập</Link>
        </nav>
      </header>

      <main className="auth-main">
        <h1 className="auth-title">Chào mừng đến BHC.CINE</h1>
        <p className="auth-subtitle">
          Đăng nhập hoặc tạo tài khoản để đặt vé và lưu giữ những buổi hẹn điện ảnh.
        </p>
        <section className="auth-card">{children}</section>
      </main>

      <footer className="auth-footer">
        <p>Một tài khoản cho mọi trải nghiệm điện ảnh tại BHC.CINE</p>
        <p>BHC.CINE · A better place for the big screen.</p>
      </footer>
    </div>
  );
}

// Ô nhập mật khẩu có nút con mắt hiện/ẩn
export function PasswordField({ label, name, value, onChange, placeholder }) {
  const [show, setShow] = useState(false);
  return (
    <div className="auth-field">
      <label htmlFor={name}>{label}</label>
      <div className="auth-input-wrap">
        <input
          id={name}
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={name === "password" ? "current-password" : "off"}
          required
        />
        <button
          type="button"
          className="auth-eye"
          onClick={() => setShow(!show)}
          aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
            {show && <line x1="3" y1="3" x2="21" y2="21" />}
          </svg>
        </button>
      </div>
    </div>
  );
}