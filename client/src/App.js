import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Schedules from "./components/Schedules";
import MovieDetail from "./components/MovieDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import AdminRoute from "./components/AdminRouter";
import ProtectedRoute from "./components/common/ProtectedRoute";
import AdminLayout from "./components/AdminLayout";
import { Routes, Route, Link } from "react-router-dom";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Profile from "./pages/auth/Profile";
import AdminRoute from "./components/common/AdminRouter";
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminLayout from "./components/common/AdminLayout";
import RevenueStats from "./pages/admin/RevenueStats";
import MovieManager from "./pages/admin/MovieManager";
import ShowtimeManager from "./pages/admin/ShowtimeManager";
import RoomManager from "./pages/admin/RoomManager";
import { useAuth } from "./context/AuthContext";
import SeatSelection from "./pages/booking/SeatSelection";
import Checkout from "./pages/booking/Checkout";
import Confirmation from "./pages/booking/Confirmation";

function Home() {
  const { user } = useAuth();
  return (
    <div style={{ color: "black", padding: 24, background: "#f3f4f6", minHeight: "100vh" }}>
      <h2 style={{ fontSize: 24, fontWeight: "bold" }}>Trang chủ BHC.CINE</h2>
      {user ? (
        <p>
          Xin chào {user.name || user.username} ({user.role}) —{" "}
          <Link to="/profile">Tài khoản</Link>
          {/admin/i.test(user.role || "") && <> · <Link to="/admin">Quản trị</Link></>}
        </p>
      ) : (
        <p><Link to="/login">Đăng nhập</Link></p>
      )}

      {/* Nút test nhanh cho thành viên 3 */}
      <div style={{ marginTop: 20, padding: 16, background: "white", borderRadius: 8, border: "1px solid #ddd", maxWidth: 400 }}>
        <p style={{ fontWeight: "bold", marginBottom: 8 }}>Kiểm tra tính năng Đặt Vé (TV3):</p>
        <Link 
          to="/booking/seats" 
          style={{ display: "inline-block", background: "#06b6d4", color: "black", padding: "8px 16px", borderRadius: 6, fontWeight: "bold", textDecoration: "none" }}
        >
          🎟️ Bấm vào đây để Chọn Ghế & Đặt Vé
        </Link>
      </div>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/schedules" element={<Schedules />} />
      <Route path="/movies/:id" element={<MovieDetail />} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />


      {/* Khu vực đặt vé của Thành viên 3 */}
      <Route path="/booking/seats" element={<SeatSelection />} />
      <Route path="/booking/checkout" element={<Checkout />} />
      <Route path="/booking/confirmation" element={<Confirmation />} />

      {/* Khu vực admin: 4 tab là route con của /admin */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<RevenueStats />} />
        <Route path="movies" element={<MovieManager />} />
        <Route path="showtimes" element={<ShowtimeManager />} />
        <Route path="rooms" element={<RoomManager />} />
      </Route>
    </Routes>
  );
}

export default App;