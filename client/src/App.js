import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminRoute from "./components/AdminRouter";

function App() {
  return (
    <Routes>
      {/* Trang chủ tạm thời, người làm trang chủ sẽ thay sau */}
      <Route path="/" element={<div style={{ color: "white", padding: 24 }}>Trang chủ</div>} />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Trang admin: chỉ tài khoản admin vào được */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <div style={{ color: "white", padding: 24 }}>Trang Admin (sẽ làm tiếp)</div>
          </AdminRoute>
        }
      />
    </Routes>
  );
}

export default App;