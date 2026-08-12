import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
    FaUserMd,
    FaStethoscope,
    FaSpinner,
    FaExclamationCircle,
    FaHandsHelping,
    FaBars,
} from "react-icons/fa";

import therapistService from "../../services/therapistService";
import TherapistSidebar from "./TherapistSidebar";
import TherapistOverview from "./TherapistOverview";
import TherapistVerification from "./TherapistVerification";
import TherapistAppointments from "./TherapistAppointments";
import TherapistChildren from "./TherapistChildren";
import TherapistTherapyPlans from "./TherapistTherapyPlans";
import TherapistSessionRecords from "./TherapistSessionRecords";
import TherapistProgress from "./TherapistProgress";
import TherapistProducts from "./TherapistProducts";
import TherapistSchedule from "./TherapistSchedule";
import TherapistProfile from "./TherapistProfile";

import "./TherapistDashboard.css";

const TherapistDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [user, setUser] = useState(null);
    const [therapist, setTherapist] = useState(null);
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
            if (parsed.role !== "therapist") {
                setError("Access denied. Therapist privileges are required to view this portal.");
                navigate("/login");
                return;
            }
            setUser(parsed);
            loadDashboardData();
        } catch (err) {
            console.error("Therapist auth error:", err);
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
                therapistService.getDashboardStats().catch((e) => {
                    console.warn("Stats fetch fallback:", e);
                    return { success: false };
                }),
                therapistService.getProfile().catch((e) => {
                    console.warn("Profile fetch fallback:", e);
                    return { success: false };
                }),
            ]);

            if (statsRes.success) {
                setStats(statsRes.stats);
            }

            if (profileRes.success) {
                if (profileRes.profile) setTherapist(profileRes.profile);
                if (profileRes.user) {
                    setUser((prev) => ({ ...prev, ...profileRes.user }));
                }
            }
        } catch (err) {
            console.error("Load therapist dashboard data error:", err);
            setError("Unable to connect to the CareBridge clinical server.");
        } finally {
            setLoading(false);
        }
    };

    if (loading && !user) {
        return (
            <div className="therapist-dashboard-loading">
                <FaSpinner className="spin" />
                <p>Loading Therapist Portal...</p>
            </div>
        );
    }

    if (error && !user) {
        return (
            <div className="therapist-dashboard-loading">
                <FaExclamationCircle style={{ color: "#ef4444", fontSize: "2rem" }} />
                <p>{error}</p>
            </div>
        );
    }

    const currentPath = location.pathname;

    return (
        <div className="therapist-dashboard">
            {/* Mobile Sidebar Backdrop Overlay */}
            {sidebarOpen && (
                <div
                    className="sidebar-overlay"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            <TherapistSidebar
                user={user}
                therapist={therapist}
                verificationStatus={stats?.verificationStatus || user?.verificationStatus}
                stats={stats}
                sidebarOpen={sidebarOpen}
                onCloseSidebar={() => setSidebarOpen(false)}
            />

            <main className="therapist-main">
                {/* Header Row */}
                <header className="therapist-header">
                    <div className="header-left-col">
                        <button
                            className="mobile-hamburger-btn"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open navigation menu"
                        >
                            <FaBars />
                        </button>
                        <div className="header-title-wrap">
                            <p className="therapist-welcome">CAREBRIDGE THERAPEUTIC PORTAL</p>
                            <h1>{therapist?.name || user?.name || "Therapist"}</h1>
                            <p className="therapist-subtitle">
                                Specialization: {therapist?.specialization || "Speech & Child Development"} • {therapist?.qualification || "Clinical Practitioner"}
                            </p>
                        </div>
                    </div>

                    <div className="therapist-profile-badge">
                        <div className="therapist-profile-icon">
                            {therapist?.profileImage ? (
                                <img src={therapist.profileImage} alt={therapist.name} />
                            ) : (
                                <FaHandsHelping />
                            )}
                        </div>
                        <div className="badge-text-wrap">
                            <strong>{therapist?.name || user?.name}</strong>
                            <span>{therapist?.specialization || "Therapist"}</span>
                        </div>
                    </div>
                </header>

                {/* Sub-view Rendering Based on Path */}
                {currentPath === "/therapist-dashboard/verification" && (
                    <TherapistVerification
                        user={user}
                        onVerificationUpdated={loadDashboardData}
                    />
                )}

                {(currentPath === "/therapist-dashboard/appointments" ||
                    currentPath === "/therapist-dashboard/requests") && (
                    <TherapistAppointments />
                )}

                {currentPath === "/therapist-dashboard/children" && (
                    <TherapistChildren />
                )}

                {currentPath === "/therapist-dashboard/therapy-plans" && (
                    <TherapistTherapyPlans />
                )}

                {currentPath === "/therapist-dashboard/sessions" && (
                    <TherapistSessionRecords />
                )}

                {currentPath === "/therapist-dashboard/progress" && (
                    <TherapistProgress />
                )}

                {currentPath === "/therapist-dashboard/products" && (
                    <TherapistProducts />
                )}

                {currentPath === "/therapist-dashboard/schedule" && (
                    <TherapistSchedule />
                )}

                {currentPath === "/therapist-dashboard/profile" && (
                    <TherapistProfile onProfileUpdated={loadDashboardData} />
                )}

                {currentPath === "/therapist-dashboard" && (
                    <TherapistOverview
                        stats={stats}
                        therapist={therapist}
                        user={user}
                        onNavigateTab={navigate}
                    />
                )}
            </main>
        </div>
    );
};

export default TherapistDashboard;