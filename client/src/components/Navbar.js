import { Link, NavLink } from "react-router-dom";

const navItemClass = ({ isActive }) =>
  `rounded-full px-4 py-2 text-xs font-medium transition sm:text-sm ${
    isActive
      ? "bg-[#ff7347] font-semibold text-white shadow-sm shadow-[#ff7347]/30"
      : "bg-[#1a2226] text-slate-300 hover:bg-white/10 hover:text-white"
  }`;

const Navbar = () => {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0f1417]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 md:px-6">
        {/* Brand + Slogan */}
        <Link to="/" className="flex items-baseline gap-2.5">
          <span className="text-lg font-extrabold tracking-tight text-white sm:text-xl">
            BHC.CINE
          </span>
          <span className="hidden text-xs text-slate-400 sm:inline">
            A better place for the big screen.
          </span>
        </Link>

        {/* Điều hướng chính */}
        <nav aria-label="Điều hướng chính" className="flex items-center gap-2 sm:gap-2.5">
            <NavLink to="/" end className={navItemClass}>
                Trang Chủ
            </NavLink>
            <NavLink to="/schedules" className={navItemClass}>
                Lịch Chiếu
            </NavLink>
            <NavLink to="/account" className={navItemClass}>
                Tài khoản
            </NavLink>
            </nav>
        </div>
        </header>
    );
};

export default Navbar;