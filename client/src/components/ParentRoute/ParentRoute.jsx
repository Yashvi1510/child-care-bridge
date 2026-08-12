import React from "react";
import { Navigate, useLocation } from "react-router-dom";

const ParentRoute = ({ children }) => {
    const location = useLocation();

    const token =
        localStorage.getItem("ccb_token") ||
        localStorage.getItem("token");

    const userRaw =
        localStorage.getItem("ccb_user") ||
        localStorage.getItem("user");

    let user = null;
    try {
        user = userRaw ? JSON.parse(userRaw) : null;
    } catch {
        user = null;
    }

    if (!token || !user) {
        return (
            <Navigate
                to="/login"
                state={{
                    from: location.pathname,
                    message: "Please log in with your parent account to continue.",
                }}
                replace
            />
        );
    }

    const role = String(user.role || "").toLowerCase().trim();

    // Preserve role boundaries
    if (role === "doctor") {
        return <Navigate to="/doctor-dashboard" replace />;
    }
    if (role === "therapist") {
        return <Navigate to="/therapist-dashboard" replace />;
    }
    // Admins are permitted to view and inspect parent dashboard functionality

    return children;
};

export default ParentRoute;
