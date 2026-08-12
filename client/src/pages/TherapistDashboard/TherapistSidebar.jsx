import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    FaHome,
    FaCalendarAlt,
    FaUserShield,
    FaChild,
    FaClipboardList,
    FaNotesMedical,
    FaChartLine,
    FaBoxOpen,
    FaClock,
    FaUserMd,
    FaSignOutAlt,
    FaCheckCircle,
    FaExclamationTriangle,
    FaHourglassHalf,
    FaTimes,
    FaHandsHelping,
    FaLock,
} from "react-icons/fa";
import logo from "../../assets/images/child-care-bridge-logo.png";

const TherapistSidebar = ({
    user,
    therapist,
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
        if (path === "/therapist-dashboard") {
            return location.pathname === "/therapist-dashboard";
        }
        return location.pathname.startsWith(path);
    };

    const status = verificationStatus || user?.verificationStatus || "pending";
    const therapistName = therapist?.name || user?.name || "Therapist";
    const specialization = therapist?.specialization || "Child Development Therapy";

    return (
        <aside className={`therapist-sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
            {/* Pinned Top Area: Brand & Practitioner Profile */}
            <div className="sidebar-top-section">
                {/* Brand Header */}
                <div className="therapist-brand">
                    <div className="brand-logo-wrap">
                        <div className="brand-logo-ring">
                            <img src={logo} alt="CareBridge AI" className="therapist-brand-logo" />
                        </div>
                        <div className="therapist-brand-text">
                            <h2>CareBridge AI</h2>
                            <span>Therapist Portal</span>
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
                        {therapist?.profileImage ? (
                            <img src={therapist.profileImage} alt={therapistName} />
                        ) : (
                            <FaHandsHelping />
                        )}
                    </div>
                    <div className="practitioner-meta-mini">
                        <strong>{therapistName}</strong>
                        <span>{specialization}</span>
                    </div>
                </div>

                {/* Live Verification Status Pill */}
                <div className={`therapist-status-badge status-${status}`}>
                    <span className="status-indicator-dot" />
                    {status === "verified" && (
                        <>
                            <FaCheckCircle className="status-ico" />
                            <span>Verified Therapist</span>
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
                <nav className="therapist-nav">
                    <div className="nav-section-label">MAIN MENU</div>

                    <Link
                        to="/therapist-dashboard"
                        className={`therapist-nav-item ${isActive("/therapist-dashboard") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaHome />
                        </div>
                        <span>Dashboard Overview</span>
                    </Link>

                    <div className="nav-section-label">CLINICAL CARE</div>

                    <Link
                        to="/therapist-dashboard/appointments"
                        className={`therapist-nav-item ${isActive("/therapist-dashboard/appointments") || isActive("/therapist-dashboard/requests") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaCalendarAlt />
                        </div>
                        <span>Appointments & Sessions</span>
                        {stats?.pendingAppointments > 0 && (
                            <span className="nav-counter-pill">{stats.pendingAppointments}</span>
                        )}
                    </Link>

                    <Link
                        to="/therapist-dashboard/children"
                        className={`therapist-nav-item ${isActive("/therapist-dashboard/children") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaChild />
                        </div>
                        <span>Clients & Children</span>
                    </Link>

                    <Link
                        to="/therapist-dashboard/therapy-plans"
                        className={`therapist-nav-item ${isActive("/therapist-dashboard/therapy-plans") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaClipboardList />
                        </div>
                        <span>Therapy Plans</span>
                    </Link>

                    <Link
                        to="/therapist-dashboard/sessions"
                        className={`therapist-nav-item ${isActive("/therapist-dashboard/sessions") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaNotesMedical />
                        </div>
                        <span>Session Records</span>
                    </Link>

                    <Link
                        to="/therapist-dashboard/progress"
                        className={`therapist-nav-item ${isActive("/therapist-dashboard/progress") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaChartLine />
                        </div>
                        <span>Progress Tracker</span>
                    </Link>

                    <div className="nav-section-label">PRACTICE & TOOLS</div>

                    <Link
                        to="/therapist-dashboard/products"
                        className={`therapist-nav-item ${isActive("/therapist-dashboard/products") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaBoxOpen />
                        </div>
                        <span>Therapy Products</span>
                    </Link>

                    <Link
                        to="/therapist-dashboard/schedule"
                        className={`therapist-nav-item ${isActive("/therapist-dashboard/schedule") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaClock />
                        </div>
                        <span>My Schedule</span>
                    </Link>

                    <div className="nav-section-label">CREDENTIALS & PROFILE</div>

                    <Link
                        to="/therapist-dashboard/verification"
                        className={`therapist-nav-item ${isActive("/therapist-dashboard/verification") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaUserShield />
                        </div>
                        <span>Proof & Verification</span>
                        {status !== "verified" && <span className="nav-alert-dot" />}
                    </Link>

                    <Link
                        to="/therapist-dashboard/profile"
                        className={`therapist-nav-item ${isActive("/therapist-dashboard/profile") ? "active" : ""}`}
                        onClick={handleNavClick}
                    >
                        <div className="nav-item-icon">
                            <FaUserMd />
                        </div>
                        <span>Therapist Profile</span>
                    </Link>
                </nav>
            </div>

            {/* Pinned Bottom Area: Logout & Security Badge */}
            <div className="sidebar-bottom-actions">
                <button
                    className="therapist-logout"
                    onClick={handleLogout}
                    title="Sign out of therapist portal"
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

export default TherapistSidebar;
