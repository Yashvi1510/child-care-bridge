import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    FaHome,
    FaCalendarAlt,
    FaUserShield,
    FaChild,
    FaClock,
    FaUserMd,
    FaSignOutAlt,
    FaCheckCircle,
    FaExclamationTriangle,
    FaHourglassHalf,
    FaStethoscope,
    FaTimes,
    FaLock,
} from "react-icons/fa";
import logo from "../../assets/images/child-care-bridge-logo.png";

const DoctorSidebar = ({
    user,
    doctor,
    verificationStatus,
    stats,
    sidebarOpen,
    onCloseSidebar,
}) => {
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem("ccb_token");
        localStorage.removeItem("ccb_user");
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
    };

    const handleNavClick = () => {
        if (onCloseSidebar) {
            onCloseSidebar();
        }
    };

    const isActive = (path) => {
        if (path === "/doctor-dashboard") {
            return location.pathname === "/doctor-dashboard";
        }
        return location.pathname.startsWith(path);
    };

    const status = verificationStatus || user?.verificationStatus || "pending";
    const doctorName = doctor?.name || user?.name || "Doctor";
    const doctorSpecialization = doctor?.specialization || "Pediatric Healthcare";

    return (
        <aside className={`doctor-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
            {/* Pinned Top Area: Brand & Practitioner Profile */}
            <div className="sidebar-top-section">
                {/* Brand Header */}
                <div className="doctor-brand">
                    <div className="brand-logo-wrap">
                        <div className="brand-logo-ring">
                            <img src={logo} alt="CareBridge Logo" className="doctor-brand-logo" />
                        </div>
                        <div className="doctor-brand-text">
                            <h2>CareBridge AI</h2>
                            <span>Doctor Portal</span>
                        </div>
                    </div>

                    {/* Mobile Close Button */}
                    <button
                        className="mobile-close-btn"
                        onClick={onCloseSidebar}
                        aria-label="Close navigation"
                    >
                        <FaTimes />
                    </button>
                </div>

                {/* Practitioner Profile Mini Card */}
                <div className="sidebar-practitioner-card">
                    <div className="practitioner-avatar-mini">
                        {doctor?.profileImage ? (
                            <img src={doctor.profileImage} alt={doctorName} />
                        ) : (
                            <FaStethoscope />
                        )}
                    </div>
                    <div className="practitioner-meta-mini">
                        <strong>Dr. {doctorName}</strong>
                        <span>{doctorSpecialization}</span>
                    </div>
                </div>

                {/* Live Verification Status Pill */}
                <div className={`doctor-status-badge status-${status}`}>
                    <span className="status-indicator-dot" />
                    {status === "verified" && (
                        <>
                            <FaCheckCircle className="status-ico" />
                            <span>Verified Doctor</span>
                        </>
                    )}
                    {status === "pending" && (
                        <>
                            <FaHourglassHalf className="status-ico" />
                            <span>Verification Pending</span>
                        </>
                    )}
                    {status === "rejected" && (
                        <>
                            <FaExclamationTriangle className="status-ico" />
                            <span>Action Required</span>
                        </>
                    )}
                </div>
            </div>

            {/* Scrollable Navigation Area */}
            <div className="sidebar-nav-scroll">
                <nav className="doctor-nav">
                    <div className="nav-section-label">MAIN MENU</div>

                    <Link
                        to="/doctor-dashboard"
                        className={`doctor-nav-item ${isActive("/doctor-dashboard") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaHome />
                        </div>
                        <span>Dashboard Overview</span>
                    </Link>

                    <div className="nav-section-label">CLINICAL PRACTICE</div>

                    <Link
                        to="/doctor-dashboard/appointments"
                        className={`doctor-nav-item ${isActive("/doctor-dashboard/appointments") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaCalendarAlt />
                        </div>
                        <span>Appointments</span>
                        {stats?.pendingAppointments > 0 && (
                            <span className="nav-counter-pill">{stats.pendingAppointments}</span>
                        )}
                    </Link>

                    <Link
                        to="/doctor-dashboard/patients"
                        className={`doctor-nav-item ${isActive("/doctor-dashboard/patients") || isActive("/doctor-dashboard/children") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaChild />
                        </div>
                        <span>Patients & Children</span>
                    </Link>

                    <Link
                        to="/doctor-dashboard/schedule"
                        className={`doctor-nav-item ${isActive("/doctor-dashboard/schedule") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaClock />
                        </div>
                        <span>My Schedule & Fees</span>
                    </Link>

                    <div className="nav-section-label">CREDENTIALS & PROFILE</div>

                    <Link
                        to="/doctor-dashboard/verification"
                        className={`doctor-nav-item ${isActive("/doctor-dashboard/verification") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaUserShield />
                        </div>
                        <span>Proof & Verification</span>
                        {status !== "verified" && <span className="nav-alert-dot" />}
                    </Link>

                    <Link
                        to="/doctor-dashboard/profile"
                        className={`doctor-nav-item ${isActive("/doctor-dashboard/profile") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaUserMd />
                        </div>
                        <span>Doctor Profile</span>
                    </Link>
                </nav>
            </div>

            {/* Pinned Bottom Area: Logout & Security Badge */}
            <div className="sidebar-bottom-actions">
                <button
                    className="doctor-logout"
                    onClick={handleLogout}
                    title="Sign out of doctor portal"
                >
                    <FaSignOutAlt />
                    <span>Logout</span>
                </button>
                <div className="sidebar-security-badge">
                    <FaLock />
                    <span>CareBridge Clinical Secure</span>
                </div>
            </div>
        </aside>
    );
};

export default DoctorSidebar;
