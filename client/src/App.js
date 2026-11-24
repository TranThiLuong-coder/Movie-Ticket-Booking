import { Routes, Route, Link } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import AdminRoute from "./components/AdminRouter";
import ProtectedRoute from "./components/ProtectedRouter";
import AdminLayout from "./components/AdminLayout";
import RevenueStats from "./pages/admin/RevenueStats";
import MovieManager from "./pages/admin/MovieManager";
import ShowtimeManager from "./pages/admin/ShowtimeManager";
import RoomManager from "./pages/admin/RoomManager";
import { useAuth } from "./context/AuthContext";

// Trang chủ tạm thời, người làm trang chủ sẽ thay thế
function Home() {
  const { user } = useAuth();
  return (
    <div style={{ color: "black", padding: 24 }}>
      <h2>Trang chủ</h2>
      {user ? (
        <p>
          Xin chào {user.name || user.username} ({user.role}) —{" "}
          <Link to="/profile">Tài khoản</Link>
          {/admin/i.test(user.role || "") && <> · <Link to="/admin">Quản trị</Link></>}
        </p>
      ) : (
        <p><Link to="/login">Đăng nhập</Link></p>
      )}
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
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