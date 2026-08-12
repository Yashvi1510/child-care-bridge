import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";
import {
    FaArrowLeft,
    FaTachometerAlt,
    FaUser,
    FaEnvelope,
    FaPhone,
    FaLanguage,
    FaCalendarAlt,
    FaChild,
    FaShoppingCart,
    FaCalendarCheck,
    FaChartLine,
    FaRobot,
    FaComments,
    FaHeart,
    FaBoxOpen,
    FaHistory,
    FaEdit,
    FaUserCheck,
    FaUserTimes,
    FaTrash,
    FaSpinner,
    FaExclamationTriangle,
    FaCheckCircle,
    FaClock,
    FaTimesCircle,
    FaMoneyBillWave,
    FaClipboardCheck,
    FaChevronDown,
    FaChevronUp,
} from "react-icons/fa";
import {
    useNavigate,
    useParams,
} from "react-router-dom";

import "./AdminParentDetails.css";
import { getImageUrl } from "../../utils/imageUrl";

const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

function AdminParentDetails() {
    const navigate = useNavigate();
    const { id } = useParams();

    // =====================================================
    // STATE
    // =====================================================

    const [parent, setParent] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [activeTab, setActiveTab] =
        useState("overview");

    const [expandedActivity, setExpandedActivity] =
        useState(null);

    const [actionLoading, setActionLoading] =
        useState(false);

    // =====================================================
    // AUTH
    // =====================================================

    const getToken = () => {
        return (
            localStorage.getItem("ccb_token") ||
            localStorage.getItem("token")
        );
    };

    // =====================================================
    // API REQUEST
    // =====================================================

    const apiRequest = async (
        endpoint,
        options = {}
    ) => {
        const token = getToken();

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                ...options,
                headers: {
                    "Content-Type":
                        "application/json",
                    ...(token
                        ? {
                              Authorization: `Bearer ${token}`,
                          }
                        : {}),
                    ...(options.headers || {}),
                },
            }
        );

        let data = {};

        try {
            data = await response.json();
        } catch {
            data = {};
        }

        if (!response.ok) {
            throw new Error(
                data.message ||
                    data.error ||
                    "Something went wrong."
            );
        }

        return data;
    };

    // =====================================================
    // EXTRACT DATA
    // =====================================================

    const extractParent = (data) => {
        if (!data) {
            return null;
        }

        if (data.parent) {
            return data.parent;
        }

        if (data.data) {
            return data.data;
        }

        return data;
    };

    // =====================================================
    // LOAD PARENT
    // =====================================================

    const fetchParent = useCallback(
        async () => {
            if (!id) {
                setError(
                    "Parent ID is missing."
                );

                setLoading(false);

                return;
            }

            try {
                setLoading(true);

                setError("");

                const data =
                    await apiRequest(
                        `/admin/parents/${id}`
                    );

                const parentData =
                    extractParent(data);

                if (!parentData) {
                    throw new Error(
                        "Parent information was not found."
                    );
                }

                setParent(parentData);
            } catch (err) {
                console.error(
                    "FETCH PARENT DETAILS ERROR:",
                    err
                );

                setError(
                    err.message ||
                        "Unable to load parent details."
                );
            } finally {
                setLoading(false);
            }
        },
        [id]
    );

    useEffect(() => {
        fetchParent();
    }, [fetchParent]);

    // =====================================================
    // NORMALIZED DATA
    // =====================================================

    const children = useMemo(() => {
        return Array.isArray(parent?.children)
            ? parent.children
            : [];
    }, [parent]);

    const orders = useMemo(() => {
        return Array.isArray(parent?.orders)
            ? parent.orders
            : [];
    }, [parent]);

    const appointments = useMemo(() => {
        return Array.isArray(
            parent?.appointments
        )
            ? parent.appointments
            : [];
    }, [parent]);

    const progress = useMemo(() => {
        return Array.isArray(parent?.progress)
            ? parent.progress
            : [];
    }, [parent]);

    const screenings = useMemo(() => {
        return Array.isArray(
            parent?.screenings
        )
            ? parent.screenings
            : [];
    }, [parent]);

    const community = useMemo(() => {
        return Array.isArray(
            parent?.community
        )
            ? parent.community
            : [];
    }, [parent]);

    const donations = useMemo(() => {
        return Array.isArray(
            parent?.donations
        )
            ? parent.donations
            : [];
    }, [parent]);

    const activity = useMemo(() => {
        return Array.isArray(
            parent?.activity
        )
            ? parent.activity
            : [];
    }, [parent]);

    const cartItems = useMemo(() => {
        return Array.isArray(
            parent?.cart?.items
        )
            ? parent.cart.items
            : [];
    }, [parent]);

    // =====================================================
    // STATISTICS
    // =====================================================

    const statistics = useMemo(() => {
        const backendStats =
            parent?.statistics || {};

        return {
            children:
                backendStats.children ??
                children.length,

            orders:
                backendStats.orders ??
                orders.length,

            appointments:
                backendStats.appointments ??
                appointments.length,

            progress:
                backendStats.progress ??
                progress.length,

            screenings:
                backendStats.screenings ??
                screenings.length,

            community:
                backendStats.community ??
                community.length,

            donations:
                backendStats.donations ??
                donations.length,

            cart:
                backendStats.cart ??
                cartItems.length,

            donationAmount:
                backendStats.totalDonationAmount ??
                parent?.totalDonationAmount ??
                0,

            orderValue:
                backendStats.totalOrderValue ??
                parent?.totalOrderValue ??
                0,
        };
    }, [
        parent,
        children,
        orders,
        appointments,
        progress,
        screenings,
        community,
        donations,
        cartItems,
    ]);

    // =====================================================
    // FORMAT DATE
    // =====================================================

    const formatDate = (date) => {
        if (!date) {
            return "—";
        }

        const parsedDate = new Date(date);

        if (
            Number.isNaN(
                parsedDate.getTime()
            )
        ) {
            return "—";
        }

        return parsedDate.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
            }
        );
    };

    const formatDateTime = (date) => {
        if (!date) {
            return "—";
        }

        const parsedDate = new Date(date);

        if (
            Number.isNaN(
                parsedDate.getTime()
            )
        ) {
            return "—";
        }

        return parsedDate.toLocaleString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            }
        );
    };

    // =====================================================
    // CURRENCY
    // =====================================================

    const formatCurrency = (amount) => {
        const value =
            Number(amount) || 0;

        return `₹${value.toLocaleString(
            "en-IN"
        )}`;
    };

    // =====================================================
    // LANGUAGE
    // =====================================================

    const getLanguageName = (language) => {
        const languages = {
            en: "English",
            hi: "Hindi",
            gu: "Gujarati",
        };

        return (
            languages[language] ||
            language ||
            "English"
        );
    };

    // =====================================================
    // STATUS CLASS
    // =====================================================

    const getStatusClass = (status) => {
        if (!status) {
            return "neutral";
        }

        const normalized =
            String(status)
                .toLowerCase()
                .replace(/[_\s]+/g, "-");

        if (
            [
                "completed",
                "delivered",
                "confirmed",
                "received",
                "allocated",
                "active",
                "achieved",
            ].includes(normalized)
        ) {
            return "success";
        }

        if (
            [
                "pending",
                "placed",
                "in-progress",
                "processing",
                "packed",
            ].includes(normalized)
        ) {
            return "warning";
        }

        if (
            [
                "cancelled",
                "canceled",
                "failed",
                "suspended",
                "rejected",
            ].includes(normalized)
        ) {
            return "danger";
        }

        return "neutral";
    };

    // =====================================================
    // STATUS ICON
    // =====================================================

    const getStatusIcon = (status) => {
        const normalized =
            String(status || "")
                .toLowerCase()
                .replace(/[_\s]+/g, "-");

        if (
            [
                "completed",
                "delivered",
                "confirmed",
                "received",
                "active",
                "achieved",
            ].includes(normalized)
        ) {
            return <FaCheckCircle />;
        }

        if (
            [
                "pending",
                "placed",
                "in-progress",
                "processing",
                "packed",
            ].includes(normalized)
        ) {
            return <FaClock />;
        }

        if (
            [
                "cancelled",
                "canceled",
                "failed",
                "rejected",
            ].includes(normalized)
        ) {
            return <FaTimesCircle />;
        }

        return null;
    };

    // =====================================================
    // UPDATE STATUS
    // =====================================================

    const handleStatusChange = async () => {
        if (!parent?._id && !parent?.id) {
            return;
        }

        const parentId =
            parent._id || parent.id;

        const isActive =
            parent.isActive !== false;

        const nextStatus = isActive
            ? "suspended"
            : "active";

        const confirmed =
            window.confirm(
                isActive
                    ? `Suspend ${parent.name}?`
                    : `Activate ${parent.name}?`
            );

        if (!confirmed) {
            return;
        }

        try {
            setActionLoading(true);

            await apiRequest(
                `/admin/parents/${parentId}/status`,
                {
                    method: "PATCH",
                    body: JSON.stringify({
                        status: nextStatus,
                    }),
                }
            );

            await fetchParent();
        } catch (err) {
            console.error(
                "UPDATE PARENT STATUS ERROR:",
                err
            );

            window.alert(
                err.message ||
                    "Unable to update status."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // =====================================================
    // DELETE
    // =====================================================

    const handleDelete = async () => {
        if (!parent?._id && !parent?.id) {
            return;
        }

        const parentId =
            parent._id || parent.id;

        const confirmed =
            window.confirm(
                `Are you sure you want to delete ${parent.name}?`
            );

        if (!confirmed) {
            return;
        }

        try {
            setActionLoading(true);

            await apiRequest(
                `/admin/parents/${parentId}`,
                {
                    method: "DELETE",
                }
            );

            navigate("/admin/parents");
        } catch (err) {
            console.error(
                "DELETE PARENT ERROR:",
                err
            );

            window.alert(
                err.message ||
                    "Unable to delete parent."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // =====================================================
    // CONTACT
    // =====================================================

    const handleContact = () => {
        if (!parent?.email) {
            window.alert(
                "This parent does not have an email address."
            );

            return;
        }

        window.location.href =
            `mailto:${parent.email}`;
    };

    // =====================================================
    // ACTIVITY TOGGLE
    // =====================================================

    const toggleActivity = (index) => {
        setExpandedActivity(
            (current) =>
                current === index
                    ? null
                    : index
        );
    };

    // =====================================================
    // TABS
    // =====================================================

    const tabs = [
        {
            id: "overview",
            label: "Overview",
            icon: <FaUser />,
        },
        {
            id: "children",
            label: "Children",
            icon: <FaChild />,
            count: children.length,
        },
        {
            id: "orders",
            label: "Orders",
            icon: <FaShoppingCart />,
            count: orders.length,
        },
        {
            id: "appointments",
            label: "Appointments",
            icon: <FaCalendarCheck />,
            count: appointments.length,
        },
        {
            id: "progress",
            label: "Progress",
            icon: <FaChartLine />,
            count: progress.length,
        },
        {
            id: "screenings",
            label: "AI Screening",
            icon: <FaRobot />,
            count: screenings.length,
        },
        {
            id: "community",
            label: "Community",
            icon: <FaComments />,
            count: community.length,
        },
        {
            id: "donations",
            label: "Donations",
            icon: <FaHeart />,
            count: donations.length,
        },
        {
            id: "activity",
            label: "Activity",
            icon: <FaHistory />,
            count: activity.length,
        },
    ];

    // =====================================================
    // LOADING
    // =====================================================

    if (loading) {
        return (
            <div className="admin-parent-details-page">

                <div className="admin-parent-details-loading">

                    <FaSpinner className="admin-parent-spinner" />

                    <h2>
                        Loading parent profile...
                    </h2>

                    <p>
                        Please wait while we load
                        the complete parent activity.
                    </p>

                </div>

            </div>
        );
    }

    // =====================================================
    // ERROR
    // =====================================================

    if (error || !parent) {
        return (
            <div className="admin-parent-details-page">

                <div className="admin-parent-details-error">

                    <div className="details-error-icon">
                        <FaExclamationTriangle />
                    </div>

                    <h2>
                        Unable to load parent
                    </h2>

                    <p>
                        {error ||
                            "Parent information could not be found."}
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            navigate(
                                "/admin/parents"
                            )
                        }
                    >
                        <FaArrowLeft />
                        Back to Parents
                    </button>

                </div>

            </div>
        );
    }

    const parentId =
        parent._id || parent.id;

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div className="admin-parent-details-page">

            {/* =================================================
                TOP BAR
            ================================================= */}

<div className="admin-parent-details-topbar">

    <div className="details-navigation-actions">

        <button
            type="button"
            className="details-back-btn"
            onClick={() =>
                navigate("/admin/parents")
            }
        >
            <FaArrowLeft />

            <span>
                Back to Parents
            </span>
        </button>

        <button
    type="button"
    className="details-dashboard-btn"
    onClick={() => navigate("/admin")}
>
    <FaTachometerAlt />

    <span>
        Back to Admin Dashboard
    </span>
</button>

    </div>

    <div className="details-top-actions">

                    <button
                        type="button"
                        className="details-edit-btn"
                        onClick={() =>
                            navigate(
                                `/admin/parents/${parentId}/edit`
                            )
                        }
                    >
                        <FaEdit />
                        Edit
                    </button>

                    <button
                        type="button"
                        className={
                            parent.isActive !==
                            false
                                ? "details-suspend-btn"
                                : "details-activate-btn"
                        }
                        onClick={
                            handleStatusChange
                        }
                        disabled={
                            actionLoading
                        }
                    >
                        {parent.isActive !==
                        false ? (
                            <>
                                <FaUserTimes />
                                Suspend
                            </>
                        ) : (
                            <>
                                <FaUserCheck />
                                Activate
                            </>
                        )}
                    </button>

                    <button
                        type="button"
                        className="details-edit-btn"
                        style={{
                            background: "#22c55e",
                            color: "#ffffff",
                            borderColor: "#22c55e",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            fontWeight: "600",
                        }}
                        onClick={() => navigate("/parent-dashboard")}
                        title="Open Parent Dashboard view"
                    >
                        <FaTachometerAlt />
                        Open Parent Dashboard
                    </button>

                    <button
                        type="button"
                        className="details-delete-btn"
                        onClick={
                            handleDelete
                        }
                        disabled={
                            actionLoading
                        }
                    >
                        <FaTrash />
                        Delete
                    </button>

                </div>

            </div>

            {/* =================================================
                PROFILE HERO
            ================================================= */}

            <section className="parent-profile-hero">

                <div className="parent-profile-main">

                    <div className="parent-large-avatar" style={{ overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                        {parent.profileImage ? (
                            <img
                                src={getImageUrl(parent.profileImage)}
                                alt={parent.name || "Parent"}
                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                onError={(e) => {
                                    e.target.style.display = "none";
                                    e.target.parentElement.innerText =
                                        parent.name?.charAt(0).toUpperCase() || "P";
                                }}
                            />
                        ) : (
                            parent.name?.charAt(0).toUpperCase() || "P"
                        )}
                    </div>

                    <div className="parent-profile-info">

                        <div className="parent-name-row">

                            <h1>
                                {parent.name ||
                                    "Unnamed Parent"}
                            </h1>

                            <span
                                className={`details-status-badge ${
                                    parent.isActive !==
                                    false
                                        ? "active"
                                        : "suspended"
                                }`}
                            >
                                <span />

                                {parent.isActive !==
                                false
                                    ? "Active"
                                    : "Suspended"}
                            </span>

                        </div>

                        <div className="parent-profile-contact">

                            <span>
                                <FaEnvelope />
                                {parent.email ||
                                    "No email"}
                            </span>

                            <span>
                                <FaPhone />
                                {parent.phone ||
                                    "No phone"}
                            </span>

                            <span>
                                <FaLanguage />
                                {getLanguageName(
                                    parent.language
                                )}
                            </span>

                            <span>
                                <FaCalendarAlt />
                                Registered{" "}
                                {formatDate(
                                    parent.createdAt
                                )}
                            </span>

                        </div>

                    </div>

                </div>

                <button
                    type="button"
                    className="parent-contact-btn"
                    onClick={
                        handleContact
                    }
                >
                    <FaEnvelope />
                    Contact Parent
                </button>

            </section>

            {/* =================================================
                QUICK STATISTICS
            ================================================= */}

            <section className="parent-details-stat-grid">

                <div className="details-stat-card">

                    <div className="details-stat-icon children">
                        <FaChild />
                    </div>

                    <div>
                        <span>
                            Children
                        </span>

                        <strong>
                            {
                                statistics.children
                            }
                        </strong>
                    </div>

                </div>

                <div className="details-stat-card">

                    <div className="details-stat-icon orders">
                        <FaShoppingCart />
                    </div>

                    <div>
                        <span>
                            Orders
                        </span>

                        <strong>
                            {statistics.orders}
                        </strong>
                    </div>

                </div>

                <div className="details-stat-card">

                    <div className="details-stat-icon appointments">
                        <FaCalendarCheck />
                    </div>

                    <div>
                        <span>
                            Appointments
                        </span>

                        <strong>
                            {
                                statistics.appointments
                            }
                        </strong>
                    </div>

                </div>

                <div className="details-stat-card">

                    <div className="details-stat-icon progress">
                        <FaChartLine />
                    </div>

                    <div>
                        <span>
                            Progress Records
                        </span>

                        <strong>
                            {
                                statistics.progress
                            }
                        </strong>
                    </div>

                </div>

                <div className="details-stat-card">

                    <div className="details-stat-icon screening">
                        <FaRobot />
                    </div>

                    <div>
                        <span>
                            AI Screenings
                        </span>

                        <strong>
                            {
                                statistics.screenings
                            }
                        </strong>
                    </div>

                </div>

                <div className="details-stat-card">

                    <div className="details-stat-icon donation">
                        <FaHeart />
                    </div>

                    <div>
                        <span>
                            Donations
                        </span>

                        <strong>
                            {
                                statistics.donations
                            }
                        </strong>
                    </div>

                </div>

            </section>

            {/* =================================================
                TABS
            ================================================= */}

            <div className="parent-details-tabs">

                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        className={
                            activeTab ===
                            tab.id
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            setActiveTab(
                                tab.id
                            )
                        }
                    >
                        {tab.icon}

                        <span>
                            {tab.label}
                        </span>

                        {typeof tab.count ===
                            "number" && (
                            <small>
                                {tab.count}
                            </small>
                        )}

                    </button>
                ))}

            </div>

            {/* =================================================
                TAB CONTENT
            ================================================= */}

            <main className="parent-details-content">

                {/* =================================================
                    OVERVIEW
                ================================================= */}

                {activeTab ===
                    "overview" && (
                    <div className="details-overview-grid">

                        <section className="details-content-card">

                            <div className="details-card-header">

                                <div>
                                    <h2>
                                        Parent
                                        Information
                                    </h2>

                                    <p>
                                        Registered
                                        account
                                        details
                                    </p>
                                </div>

                                <FaUser />
                            </div>

                            <div className="profile-information-grid">

                                <div>
                                    <span>
                                        Full Name
                                    </span>

                                    <strong>
                                        {parent.name ||
                                            "—"}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Email
                                    </span>

                                    <strong>
                                        {parent.email ||
                                            "—"}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Phone
                                    </span>

                                    <strong>
                                        {parent.phone ||
                                            "—"}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Language
                                    </span>

                                    <strong>
                                        {getLanguageName(
                                            parent.language
                                        )}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Registered
                                    </span>

                                    <strong>
                                        {formatDateTime(
                                            parent.createdAt
                                        )}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Last Login
                                    </span>

                                    <strong>
                                        {formatDateTime(
                                            parent.lastLogin
                                        )}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Account Status
                                    </span>

                                    <strong
                                        className={
                                            parent.isActive !==
                                            false
                                                ? "text-success"
                                                : "text-danger"
                                        }
                                    >
                                        {parent.isActive !==
                                        false
                                            ? "Active"
                                            : "Suspended"}
                                    </strong>
                                </div>

                                <div>
                                    <span>
                                        Parent ID
                                    </span>

                                    <strong className="break-id">
                                        {parentId}
                                    </strong>
                                </div>

                            </div>

                        </section>

                        <section className="details-content-card">

                            <div className="details-card-header">

                                <div>
                                    <h2>
                                        Financial
                                        Summary
                                    </h2>

                                    <p>
                                        Orders and
                                        donations
                                    </p>
                                </div>

                                <FaMoneyBillWave />

                            </div>

                            <div className="financial-summary">

                                <div className="financial-item">

                                    <span>
                                        Total Order
                                        Value
                                    </span>

                                    <strong>
                                        {formatCurrency(
                                            statistics.orderValue
                                        )}
                                    </strong>

                                </div>

                                <div className="financial-item">

                                    <span>
                                        Total Donations
                                    </span>

                                    <strong>
                                        {formatCurrency(
                                            statistics.donationAmount
                                        )}
                                    </strong>

                                </div>

                                <div className="financial-item">

                                    <span>
                                        Cart Products
                                    </span>

                                    <strong>
                                        {
                                            statistics.cart
                                        }
                                    </strong>

                                </div>

                                <div className="financial-item">

                                    <span>
                                        Saved Products
                                    </span>

                                    <strong>
                                        {parent.savedProductsAvailable
                                            ? (
                                                  parent
                                                      .savedProducts
                                                      ?.length ||
                                                  0
                                              )
                                            : "Not Available"}
                                    </strong>

                                </div>

                            </div>

                        </section>

                        <section className="details-content-card full-width">

                            <div className="details-card-header">

                                <div>
                                    <h2>
                                        Recent Activity
                                    </h2>

                                    <p>
                                        Latest parent
                                        account
                                        activity
                                    </p>
                                </div>

                                <FaHistory />

                            </div>

                            {activity.length ===
                            0 ? (
                                <div className="details-empty">
                                    <FaHistory />
                                    <p>
                                        No activity
                                        recorded yet.
                                    </p>
                                </div>
                            ) : (
                                <div className="recent-activity-list">

                                    {activity
                                        .slice(
                                            0,
                                            6
                                        )
                                        .map(
                                            (
                                                item,
                                                index
                                            ) => (
                                                <ActivityItem
                                                    key={
                                                        item._id ||
                                                        item.id ||
                                                        index
                                                    }
                                                    item={
                                                        item
                                                    }
                                                    index={
                                                        index
                                                    }
                                                    expanded={
                                                        expandedActivity ===
                                                        index
                                                    }
                                                    onToggle={
                                                        toggleActivity
                                                    }
                                                    formatDateTime={
                                                        formatDateTime
                                                    }
                                                />
                                            )
                                        )}

                                </div>
                            )}

                        </section>

                    </div>
                )}

                {/* =================================================
                    CHILDREN
                ================================================= */}

                {activeTab ===
                    "children" && (
                    <section className="details-content-card">

                        <DetailsSectionHeader
                            icon={<FaChild />}
                            title="Children"
                            description="Children registered under this parent"
                            count={
                                children.length
                            }
                        />

                        {children.length ===
                        0 ? (
                            <EmptyTab
                                icon={<FaChild />}
                                text="No children registered."
                            />
                        ) : (
                            <div className="children-grid">

                                {children.map(
                                    (
                                        child,
                                        index
                                    ) => (
                                        <div
                                            className="child-detail-card"
                                            key={
                                                child._id ||
                                                child.id ||
                                                index
                                            }
                                            onClick={() => {
                                                if (child._id || child.id) {
                                                    navigate(`/admin/children/${child._id || child.id}`);
                                                }
                                            }}
                                            style={{ cursor: "pointer" }}
                                            title="Click to view child profile"
                                        >

                                            <div className="child-card-avatar" style={{ overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                {child.profileImage ? (
                                                    <img
                                                        src={getImageUrl(child.profileImage)}
                                                        alt={child.name || "Child"}
                                                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                                        onError={(e) => {
                                                            e.target.style.display = "none";
                                                            e.target.parentElement.innerText =
                                                                child.name?.charAt(0).toUpperCase() || "C";
                                                        }}
                                                    />
                                                ) : (
                                                    child.name
                                                        ?.charAt(
                                                            0
                                                        )
                                                        .toUpperCase() ||
                                                    "C"
                                                )}
                                            </div>

                                            <div className="child-card-info">

                                                <h3>
                                                    {child.name ||
                                                        "Unnamed Child"}
                                                </h3>

                                                <p>
                                                    {child.gender ||
                                                        "Gender not specified"}
                                                </p>

                                                <div className="child-meta">

                                                    <span>
                                                        <FaCalendarAlt />
                                                        {child.dob
                                                            ? formatDate(
                                                                  child.dob
                                                              )
                                                            : "DOB not available"}
                                                    </span>

                                                    {child.bloodGroup && (
                                                        <span>
                                                            Blood:{" "}
                                                            {
                                                                child.bloodGroup
                                                            }
                                                        </span>
                                                    )}

                                                </div>

                                                {child.allergies && (
                                                    <div className="child-extra">

                                                        <strong>
                                                            Allergies:
                                                        </strong>

                                                        <span>
                                                            {
                                                                child.allergies
                                                            }
                                                        </span>

                                                    </div>
                                                )}

                                            </div>

                                        </div>
                                    )
                                )}

                            </div>
                        )}

                    </section>
                )}

                {/* =================================================
                    ORDERS
                ================================================= */}

                {activeTab ===
                    "orders" && (
                    <section className="details-content-card">

                        <DetailsSectionHeader
                            icon={<FaShoppingCart />}
                            title="Orders"
                            description="Orders placed by this parent"
                            count={
                                orders.length
                            }
                        />

                        {orders.length ===
                        0 ? (
                            <EmptyTab
                                icon={
                                    <FaShoppingCart />
                                }
                                text="No orders found."
                            />
                        ) : (
                            <div className="details-table-wrapper">

                                <table className="details-data-table">

                                    <thead>
                                        <tr>
                                            <th>
                                                Order
                                            </th>
                                            <th>
                                                Date
                                            </th>
                                            <th>
                                                Items
                                            </th>
                                            <th>
                                                Total
                                            </th>
                                            <th>
                                                Payment
                                            </th>
                                            <th>
                                                Status
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {orders.map(
                                            (
                                                order,
                                                index
                                            ) => (
                                                <tr
                                                    key={
                                                        order._id ||
                                                        order.id ||
                                                        index
                                                    }
                                                >

                                                    <td>
                                                        <strong>
                                                            {order.orderNumber ||
                                                                order.invoiceNumber ||
                                                                `Order #${
                                                                    index +
                                                                    1
                                                                }`}
                                                        </strong>
                                                    </td>

                                                    <td>
                                                        {formatDate(
                                                            order.createdAt
                                                        )}
                                                    </td>

                                                    <td>
                                                        {order.items
                                                            ?.length ||
                                                            0}
                                                    </td>

                                                    <td>
                                                        <strong>
                                                            {formatCurrency(
                                                                order.total ??
                                                                    order.totalAmount ??
                                                                    order.amount
                                                            )}
                                                        </strong>
                                                    </td>

                                                    <td>
                                                        {order.paymentMethod ||
                                                            "—"}
                                                    </td>

                                                    <td>
                                                        <StatusBadge
                                                            status={
                                                                order.status
                                                            }
                                                        />
                                                    </td>

                                                </tr>
                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>
                        )}

                    </section>
                )}

                {/* =================================================
                    APPOINTMENTS
                ================================================= */}

                {activeTab ===
                    "appointments" && (
                    <section className="details-content-card">

                        <DetailsSectionHeader
                            icon={
                                <FaCalendarCheck />
                            }
                            title="Appointments"
                            description="Therapy and doctor appointments"
                            count={
                                appointments.length
                            }
                        />

                        {appointments.length ===
                        0 ? (
                            <EmptyTab
                                icon={
                                    <FaCalendarCheck />
                                }
                                text="No appointments found."
                            />
                        ) : (
                            <div className="details-table-wrapper">

                                <table className="details-data-table">

                                    <thead>
                                        <tr>
                                            <th>
                                                Date
                                            </th>
                                            <th>
                                                Child
                                            </th>
                                            <th>
                                                Professional
                                            </th>
                                            <th>
                                                Type
                                            </th>
                                            <th>
                                                Mode
                                            </th>
                                            <th>
                                                Status
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {appointments.map(
                                            (
                                                appointment,
                                                index
                                            ) => (
                                                <tr
                                                    key={
                                                        appointment._id ||
                                                        appointment.id ||
                                                        index
                                                    }
                                                >

                                                    <td>
                                                        <strong>
                                                            {appointment.appointmentDate
                                                                ? formatDate(
                                                                      appointment.appointmentDate
                                                                  )
                                                                : "—"}
                                                        </strong>

                                                        {appointment.startTime && (
                                                            <small className="table-subtext">
                                                                {
                                                                    appointment.startTime
                                                                }
                                                            </small>
                                                        )}
                                                    </td>

                                                    <td>
                                                        {appointment.child
                                                            ?.name ||
                                                            "—"}
                                                    </td>

                                                    <td>
                                                        {appointment.therapist
                                                            ?.name ||
                                                            appointment.doctor
                                                                ?.name ||
                                                            "—"}
                                                    </td>

                                                    <td>
                                                        {appointment.professionalType ||
                                                            "—"}
                                                    </td>

                                                    <td>
                                                        {appointment.consultationMode ||
                                                            "—"}
                                                    </td>

                                                    <td>
                                                        <StatusBadge
                                                            status={
                                                                appointment.status
                                                            }
                                                        />
                                                    </td>

                                                </tr>
                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>
                        )}

                    </section>
                )}

                {/* =================================================
                    PROGRESS
                ================================================= */}

                {activeTab ===
                    "progress" && (
                    <section className="details-content-card">

                        <DetailsSectionHeader
                            icon={
                                <FaChartLine />
                            }
                            title="Progress Records"
                            description="Child development progress recorded by the parent"
                            count={
                                progress.length
                            }
                        />

                        {progress.length ===
                        0 ? (
                            <EmptyTab
                                icon={
                                    <FaChartLine />
                                }
                                text="No progress records found."
                            />
                        ) : (
                            <div className="progress-records-grid">

                                {progress.map(
                                    (
                                        record,
                                        index
                                    ) => (
                                        <div
                                            className="progress-record-card"
                                            key={
                                                record._id ||
                                                record.id ||
                                                index
                                            }
                                        >

                                            <div className="progress-record-top">

                                                <div>

                                                    <span className="progress-child-name">
                                                        {record.child
                                                            ?.name ||
                                                            "Child"}
                                                    </span>

                                                    <h3>
                                                        {record.category ||
                                                            "Development"}
                                                    </h3>

                                                </div>

                                                <strong>
                                                    {Number(
                                                        record.score ||
                                                            0
                                                    )}
                                                    %
                                                </strong>

                                            </div>

                                            <div className="progress-bar">

                                                <span
                                                    style={{
                                                        width: `${Math.min(
                                                            100,
                                                            Math.max(
                                                                0,
                                                                Number(
                                                                    record.score ||
                                                                        0
                                                                )
                                                            )
                                                        )}%`,
                                                    }}
                                                />

                                            </div>

                                            <div className="progress-record-meta">

                                                <span>
                                                    Previous:{" "}
                                                    {
                                                        record.previousScore
                                                    }
                                                    %
                                                </span>

                                                <span>
                                                    Activities:{" "}
                                                    {
                                                        record.activitiesCompleted ??
                                                            0
                                                    }
                                                </span>

                                                <span>
                                                    {formatDate(
                                                        record.recordedAt ||
                                                            record.createdAt
                                                    )}
                                                </span>

                                            </div>

                                            {record.notes && (
                                                <p className="progress-notes">
                                                    {
                                                        record.notes
                                                    }
                                                </p>
                                            )}

                                            {Array.isArray(
                                                record.milestones
                                            ) &&
                                                record
                                                    .milestones
                                                    .length >
                                                    0 && (
                                                    <div className="milestones-list">

                                                        <strong>
                                                            Milestones
                                                        </strong>

                                                        {record.milestones
                                                            .slice(
                                                                0,
                                                                4
                                                            )
                                                            .map(
                                                                (
                                                                    milestone,
                                                                    milestoneIndex
                                                                ) => (
                                                                    <div
                                                                        key={
                                                                            milestone._id ||
                                                                            milestoneIndex
                                                                        }
                                                                        className="milestone-row"
                                                                    >

                                                                        <span>
                                                                            {
                                                                                milestone.title
                                                                            }
                                                                        </span>

                                                                        <StatusBadge
                                                                            status={
                                                                                milestone.status
                                                                            }
                                                                        />

                                                                    </div>
                                                                )
                                                            )}

                                                    </div>
                                                )}

                                        </div>
                                    )
                                )}

                            </div>
                        )}

                    </section>
                )}

                {/* =================================================
                    AI SCREENINGS
                ================================================= */}

                {activeTab ===
                    "screenings" && (
                    <section className="details-content-card">

                        <DetailsSectionHeader
                            icon={<FaRobot />}
                            title="AI Screening History"
                            description="Educational AI screening records for this parent's children"
                            count={
                                screenings.length
                            }
                        />

                        <div className="screening-disclaimer">
                            <FaExclamationTriangle />

                            <span>
                                AI screening results are
                                educational guidance only
                                and are not medical
                                diagnoses.
                            </span>
                        </div>

                        {screenings.length ===
                        0 ? (
                            <EmptyTab
                                icon={<FaRobot />}
                                text="No AI screening records found."
                            />
                        ) : (
                            <div className="screening-list">

                                {screenings.map(
                                    (
                                        screening,
                                        index
                                    ) => (
                                        <div
                                            className="screening-card"
                                            key={
                                                screening._id ||
                                                screening.id ||
                                                index
                                            }
                                        >

                                            <div className="screening-card-icon">
                                                <FaRobot />
                                            </div>

                                            <div className="screening-card-content">

                                                <div className="screening-card-header">

                                                    <div>

                                                        <h3>
                                                            AI Screening
                                                        </h3>

                                                        <span>
                                                            Child:{" "}
                                                            {screening.child
                                                                ?.name ||
                                                                screening.childSnapshot
                                                                    ?.name ||
                                                                "—"}
                                                        </span>

                                                    </div>

                                                    <span className="screening-date">
                                                        {formatDateTime(
                                                            screening.createdAt
                                                        )}
                                                    </span>

                                                </div>

                                                {screening.aiResult
                                                    ?.overallLevel && (
                                                    <div className="screening-level">

                                                        <span>
                                                            Overall Level
                                                        </span>

                                                        <StatusBadge
                                                            status={
                                                                screening
                                                                    .aiResult
                                                                    .overallLevel
                                                            }
                                                        />

                                                    </div>
                                                )}

                                                {screening
                                                    .aiResult
                                                    ?.summary && (
                                                    <p>
                                                        {
                                                            screening
                                                                .aiResult
                                                                .summary
                                                        }
                                                    </p>
                                                )}

                                                {Array.isArray(
                                                    screening
                                                        .aiResult
                                                        ?.concerns
                                                ) &&
                                                    screening
                                                        .aiResult
                                                        .concerns
                                                        .length >
                                                        0 && (
                                                        <div className="screening-tags-section">

                                                            <strong>
                                                                Areas
                                                                for
                                                                Support
                                                            </strong>

                                                            <div className="screening-tags">

                                                                {screening.aiResult.concerns.map(
                                                                    (
                                                                        concern,
                                                                        concernIndex
                                                                    ) => (
                                                                        <span
                                                                            key={
                                                                                concernIndex
                                                                            }
                                                                        >
                                                                            {
                                                                                concern
                                                                            }
                                                                        </span>
                                                                    )
                                                                )}

                                                            </div>

                                                        </div>
                                                    )}

                                            </div>

                                        </div>
                                    )
                                )}

                            </div>
                        )}

                    </section>
                )}

                {/* =================================================
                    COMMUNITY
                ================================================= */}

                {activeTab ===
                    "community" && (
                    <section className="details-content-card">

                        <DetailsSectionHeader
                            icon={<FaComments />}
                            title="Community Activity"
                            description="Posts created by this parent"
                            count={
                                community.length
                            }
                        />

                        {community.length ===
                        0 ? (
                            <EmptyTab
                                icon={
                                    <FaComments />
                                }
                                text="No community activity found."
                            />
                        ) : (
                            <div className="community-list">

                                {community.map(
                                    (
                                        post,
                                        index
                                    ) => (
                                        <div
                                            className="community-card"
                                            key={
                                                post._id ||
                                                post.id ||
                                                index
                                            }
                                        >

                                            <div className="community-card-header">

                                                <div>
                                                    <h3>
                                                        {post.title ||
                                                            "Community Post"}
                                                    </h3>

                                                    <span>
                                                        {formatDateTime(
                                                            post.createdAt
                                                        )}
                                                    </span>
                                                </div>

                                                <span className="community-category">
                                                    {post.category ||
                                                        "General"}
                                                </span>

                                            </div>

                                            <p>
                                                {post.content ||
                                                    "No content."}
                                            </p>

                                            <div className="community-footer">
                                                <span>
                                                    Likes:{" "}
                                                    {
                                                        post.likes
                                                    }
                                                </span>
                                            </div>

                                        </div>
                                    )
                                )}

                            </div>
                        )}

                    </section>
                )}

                {/* =================================================
                    DONATIONS
                ================================================= */}

                {activeTab ===
                    "donations" && (
                    <section className="details-content-card">

                        <DetailsSectionHeader
                            icon={<FaHeart />}
                            title="Donations"
                            description="Donations submitted by this parent"
                            count={
                                donations.length
                            }
                        />

                        {donations.length ===
                        0 ? (
                            <EmptyTab
                                icon={<FaHeart />}
                                text="No donations found."
                            />
                        ) : (
                            <div className="details-table-wrapper">

                                <table className="details-data-table">

                                    <thead>
                                        <tr>
                                            <th>
                                                Date
                                            </th>
                                            <th>
                                                Type
                                            </th>
                                            <th>
                                                Amount
                                            </th>
                                            <th>
                                                Product
                                            </th>
                                            <th>
                                                Status
                                            </th>
                                        </tr>
                                    </thead>

                                    <tbody>

                                        {donations.map(
                                            (
                                                donation,
                                                index
                                            ) => (
                                                <tr
                                                    key={
                                                        donation._id ||
                                                        donation.id ||
                                                        index
                                                    }
                                                >

                                                    <td>
                                                        {formatDate(
                                                            donation.createdAt
                                                        )}
                                                    </td>

                                                    <td>
                                                        {donation.type ||
                                                            "—"}
                                                    </td>

                                                    <td>
                                                        <strong>
                                                            {donation.amount
                                                                ? formatCurrency(
                                                                      donation.amount
                                                                  )
                                                                : "—"}
                                                        </strong>
                                                    </td>

                                                    <td>
                                                        {donation.productName ||
                                                            "—"}
                                                    </td>

                                                    <td>
                                                        <StatusBadge
                                                            status={
                                                                donation.status
                                                            }
                                                        />
                                                    </td>

                                                </tr>
                                            )
                                        )}

                                    </tbody>

                                </table>

                            </div>
                        )}

                    </section>
                )}

                {/* =================================================
                    ACTIVITY
                ================================================= */}

                {activeTab ===
                    "activity" && (
                    <section className="details-content-card">

                        <DetailsSectionHeader
                            icon={<FaHistory />}
                            title="Complete Activity"
                            description="Combined activity history for this parent"
                            count={
                                activity.length
                            }
                        />

                        {activity.length ===
                        0 ? (
                            <EmptyTab
                                icon={<FaHistory />}
                                text="No activity records found."
                            />
                        ) : (
                            <div className="complete-activity-list">

                                {activity.map(
                                    (
                                        item,
                                        index
                                    ) => (
                                        <ActivityItem
                                            key={
                                                item._id ||
                                                item.id ||
                                                index
                                            }
                                            item={
                                                item
                                            }
                                            index={
                                                index
                                            }
                                            expanded={
                                                expandedActivity ===
                                                index
                                            }
                                            onToggle={
                                                toggleActivity
                                            }
                                            formatDateTime={
                                                formatDateTime
                                            }
                                        />
                                    )
                                )}

                            </div>
                        )}

                    </section>
                )}

                {/* =================================================
                    CART
                ================================================= */}

                {activeTab ===
                    "overview" &&
                    cartItems.length >
                        0 && (
                        <section className="details-content-card full-width">

                            <DetailsSectionHeader
                                icon={
                                    <FaBoxOpen />
                                }
                                title="Current Cart"
                                description="Products currently in the parent's cart"
                                count={
                                    cartItems.length
                                }
                            />

                            <div className="cart-products-list">

                                {cartItems.map(
                                    (
                                        item,
                                        index
                                    ) => (
                                        <div
                                            className="cart-product-item"
                                            key={
                                                item._id ||
                                                item.product?._id ||
                                                index
                                            }
                                        >

                                            <div className="cart-product-image">

                                                {item
                                                    .product
                                                    ?.images?.[0] ? (
                                                    <img
                                                        src={
                                                            item
                                                                .product
                                                                .images[0]
                                                        }
                                                        alt={
                                                            item
                                                                .product
                                                                ?.name ||
                                                            "Product"
                                                        }
                                                    />
                                                ) : (
                                                    <FaBoxOpen />
                                                )}

                                            </div>

                                            <div className="cart-product-info">

                                                <strong>
                                                    {item
                                                        .product
                                                        ?.name ||
                                                        "Product"}
                                                </strong>

                                                <span>
                                                    Quantity:{" "}
                                                    {
                                                        item.quantity
                                                    }
                                                </span>

                                            </div>

                                            <strong>
                                                {formatCurrency(
                                                    item
                                                        .product
                                                        ?.price
                                                )}
                                            </strong>

                                        </div>
                                    )
                                )}

                            </div>

                        </section>
                    )}

            </main>

        </div>
    );
}

// =========================================================
// DETAILS SECTION HEADER
// =========================================================

function DetailsSectionHeader({
    icon,
    title,
    description,
    count,
}) {
    return (
        <div className="details-card-header">

            <div className="details-section-title">

                <div className="details-section-icon">
                    {icon}
                </div>

                <div>

                    <h2>
                        {title}
                    </h2>

                    <p>
                        {description}
                    </p>

                </div>

            </div>

            {typeof count ===
                "number" && (
                <span className="section-count">
                    {count}
                </span>
            )}

        </div>
    );
}

// =========================================================
// EMPTY TAB
// =========================================================

function EmptyTab({
    icon,
    text,
}) {
    return (
        <div className="details-empty">
            <div className="details-empty-icon">
                {icon}
            </div>

            <p>
                {text}
            </p>
        </div>
    );
}

// =========================================================
// STATUS BADGE
// =========================================================

function StatusBadge({
    status,
}) {
    if (!status) {
        return (
            <span className="status-badge neutral">
                —
            </span>
        );
    }

    const normalized =
        String(status)
            .toLowerCase()
            .replace(/[_\s]+/g, "-");

    let className = "neutral";

    if (
        [
            "completed",
            "delivered",
            "confirmed",
            "received",
            "allocated",
            "active",
            "achieved",
        ].includes(normalized)
    ) {
        className = "success";
    } else if (
        [
            "pending",
            "placed",
            "in-progress",
            "processing",
            "packed",
        ].includes(normalized)
    ) {
        className = "warning";
    } else if (
        [
            "cancelled",
            "canceled",
            "failed",
            "suspended",
            "rejected",
        ].includes(normalized)
    ) {
        className = "danger";
    }

    return (
        <span
            className={`status-badge ${className}`}
        >
            {getStatusIconForBadge(
                normalized
            )}

            {String(status)
                .replace(/-/g, " ")
                .replace(/\b\w/g, (char) =>
                    char.toUpperCase()
                )}
        </span>
    );
}

function getStatusIconForBadge(status) {
    if (
        [
            "completed",
            "delivered",
            "confirmed",
            "received",
            "active",
            "achieved",
        ].includes(status)
    ) {
        return <FaCheckCircle />;
    }

    if (
        [
            "pending",
            "placed",
            "in-progress",
            "processing",
            "packed",
        ].includes(status)
    ) {
        return <FaClock />;
    }

    if (
        [
            "cancelled",
            "canceled",
            "failed",
            "rejected",
        ].includes(status)
    ) {
        return <FaTimesCircle />;
    }

    return null;
}

// =========================================================
// ACTIVITY ITEM
// =========================================================

function ActivityItem({
    item,
    index,
    expanded,
    onToggle,
    formatDateTime,
}) {
    const type =
        item.type ||
        item.activityType ||
        "activity";

    const title =
        item.title ||
        item.action ||
        item.description ||
        "Parent activity";

    const description =
        item.description ||
        item.message ||
        "";

    return (
        <div
            className={`activity-item ${
                expanded
                    ? "expanded"
                    : ""
            }`}
        >

            <div className="activity-line" />

            <div className="activity-icon">
                <FaHistory />
            </div>

            <button
                type="button"
                className="activity-main"
                onClick={() =>
                    onToggle(index)
                }
            >

                <div className="activity-summary">

                    <div>

                        <strong>
                            {title}
                        </strong>

                        <span>
                            {type}
                        </span>

                    </div>

                    <div className="activity-time">

                        <small>
                            {formatDateTime(
                                item.date ||
                                    item.createdAt
                            )}
                        </small>

                        {expanded ? (
                            <FaChevronUp />
                        ) : (
                            <FaChevronDown />
                        )}

                    </div>

                </div>

                {expanded && (
                    <div className="activity-expanded">

                        {description && (
                            <p>
                                {
                                    description
                                }
                            </p>
                        )}

                        {item.entityId && (
                            <span>
                                Reference:{" "}
                                {
                                    item.entityId
                                }
                            </span>
                        )}

                    </div>
                )}

            </button>

        </div>
    );
}

export default AdminParentDetails;