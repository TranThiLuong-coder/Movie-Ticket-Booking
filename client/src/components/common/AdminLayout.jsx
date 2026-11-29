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
    <div className="adm-page">
      <header className="adm-header">
        <Link to="/admin" className="adm-brand">BHC.CINE</Link>

        <nav className="adm-nav">
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              className={({ isActive }) => `adm-nav-link ${isActive ? "is-active" : ""}`}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <AccountMenu
          label="Admin"
          className="adm-admin-btn"
          items={[
            { label: "Về trang chủ", to: "/" },
            { label: "Đăng xuất", onClick: onLogout, danger: true },
          ]}
        />
      </header>

      <main className="adm-main">
        <Outlet />
      </main>

      <footer className="adm-footer">© 2026 BHC Cinema. Thiết kế ý tưởng.</footer>
    </div>
  );
}