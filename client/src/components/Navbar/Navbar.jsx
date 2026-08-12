import React, { useEffect, useState } from "react";
import {
    Link,
    NavLink,
    useLocation,
    useNavigate,
} from "react-router-dom";

import {
    FaBars,
    FaTimes,
    FaChevronDown,
    FaShoppingCart,
    FaUserCircle,
    FaSignOutAlt,
    FaUser,
    FaRobot,
    FaUserMd,
    FaUserNurse,
    FaBookOpen,
    FaChartLine,
    FaCalendarCheck,
    FaChild,
} from "react-icons/fa";

import logo from "../../assets/images/child-care-bridge-logo.png";
import { getImageUrl } from "../../utils/imageUrl";
import api from "../../services/api";

import "./Navbar.css";

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isServicesOpen, setIsServicesOpen] = useState(false);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);

    /*
    =====================================================
    LOAD AUTHENTICATION DATA
    =====================================================
    */

    const loadAuthData = async () => {
        const token =
            localStorage.getItem("ccb_token") ||
            localStorage.getItem("token");

        const storedUser =
            localStorage.getItem("ccb_user") ||
            localStorage.getItem("user");

        let parsedUser = null;

        if (storedUser) {
            try {
                parsedUser = JSON.parse(storedUser);
            } catch (error) {
                console.error(
                    "Unable to parse stored user:",
                    error
                );
            }
        }

        setIsLoggedIn(Boolean(token));
        setUser(parsedUser);

        // Fetch fresh profile from backend if user is authenticated
        if (token) {
            try {
                const response = await api.get("/profile");
                if (response.data?.success && response.data?.user) {
                    const freshUser = response.data.user;
                    setUser(freshUser);
                    localStorage.setItem("ccb_user", JSON.stringify(freshUser));
                    localStorage.setItem("user", JSON.stringify(freshUser));
                }
            } catch (err) {
                // Ignore silent background refresh failure
            }
        }
    };

    /*
    =====================================================
    INITIAL AUTH CHECK
    =====================================================
    */

    useEffect(() => {
        loadAuthData();
    }, [location.pathname]);

    useEffect(() => {
        const handleProfileUpdated = () => {
            loadAuthData();
        };
        window.addEventListener("userProfileUpdated", handleProfileUpdated);
        return () =>
            window.removeEventListener("userProfileUpdated", handleProfileUpdated);
    }, []);

    /*
    =====================================================
    CLOSE DROPDOWNS WHEN ROUTE CHANGES
    =====================================================
    */

    useEffect(() => {
        setIsMenuOpen(false);
        setIsServicesOpen(false);
        setIsProfileOpen(false);
    }, [location.pathname]);

    /*
    =====================================================
    CLOSE DROPDOWNS WHEN CLICKING OUTSIDE
    =====================================================
    */

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                !event.target.closest(
                    ".ccb-navbar-services"
                )
            ) {
                setIsServicesOpen(false);
            }

            if (
                !event.target.closest(
                    ".ccb-navbar-profile"
                )
            ) {
                setIsProfileOpen(false);
            }
        };

        document.addEventListener(
            "click",
            handleOutsideClick
        );

        return () => {
            document.removeEventListener(
                "click",
                handleOutsideClick
            );
        };
    }, []);

    /*
    =====================================================
    AUTHENTICATED ACTION
    =====================================================
    
    Public pages can be viewed without login.
    Functional/personal actions require login.
    */

    const requireLogin = (path) => {
        if (!isLoggedIn) {
            navigate("/login", {
                state: {
                    from: path,
                    message:
                        "Please login to continue.",
                },
            });

            return;
        }

        navigate(path);
    };

    /*
    =====================================================
    LOGOUT
    =====================================================
    */

    const handleLogout = () => {
        localStorage.removeItem("ccb_token");
        localStorage.removeItem("ccb_user");

        // Remove old fallback keys as well.
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);
        setIsLoggedIn(false);

        setIsMenuOpen(false);
        setIsServicesOpen(false);
        setIsProfileOpen(false);

        navigate("/login");
    };

    /*
    =====================================================
    USER DISPLAY NAME
    =====================================================
    */

    const getUserName = () => {
        if (!user) {
            return "Account";
        }

        return (
            user.name ||
            user.fullName ||
            user.username ||
            "Account"
        );
    };

    /*
    =====================================================
    USER ROLE
    =====================================================
    */

    const getUserRole = () => {
        if (!user?.role) {
            return "User";
        }

        const role =
            String(user.role).toLowerCase();

        return (
            role.charAt(0).toUpperCase() +
            role.slice(1)
        );
    };

    /*
    =====================================================
    ACTIVE NAV LINK
    =====================================================
    */

    const navLinkClass = ({ isActive }) =>
        `ccb-nav-link ${isActive ? "ccb-nav-link-active" : ""
        }`;

    /*
    =====================================================
    SERVICES
    =====================================================
    */

    const serviceItems = [
        {
            label: "AI Child Support",
            icon: <FaRobot />,
            path: "/parent-dashboard/ai-screening",
            protected: true,
        },
        {
            label: "Find Therapists",
            icon: <FaUserNurse />,
            path: "/parent-dashboard/therapists",
            protected: true,
        },
        {
            label: "Find Doctors",
            icon: <FaUserMd />,
            path: "/parent-dashboard/doctors",
            protected: true,
        },
        {
            label: "Learning Center",
            icon: <FaBookOpen />,
            path: "/learning",
            protected: false,
        },
        {
            label: "Child Progress",
            icon: <FaChartLine />,
            path: "/progress",
            protected: true,
        },
        {
            label: "Appointments",
            icon: <FaCalendarCheck />,
            path: "/parent-dashboard/appointments",
            protected: true,
        },
    ];

    /*
    =====================================================
    RENDER
    =====================================================
    */

    return (
        <header className="ccb-navbar">
            <div className="ccb-navbar-container">

                {/* =====================================
                    LOGO
                ===================================== */}

                <Link
                    to="/"
                    className="ccb-navbar-brand"
                    aria-label="CareBridge AI Home"
                >
                    <img
                        src={logo}
                        alt="CareBridge AI"
                        className="ccb-navbar-logo"
                    />

                    <div className="ccb-brand-text">
                        <span className="ccb-brand-name">
                            CareBridge AI
                        </span>

                        <span className="ccb-brand-tagline">
                            Connecting Every Child to Better Care
                        </span>
                    </div>
                </Link>

                {/* =====================================
                    DESKTOP NAVIGATION
                ===================================== */}

                <nav
                    className={`ccb-navbar-menu ${isMenuOpen
                            ? "ccb-navbar-menu-open"
                            : ""
                        }`}
                >
                    <NavLink
                        to="/"
                        className={navLinkClass}
                    >
                        Home
                    </NavLink>




                    {/* ================================
                        SHOP
                    ================================= */}

                    <NavLink
                        to="/products"
                        className={navLinkClass}
                    >
                        Shop
                    </NavLink>
                    <NavLink
                        to="/Doctor"
                        className={navLinkClass}
                    >
                        Doctor
                    </NavLink>
                    <NavLink
                        to="/Therapists"
                        className={navLinkClass}
                    >
                        Therapists
                    </NavLink>

                    <NavLink
                        to="/about"
                        className={navLinkClass}
                    >
                        About
                    </NavLink>

                    <NavLink
                        to="/learning"
                        className={navLinkClass}
                    >
                        Learning
                    </NavLink>

                    <NavLink
                        to="/community"
                        className={navLinkClass}
                    >
                        Community
                    </NavLink>
                    {/* ================================
                        SERVICES DROPDOWN
                    ================================= */}

                    <div className="ccb-navbar-services">
                        <button
                            type="button"
                            className={`ccb-nav-link ccb-services-button ${location.pathname.startsWith(
                                "/parent-dashboard"
                            ) ||
                                    location.pathname ===
                                    "/progress"
                                    ? "ccb-nav-link-active"
                                    : ""
                                }`}
                            onClick={(event) => {
                                event.stopPropagation();

                                setIsServicesOpen(
                                    (previous) =>
                                        !previous
                                );

                                setIsProfileOpen(false);
                            }}
                            aria-expanded={
                                isServicesOpen
                            }
                        >
                            <span>Services</span>

                            <FaChevronDown
                                className={
                                    isServicesOpen
                                        ? "ccb-chevron-open"
                                        : ""
                                }
                            />
                        </button>

                        {isServicesOpen && (
                            <div className="ccb-services-dropdown">
                                <div className="ccb-dropdown-heading">
                                    <span>
                                        CareBridge Services
                                    </span>

                                    <small>
                                        Support for every child
                                    </small>
                                </div>

                                {serviceItems.map(
                                    (item) => (
                                        <button
                                            key={
                                                item.path
                                            }
                                            type="button"
                                            className="ccb-service-item"
                                            onClick={() => {
                                                setIsServicesOpen(
                                                    false
                                                );

                                                if (
                                                    item.protected
                                                ) {
                                                    requireLogin(
                                                        item.path
                                                    );
                                                } else {
                                                    navigate(
                                                        item.path
                                                    );
                                                }
                                            }}
                                        >
                                            <span className="ccb-service-icon">
                                                {item.icon}
                                            </span>

                                            <span className="ccb-service-content">
                                                <strong>
                                                    {
                                                        item.label
                                                    }
                                                </strong>

                                                {item.protected && (
                                                    <small>
                                                        Login required
                                                    </small>
                                                )}
                                            </span>
                                        </button>
                                    )
                                )}
                            </div>
                        )}
                    </div>

                </nav>


                {/* =====================================
                    RIGHT SIDE ACTIONS
                ===================================== */}

                <div className="ccb-navbar-actions">

                    {/* ================================
                        CART
                    ================================= */}

                    <button
                        type="button"
                        className="ccb-cart-button"
                        onClick={() =>
                            requireLogin(
                                "/parent-dashboard/cart"
                            )
                        }
                        aria-label="Shopping cart"
                        title={
                            isLoggedIn
                                ? "Cart"
                                : "Login required"
                        }
                    >
                        <FaShoppingCart />

                        <span className="ccb-cart-label">
                            Cart
                        </span>
                    </button>

                    {/* ================================
                        AUTHENTICATED PROFILE
                    ================================= */}

                    {isLoggedIn ? (
                        <div className="ccb-navbar-profile">
                            <button
                                type="button"
                                className="ccb-profile-button"
                                onClick={(
                                    event
                                ) => {
                                    event.stopPropagation();

                                    setIsProfileOpen(
                                        (
                                            previous
                                        ) =>
                                            !previous
                                    );

                                    setIsServicesOpen(
                                        false
                                    );
                                }}
                                aria-expanded={
                                    isProfileOpen
                                }
                            >
                                {user?.profileImage ? (
                                    <img
                                        src={getImageUrl(user.profileImage)}
                                        alt={getUserName()}
                                        className="ccb-profile-btn-avatar"
                                    />
                                ) : (
                                    <FaUserCircle />
                                )}

                                <span className="ccb-profile-name">
                                    {getUserName()}
                                </span>

                                <FaChevronDown
                                    className={
                                        isProfileOpen
                                            ? "ccb-chevron-open"
                                            : ""
                                    }
                                />
                            </button>

                            {isProfileOpen && (
                                <div className="ccb-profile-dropdown">
                                    <div className="ccb-profile-header">
                                        <div className="ccb-profile-avatar">
                                            {user?.profileImage ? (
                                                <img
                                                    src={getImageUrl(user.profileImage)}
                                                    alt={getUserName()}
                                                    className="ccb-profile-dropdown-avatar"
                                                />
                                            ) : (
                                                <FaUser />
                                            )}
                                        </div>

                                        <div>
                                            <strong>
                                                {
                                                    getUserName()
                                                }
                                            </strong>

                                            <small>
                                                {
                                                    getUserRole()
                                                }
                                            </small>
                                        </div>
                                    </div>

                                    <div className="ccb-profile-divider" />

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setIsProfileOpen(
                                                false
                                            );

                                            if (
                                                user?.role?.toLowerCase() ===
                                                "admin"
                                            ) {
                                                navigate(
                                                    "/admin-dashboard"
                                                );
                                            } else if (
                                                user?.role?.toLowerCase() ===
                                                "therapist"
                                            ) {
                                                navigate(
                                                    "/therapist-dashboard"
                                                );
                                            } else if (
                                                user?.role?.toLowerCase() ===
                                                "doctor"
                                            ) {
                                                navigate(
                                                    "/doctor-dashboard"
                                                );
                                            } else {
                                                navigate(
                                                    "/parent-dashboard"
                                                );
                                            }
                                        }}
                                        className="ccb-profile-menu-item"
                                    >
                                        <FaUser />
                                        <span>
                                            Dashboard
                                        </span>
                                    </button>

                                    {user?.role?.toLowerCase() ===
                                        "parent" && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsProfileOpen(
                                                            false
                                                        );
                                                        requireLogin(
                                                            "/parent-dashboard/profile"
                                                        );
                                                    }}
                                                    className="ccb-profile-menu-item"
                                                >
                                                    <FaUser />
                                                    <span>
                                                        My Profile
                                                    </span>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsProfileOpen(
                                                            false
                                                        );
                                                        requireLogin(
                                                            "/children/new"
                                                        );
                                                    }}
                                                    className="ccb-profile-menu-item"
                                                >
                                                    <FaChild />
                                                    <span>
                                                        Add Child
                                                    </span>
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setIsProfileOpen(
                                                            false
                                                        );
                                                        requireLogin(
                                                            "/parent-dashboard/appointments"
                                                        );
                                                    }}
                                                    className="ccb-profile-menu-item"
                                                >
                                                    <FaCalendarCheck />
                                                    <span>
                                                        Appointments
                                                    </span>
                                                </button>
                                            </>
                                        )}

                                    <div className="ccb-profile-divider" />

                                    <button
                                        type="button"
                                        className="ccb-profile-menu-item ccb-logout-item"
                                        onClick={
                                            handleLogout
                                        }
                                    >
                                        <FaSignOutAlt />
                                        <span>
                                            Logout
                                        </span>
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        /* ============================
                           LOGGED OUT
                        ============================= */

                        <div className="ccb-auth-buttons">
                            <Link
                                to="/login"
                                className="ccb-login-button"
                            >
                                Login
                            </Link>

                            <Link
                                to="/register"
                                className="ccb-register-button"
                            >
                                Get Started
                            </Link>
                        </div>
                    )}

                    {/* =================================
                        MOBILE MENU BUTTON
                    ================================== */}

                    <button
                        type="button"
                        className="ccb-mobile-menu-button"
                        onClick={() =>
                            setIsMenuOpen(
                                (previous) =>
                                    !previous
                            )
                        }
                        aria-label={
                            isMenuOpen
                                ? "Close menu"
                                : "Open menu"
                        }
                        aria-expanded={
                            isMenuOpen
                        }
                    >
                        {isMenuOpen ? (
                            <FaTimes />
                        ) : (
                            <FaBars />
                        )}
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Navbar;