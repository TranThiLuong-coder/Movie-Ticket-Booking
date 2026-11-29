import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Home from "./components/Home";
import Schedules from "./components/Schedules";
import MovieDetail from "./components/MovieDetail";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Profile from "./pages/auth/Profile";
import AdminRoute from "./components/common/AdminRouter";
import ProtectedRoute from "./components/common/ProtectedRoute";
import AdminLayout from "./components/common/AdminLayout";
import RevenueStats from "./pages/admin/RevenueStats";
import MovieManager from "./pages/admin/MovieManager";
import ShowtimeManager from "./pages/admin/ShowtimeManager";
import RoomManager from "./pages/admin/RoomManager";
import VoucherManager from "./pages/admin/VoucherManager";
import Navbar from "./components/common/Navbar";
import SeatSelection from './pages/booking/SeatSelection';
import Checkout from './pages/booking/Checkout';
import Confirmation from './pages/booking/Confirmation';
import NotFound from './pages/NotFound';

function App() {
  const { pathname } = useLocation();
  const hideNavbar =
    pathname.startsWith("/admin") ||
    pathname === "/login" ||
    pathname === "/register";
  return (
    <>
      {!hideNavbar && <Navbar />}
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
          <Route path="vouchers" element={<VoucherManager />} />
        </Route>

        <Route path="/booking/confirmation" element={<Confirmation />} />
        <Route path="/booking/:showtimeId/checkout" element={<Checkout />} />
        <Route path="/booking/:showtimeId/seats" element={<SeatSelection />} />
        <Route path="/booking/:showtimeId" element={<SeatSelection />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;