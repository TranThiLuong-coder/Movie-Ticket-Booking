import { NavLink, Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import AccountMenu from "./AccountMenu";
import "../../pages/admin/Admin.css";

const NAV = [
  { to: "/admin", label: "Doanh thu", end: true },
  { to: "/admin/movies", label: "Quản lý phim" },
  { to: "/admin/showtimes", label: "Quản lý suất chiếu" },
  { to: "/admin/rooms", label: "Quản lý rạp" },
  { to: "/admin/vouchers", label: "Quản lý voucher" },
];

export default function AdminLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="ad-page">
      <header className="ad-header">
        <Link to="/admin" className="ad-brand">BHC.CINE</Link>

        <nav className="ad-nav">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => `ad-nav-link ${isActive ? "is-active" : ""}`}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <AccountMenu
          label="Admin"
          className="ad-admin-btn"
          items={[
            { label: "Về trang chủ", to: "/" },
            { label: "Đăng xuất", onClick: onLogout, danger: true },
          ]}
        />
      </header>

      <main className="ad-main">
        <Outlet />
      </main>

      <footer className="ad-footer">© 2026 BHC Cinema. Thiết kế ý tưởng.</footer>
    </div>
  );
}