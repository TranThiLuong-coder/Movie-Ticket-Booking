import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AccountMenu from "./AccountMenu";
import "../../pages/auth/Profile.css";

// Header dùng cho các trang của người dùng (Trang Chủ / Lịch Chiếu / Tài khoản)
export default function UserHeader() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  const items = [
    { label: "Tài khoản của tôi", to: "/profile" },
    ...(/admin/i.test(user?.role || "") ? [{ label: "Trang quản trị", to: "/admin" }] : []),
    { label: "Đăng xuất", onClick: onLogout, danger: true },
  ];

  return (
    <header className="uh">
      <Link to="/" className="uh-brand">
        <span className="uh-logo">BHC.CINE</span>
        <span className="uh-tagline">A better place for the big screen.</span>
      </Link>
      <nav className="uh-nav">
        <Link to="/" className="uh-pill">Trang Chủ</Link>
        <Link to="/showtimes" className="uh-pill">Lịch Chiếu</Link>
        {user ? (
          <AccountMenu label="Tài khoản" items={items} className="uh-pill uh-pill--primary" />
        ) : (
          <Link to="/login" className="uh-pill uh-pill--primary">Đăng nhập</Link>
        )}
      </nav>
    </header>
  );
}