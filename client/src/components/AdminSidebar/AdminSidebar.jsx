
import React from "react";
import {
    Link,
    useLocation,
    useNavigate,
} from "react-router-dom";

import {
    FaHome,
    FaUsers,
    FaUserCheck,
    FaCalendarCheck,
    FaShoppingCart,
    FaChild,
    FaRobot,
    FaBoxOpen,
    FaHeart,
    FaChartBar,
    FaSignOutAlt,
    FaTags,
    FaDatabase,
    FaCreditCard,
    FaFileInvoice,
    FaBookOpen,
    FaComments,
    FaBuilding,
    FaStore,
    FaCommentsDollar,
    FaBell,
    FaPercent,
    FaBullhorn,
    FaChartLine,
    FaLifeRing,
    FaHistory,
    FaUserCog,
    FaKey,
    FaCog,
    FaMapMarkerAlt,
} from "react-icons/fa";

import logo from "../../assets/images/child-care-bridge-logo.png";

function AdminSidebar() {
    const location = useLocation();
    const navigate = useNavigate();

    // =====================================================
    // LOGOUT
    // =====================================================

    const handleLogout = () => {
        localStorage.removeItem("ccb_token");
        localStorage.removeItem("ccb_user");

        // Fallback keys
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
    };

    // =====================================================
    // ACTIVE ROUTE
    // =====================================================

    const isActive = (path) => {
        // Dashboard should only be active on exact path
        if (path === "/admin-dashboard") {
            return location.pathname === "/admin-dashboard";
        }

        // Other admin pages
        return (
            location.pathname === path ||
            location.pathname.startsWith(`${path}/`)
        );
    };

    // =====================================================
    // SIDEBAR NAVIGATION
    // =====================================================

    const navigationItems = [
        {
            path: "/admin-dashboard",
            label: "Dashboard",
            icon: <FaHome />,
        },

        // ==================================================
        // USER MANAGEMENT
        // ==================================================

        {
            path: "/admin/users",
            label: "User Management",
            icon: <FaUsers />,
        },

        {
            path: "/admin/parents",
            label: "Parents",
            icon: <FaUsers />,
        },

        {
            path: "/admin/children",
            label: "Children",
            icon: <FaChild />,
        },

        // ==================================================
        // PROFESSIONAL MANAGEMENT
        // ==================================================

       
        {
            path: "/admin/verification",
            label: "Verification",
            icon: <FaUserCheck />,
        },

        // ==================================================
        // PRODUCT MANAGEMENT
        // ==================================================

        {
            path: "/admin/categories",
            label: "Categories",
            icon: <FaTags />,
        },

        

        {
            path: "/admin/ai-products",
            label: "AI Product Approval",
            icon: <FaRobot />,
            special: true,
        },

        {
            path: "/admin/inventory",
            label: "Inventory",
            icon: <FaDatabase />,
        },

        // ==================================================
        // ORDER & PAYMENT MANAGEMENT
        // ==================================================

        {
            path: "/admin/orders",
            label: "Orders",
            icon: <FaShoppingCart />,
        },

        {
            path: "/admin/payments",
            label: "Payments",
            icon: <FaCreditCard />,
        },

        {
            path: "/admin/invoices",
            label: "Invoices",
            icon: <FaFileInvoice />,
        },

        // ==================================================
        // APPOINTMENTS
        // ==================================================

        {
            path: "/admin/appointments",
            label: "Appointments",
            icon: <FaCalendarCheck />,
        },

        // ==================================================
        // CONTENT & COMMUNITY
        // ==================================================

        {
            path: "/admin/learning",
            label: "Learning Center",
            icon: <FaBookOpen />,
        },

        {
            path: "/admin/community",
            label: "Community",
            icon: <FaComments />,
        },

        {
            path: "/admin/donations",
            label: "Donations",
            icon: <FaHeart />,
        },

        {
            path: "/admin/ngos",
            label: "NGOs",
            icon: <FaBuilding />,
        },

        {
            path: "/admin/used-marketplace",
            label: "Used Marketplace",
            icon: <FaStore />,
        },

        {
            path: "/admin/reviews",
            label: "Reviews",
            icon: <FaCommentsDollar />,
        },

        // ==================================================
        // COMMUNICATION
        // ==================================================

        {
            path: "/admin/notifications",
            label: "Notifications",
            icon: <FaBell />,
        },

        {
            path: "/admin/coupons",
            label: "Coupons & Offers",
            icon: <FaPercent />,
        },

        {
            path: "/admin/banners",
            label: "Banners",
            icon: <FaBullhorn />,
        },

        // ==================================================
        // ANALYTICS & REPORTS
        // ==================================================

        

        {
            path: "/admin/reports",
            label: "Reports & Analytics",
            icon: <FaChartBar />,
        },

        // ==================================================
        // SYSTEM
        // ==================================================

        {
            path: "/admin/support",
            label: "Support",
            icon: <FaLifeRing />,
        },

        {
            path: "/admin/audit-logs",
            label: "Audit Logs",
            icon: <FaHistory />,
        },

        {
            path: "/admin/admin-users",
            label: "Admin Users",
            icon: <FaUserCog />,
        },

        {
            path: "/admin/permissions",
            label: "Permissions",
            icon: <FaKey />,
        },

        {
            path: "/admin/locations",
            label: "Locations",
            icon: <FaMapMarkerAlt />,
        },

        {
            path: "/admin/settings",
            label: "Settings",
            icon: <FaCog />,
        },
    ];

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <aside className="admin-sidebar">

            {/* =================================================
                LOGO
            ================================================= */}

            <div className="admin-logo">

                <div className="admin-logo-image-wrapper">
                    <img
                        src={logo}
                        alt="CareBridge AI Logo"
                        className="admin-logo-image"
                    />
                </div>

                <div className="admin-logo-text">

                    <h2>
                        CareBridge
                    </h2>

                    <span>
                        Admin Panel
                    </span>

                </div>

            </div>

            {/* =================================================
                NAVIGATION
            ================================================= */}

            <nav
                className="admin-nav"
                aria-label="Admin navigation"
            >

                {navigationItems.map((item) => {

                    const active = isActive(item.path);

                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`
                                admin-nav-item
                                ${item.special ? "ai-product-link" : ""}
                                ${active ? "active" : ""}
                            `}
                            aria-current={
                                active
                                    ? "page"
                                    : undefined
                            }
                        >

                            <span className="admin-nav-icon">
                                {item.icon}
                            </span>

                            <span className="admin-nav-label">
                                {item.label}
                            </span>

                            {item.special && (
                                <span className="admin-ai-badge">
                                    AI
                                </span>
                            )}

                        </Link>
                    );
                })}

            </nav>

            {/* =================================================
                SIDEBAR BOTTOM
            ================================================= */}

            <div className="admin-sidebar-bottom">

                <button
                    type="button"
                    className="admin-logout-btn"
                    onClick={handleLogout}
                    title="Logout"
                >

                    <FaSignOutAlt />

                    <span>
                        Logout
                    </span>

                </button>

            </div>

        </aside>
    );
}

export default AdminSidebar;

