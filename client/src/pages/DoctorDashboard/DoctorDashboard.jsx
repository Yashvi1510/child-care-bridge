import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    FaUserMd,
    FaStethoscope,
    FaSpinner,
    FaExclamationCircle,
    FaBars,
} from "react-icons/fa";

import doctorService from "../../services/doctorService";
import DoctorSidebar from "./DoctorSidebar";
import DoctorOverview from "./DoctorOverview";
import DoctorVerification from "./DoctorVerification";
import DoctorAppointments from "./DoctorAppointments";
import DoctorPatients from "./DoctorPatients";
import DoctorSchedule from "./DoctorSchedule";
import DoctorProfile from "./DoctorProfile";

import "./DoctorDashboard.css";

const DoctorDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [user, setUser] = useState(null);
    const [doctor, setDoctor] = useState(null);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem("ccb_token") || localStorage.getItem("token");
        const storedUser = localStorage.getItem("ccb_user") || localStorage.getItem("user");

        if (!token || !storedUser) {
            navigate("/login");
            return;
        }

        try {
            const parsed = JSON.parse(storedUser);
            if (parsed.role !== "doctor") {
                setError("Access denied. Doctor privileges are required to view this dashboard.");
                navigate("/login");
                return;
            }
            setUser(parsed);
            loadDashboardData();
        } catch (err) {
            console.error("Doctor auth error:", err);
            localStorage.removeItem("ccb_token");
            localStorage.removeItem("ccb_user");
            navigate("/login");
        }
    }, [navigate]);

    const loadDashboardData = async () => {
        try {
            setLoading(true);
            setError("");

            const [statsRes, profileRes] = await Promise.all([
                doctorService.getDashboardStats().catch((e) => {
                    console.warn("Stats fetch fallback:", e);
                    return { success: false };
                }),
                doctorService.getProfile().catch((e) => {
                    console.warn("Profile fetch fallback:", e);
                    return { success: false };
                }),
            ]);

            if (statsRes.success) {
                setStats(statsRes.stats);
                if (statsRes.doctor) setDoctor(statsRes.doctor);
            }

            if (profileRes.success) {
                if (profileRes.doctor) setDoctor(profileRes.doctor);
                if (profileRes.user) {
                    setUser((prev) => ({ ...prev, ...profileRes.user }));
                }
            }
        } catch (err) {
            console.error("Load doctor dashboard data error:", err);
            setError("Unable to connect to the CareBridge medical server.");
        } finally {
            setLoading(false);
        }
    };

    if (loading && !user) {
        return (
            <div className="doctor-dashboard-loading">
                <FaSpinner className="spin" />
                <p>Loading Doctor Dashboard...</p>
            </div>
        );
    }

    if (error && !user) {
        return (
            <div className="doctor-dashboard-loading">
                <FaExclamationCircle style={{ color: "#ef4444", fontSize: "2rem" }} />
                <p>{error}</p>
            </div>
        );
    }

    const currentPath = location.pathname;

    return (
        <div className="doctor-dashboard">
            {/* Mobile Backdrop Overlay */}
            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <DoctorSidebar
                user={user}
                doctor={doctor}
                verificationStatus={stats?.verificationStatus || user?.verificationStatus}
                stats={stats}
                sidebarOpen={sidebarOpen}
                onCloseSidebar={() => setSidebarOpen(false)}
            />

            <main className="doctor-main">
                {/* Header Row */}
                <header className="doctor-header">
                    <div className="header-left-col">
                        <button
                            className="mobile-hamburger-btn"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open navigation menu"
                        >
                            <FaBars />
                        </button>
                        <div className="header-title-wrap">
                            <p className="doctor-welcome">CAREBRIDGE CLINICAL PORTAL</p>
                            <h1>Dr. {doctor?.name || user?.name || "Practitioner"}</h1>
                            <p className="doctor-subtitle">
                                Specialization: {doctor?.specialization || "Pediatric Healthcare"} • {doctor?.qualification || "Medical Practitioner"}
                            </p>
                        </div>
                    </div>

                    <div className="doctor-profile-badge">
                        <div className="doctor-profile-icon">
                            {doctor?.profileImage ? (
                                <img src={doctor.profileImage} alt={doctor.name} />
                            ) : (
                                <FaStethoscope />
                            )}
                        </div>
                        <div className="badge-text-wrap">
                            <strong>Dr. {doctor?.name || user?.name}</strong>
                            <span>Pediatric Medicine</span>
                        </div>
                    </div>
                </header>

                {/* Sub-view Rendering Based on Path */}
                {currentPath === "/doctor-dashboard/verification" && (
                    <DoctorVerification
                        user={user}
                        onVerificationUpdated={loadDashboardData}
                    />
                )}

                {currentPath === "/doctor-dashboard/appointments" && (
                    <DoctorAppointments />
                )}

                {(currentPath === "/doctor-dashboard/patients" ||
                    currentPath === "/doctor-dashboard/children") && (
                    <DoctorPatients />
                )}

                {currentPath === "/doctor-dashboard/schedule" && (
                    <DoctorSchedule />
                )}

                {currentPath === "/doctor-dashboard/profile" && (
                    <DoctorProfile onProfileUpdated={loadDashboardData} />
                )}

                {currentPath === "/doctor-dashboard" && (
                    <DoctorOverview
                        stats={stats}
                        doctor={doctor}
                        user={user}
                        onNavigateTab={navigate}
                    />
                )}
            </main>
        </div>
    );
};

export default DoctorDashboard;