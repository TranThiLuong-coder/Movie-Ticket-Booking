import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const ProtectedRoute = ({ children, redirectTo = "/login" }) => {
    const { user, loading } = useAuth() || {};

    if (loading) {
        return (
        <div className="min-h-screen bg-[#0e1316] text-gray-300 flex items-center justify-center">
            Đang kiểm tra đăng nhập...
        </div>
        );
    }

    if (!user) {
        return <Navigate to={redirectTo} replace />;
    }

    return children ? children : <Outlet />;
};

export default ProtectedRoute;