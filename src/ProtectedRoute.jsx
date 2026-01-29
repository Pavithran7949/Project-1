import { Navigate } from "react-router-dom";
import { getRoleFromToken } from "./services/Auth";

export default function ProtectedRoute({ children, allowedRole }) {
    const token = localStorage.getItem("token");

    if (!token) {
        return <Navigate to="/" replace />;
    }

    let role = null;

    try {
        role = getRoleFromToken(token);
    } catch {
        localStorage.clear();
        return <Navigate to="/" replace />;
    }

    if (allowedRole && role !== allowedRole) {
        return <Navigate to="/unauthorized" replace />;
    }

    return children;
}
