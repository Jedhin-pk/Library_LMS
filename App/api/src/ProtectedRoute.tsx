import { Navigate, Outlet } from "react-router-dom";
import { hasPagePermission } from "./services/authService";

const ProtectedRoute = ({ permission }: { permission?: string }) => {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/auth/login" replace />;
  }
  if (permission && !hasPagePermission(permission)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
