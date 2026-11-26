import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) return <div style={{ padding: 24 }}>Đang tải...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (!/admin/i.test(user.role || "")) return <Navigate to="/" replace />;

  return children;
}