import React, {
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    FaArrowLeft,
    FaUser,
    FaChild,
    FaShoppingCart,
    FaCalendarCheck,
    FaChartLine,
    FaRobot,
    FaUsers,
    FaHeart,
    FaSignInAlt,
    FaUserPlus,
    FaClipboardList,
    FaClock,
    FaFilter,
    FaSpinner,
    FaExclamationCircle,
} from "react-icons/fa";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

import "./AdminParentActivity.css";

const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

// ======================================================
// TOKEN
// ======================================================

const getToken = () => {
    return (
        localStorage.getItem("ccb_token") ||
        localStorage.getItem("token") ||
        ""
    );
};

// ======================================================
// ACTIVITY CONFIG
// ======================================================

const activityConfig = {
    registration: {
        label: "Registration",
        icon: FaUserPlus,
        className: "registration",
    },

    login: {
        label: "Login",
        icon: FaSignInAlt,
        className: "login",
    },

    child: {
        label: "Child Profile",
        icon: FaChild,
        className: "child",
    },

    order: {
        label: "Order",
        icon: FaShoppingCart,
        className: "order",
    },

    appointment: {
        label: "Appointment",
        icon: FaCalendarCheck,
        className: "appointment",
    },

    progress: {
        label: "Progress",
        icon: FaChartLine,
        className: "progress",
    },

    screening: {
        label: "AI Screening",
        icon: FaRobot,
        className: "screening",
    },

    community: {
        label: "Community",
        icon: FaUsers,
        className: "community",
    },

    donation: {
        label: "Donation",
        icon: FaHeart,
        className: "donation",
    },

    default: {
        label: "Activity",
        icon: FaClipboardList,
        className: "default",
    },
};

// ======================================================
// HELPERS
// ======================================================

const getActivityType = (activity) => {
    return (
        activity?.type ||
        activity?.activityType ||
        activity?.eventType ||
        "default"
    )
        .toString()
        .toLowerCase();
};

const getActivityTitle = (activity) => {
    return (
        activity?.title ||
        activity?.name ||
        activity?.description ||
        "Parent activity"
    );
};

const getActivityDescription = (activity) => {
    return (
        activity?.description ||
        activity?.message ||
        activity?.details ||
        ""
    );
};

const getActivityDate = (activity) => {
    return (
        activity?.createdAt ||
        activity?.date ||
        activity?.recordedAt ||
        activity?.appointmentDate ||
        activity?.timestamp ||
        null
    );
};

const formatDateTime = (date) => {
    if (!date) {
        return "Date not available";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
        return "Date not available";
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

const formatDate = (date) => {
    if (!date) {
        return "—";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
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

const formatCurrency = (value) => {
    const number = Number(value || 0);

    return `₹${number.toLocaleString(
        "en-IN",
        {
            maximumFractionDigits: 2,
        }
    )}`;
};

// ======================================================
// COMPONENT
// ======================================================

const AdminParentActivity = () => {
    const {
        id: parentId,
    } = useParams();

    const navigate = useNavigate();

    // --------------------------------------------------
    // STATE
    // --------------------------------------------------

    const [
        parent,
        setParent,
    ] = useState(null);

    const [
        activities,
        setActivities,
    ] = useState([]);

    const [
        statistics,
        setStatistics,
    ] = useState({});

    const [
        loading,
        setLoading,
    ] = useState(true);

    const [
        error,
        setError,
    ] = useState("");

    const [
        filter,
        setFilter,
    ] = useState("all");

    const [
        search,
        setSearch,
    ] = useState("");

    // ==================================================
    // FETCH ACTIVITY
    // ==================================================

    useEffect(() => {
        fetchActivity();
    }, [parentId]);

    const fetchActivity = async () => {
        try {
            setLoading(true);
            setError("");

            const token = getToken();

            if (!token) {
                throw new Error(
                    "Authentication token not found. Please login again."
                );
            }

            const response = await fetch(
                `${API_BASE_URL}/admin/parents/${parentId}/activity`,
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message ||
                    "Unable to load parent activity."
                );
            }

            const parentData =
                data.parent ||
                data.user ||
                null;

            const activityData =
                data.activities ||
                data.activity ||
                data.data ||
                [];

            setParent(parentData);

            setActivities(
                Array.isArray(activityData)
                    ? activityData
                    : []
            );

            setStatistics(
                data.statistics ||
                data.stats ||
                {}
            );
        } catch (err) {
            console.error(
                "FETCH PARENT ACTIVITY ERROR:",
                err
            );

            setError(
                err.message ||
                "Unable to load parent activity."
            );
        } finally {
            setLoading(false);
        }
    };

    // ==================================================
    // ACTIVITY TYPES
    // ==================================================

    const activityTypes = useMemo(() => {
        const types = new Set();

        activities.forEach(
            (activity) => {
                types.add(
                    getActivityType(activity)
                );
            }
        );

        return Array.from(types);
    }, [activities]);

    // ==================================================
    // FILTERED ACTIVITIES
    // ==================================================

    const filteredActivities = useMemo(() => {
        let result = [...activities];

        if (filter !== "all") {
            result = result.filter(
                (activity) =>
                    getActivityType(
                        activity
                    ) === filter
            );
        }

        if (search.trim()) {
            const query =
                search
                    .trim()
                    .toLowerCase();

            result = result.filter(
                (activity) => {
                    const searchableText = [
                        getActivityTitle(
                            activity
                        ),
                        getActivityDescription(
                            activity
                        ),
                        getActivityType(
                            activity
                        ),
                        activity?.status,
                        activity?.orderNumber,
                    ]
                        .filter(Boolean)
                        .join(" ")
                        .toLowerCase();

                    return searchableText.includes(
                        query
                    );
                }
            );
        }

        return result;
    }, [
        activities,
        filter,
        search,
    ]);

    // ==================================================
    // SUMMARY COUNTS
    // ==================================================

    const summary = useMemo(() => {
        const counts = {
            total: activities.length,
            children: 0,
            orders: 0,
            appointments: 0,
            progress: 0,
            screenings: 0,
            community: 0,
            donations: 0,
            logins: 0,
        };

        activities.forEach(
            (activity) => {
                const type =
                    getActivityType(
                        activity
                    );

                if (type === "child") {
                    counts.children += 1;
                }

                if (type === "order") {
                    counts.orders += 1;
                }

                if (
                    type ===
                    "appointment"
                ) {
                    counts.appointments += 1;
                }

                if (
                    type ===
                    "progress"
                ) {
                    counts.progress += 1;
                }

                if (
                    type ===
                    "screening"
                ) {
                    counts.screenings += 1;
                }

                if (
                    type ===
                    "community"
                ) {
                    counts.community += 1;
                }

                if (
                    type ===
                    "donation"
                ) {
                    counts.donations += 1;
                }

                if (
                    type === "login"
                ) {
                    counts.logins += 1;
                }
            }
        );

        return counts;
    }, [activities]);

    // ==================================================
    // ACTIVITY ICON
    // ==================================================

    const getConfig = (activity) => {
        const type =
            getActivityType(
                activity
            );

        return (
            activityConfig[type] ||
            activityConfig.default
        );
    };

    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {
        return (
            <div className="admin-parent-activity">
                <div className="admin-parent-activity__loading">
                    <FaSpinner className="spin" />

                    <p>
                        Loading complete activity...
                    </p>
                </div>
            </div>
        );
    }

    // ==================================================
    // ERROR
    // ==================================================

    if (error) {
        return (
            <div className="admin-parent-activity">

                <div className="admin-parent-activity__error">

                    <FaExclamationCircle />

                    <h2>
                        Unable to Load Activity
                    </h2>

                    <p>
                        {error}
                    </p>

                    <div className="activity-error-actions">

                        <button
                            type="button"
                            onClick={
                                fetchActivity
                            }
                            className="activity-btn activity-btn--primary"
                        >
                            Try Again
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                navigate(
                                    `/admin/parents/${parentId}`
                                )
                            }
                            className="activity-btn activity-btn--secondary"
                        >
                            Back to Parent
                        </button>

                    </div>

                </div>

            </div>
        );
    }

    // ==================================================
    // RENDER
    // ==================================================

    return (
        <div className="admin-parent-activity">

            {/* =========================================
                HEADER
            ========================================= */}

            <div className="activity-page-header">

                <div>

                    <button
                        type="button"
                        className="activity-back-btn"
                        onClick={() =>
                            navigate(
                                `/admin/parents/${parentId}`
                            )
                        }
                    >
                        <FaArrowLeft />
                        Back to Parent
                    </button>

                    <div className="activity-title-row">

                        <div className="activity-title-icon">
                            <FaClipboardList />
                        </div>

                        <div>
                            <h1>
                                Complete Activity
                            </h1>

                            <p>
                                {parent?.name
                                    ? `Full platform activity history for ${parent.name}`
                                    : "Complete parent activity history"}
                            </p>
                        </div>

                    </div>

                </div>

                {parent && (
                    <div className="activity-parent-mini">

                        <div className="activity-parent-avatar">
                            {parent.name
                                ?.charAt(0)
                                ?.toUpperCase() ||
                                "P"}
                        </div>

                        <div>
                            <strong>
                                {parent.name ||
                                    "Parent"}
                            </strong>

                            <span>
                                {parent.email ||
                                    "No email"}
                            </span>
                        </div>

                    </div>
                )}

            </div>

            {/* =========================================
                SUMMARY
            ========================================= */}

            <div className="activity-summary-grid">

                <div className="activity-summary-card">
                    <div className="summary-card-icon summary-card-icon--blue">
                        <FaClipboardList />
                    </div>

                    <div>
                        <span>
                            Total Activity
                        </span>

                        <strong>
                            {summary.total}
                        </strong>
                    </div>
                </div>

                <div className="activity-summary-card">
                    <div className="summary-card-icon summary-card-icon--green">
                        <FaChild />
                    </div>

                    <div>
                        <span>
                            Children
                        </span>

                        <strong>
                            {summary.children}
                        </strong>
                    </div>
                </div>

                <div className="activity-summary-card">
                    <div className="summary-card-icon summary-card-icon--orange">
                        <FaShoppingCart />
                    </div>

                    <div>
                        <span>
                            Orders
                        </span>

                        <strong>
                            {summary.orders}
                        </strong>
                    </div>
                </div>

                <div className="activity-summary-card">
                    <div className="summary-card-icon summary-card-icon--purple">
                        <FaCalendarCheck />
                    </div>

                    <div>
                        <span>
                            Appointments
                        </span>

                        <strong>
                            {summary.appointments}
                        </strong>
                    </div>
                </div>

                <div className="activity-summary-card">
                    <div className="summary-card-icon summary-card-icon--pink">
                        <FaRobot />
                    </div>

                    <div>
                        <span>
                            AI Screenings
                        </span>

                        <strong>
                            {summary.screenings}
                        </strong>
                    </div>
                </div>

                <div className="activity-summary-card">
                    <div className="summary-card-icon summary-card-icon--teal">
                        <FaHeart />
                    </div>

                    <div>
                        <span>
                            Donations
                        </span>

                        <strong>
                            {summary.donations}
                        </strong>
                    </div>
                </div>

            </div>

            {/* =========================================
                EXTRA STATISTICS
            ========================================= */}

            {(statistics.totalDonationAmount !==
                undefined ||
                statistics.totalOrderValue !==
                    undefined ||
                statistics.lastLogin ||
                parent?.createdAt) && (
                <div className="activity-info-card">

                    <div className="activity-info-item">

                        <span>
                            Registered
                        </span>

                        <strong>
                            {formatDate(
                                parent?.createdAt
                            )}
                        </strong>

                    </div>

                    <div className="activity-info-item">

                        <span>
                            Last Login
                        </span>

                        <strong>
                            {formatDateTime(
                                statistics.lastLogin ||
                                    parent?.lastLogin
                            )}
                        </strong>

                    </div>

                    <div className="activity-info-item">

                        <span>
                            Order Value
                        </span>

                        <strong>
                            {formatCurrency(
                                statistics.totalOrderValue
                            )}
                        </strong>

                    </div>

                    <div className="activity-info-item">

                        <span>
                            Donation Value
                        </span>

                        <strong>
                            {formatCurrency(
                                statistics.totalDonationAmount
                            )}
                        </strong>

                    </div>

                </div>
            )}

            {/* =========================================
                FILTERS
            ========================================= */}

            <div className="activity-filter-card">

                <div className="activity-filter-title">
                    <FaFilter />

                    <span>
                        Filter Activity
                    </span>
                </div>

                <div className="activity-filters">

                    <div className="activity-search">
                        <input
                            type="text"
                            value={search}
                            onChange={(event) =>
                                setSearch(
                                    event.target
                                        .value
                                )
                            }
                            placeholder="Search activity..."
                        />
                    </div>

                    <select
                        value={filter}
                        onChange={(event) =>
                            setFilter(
                                event.target.value
                            )
                        }
                        className="activity-select"
                    >
                        <option value="all">
                            All Activity
                        </option>

                        {activityTypes.map(
                            (type) => (
                                <option
                                    key={type}
                                    value={type}
                                >
                                    {activityConfig[
                                        type
                                    ]?.label ||
                                        type}
                                </option>
                            )
                        )}
                    </select>

                </div>

            </div>

            {/* =========================================
                RESULTS
            ========================================= */}

            <div className="activity-results-header">

                <div>
                    <h2>
                        Activity Timeline
                    </h2>

                    <span>
                        Showing{" "}
                        {
                            filteredActivities.length
                        }{" "}
                        of{" "}
                        {activities.length}{" "}
                        activities
                    </span>
                </div>

                {(filter !== "all" ||
                    search) && (
                    <button
                        type="button"
                        className="clear-filter-btn"
                        onClick={() => {
                            setFilter("all");
                            setSearch("");
                        }}
                    >
                        Clear Filters
                    </button>
                )}

            </div>

            {/* =========================================
                TIMELINE
            ========================================= */}

            {filteredActivities.length ===
            0 ? (
                <div className="activity-empty">

                    <div className="activity-empty-icon">
                        <FaClipboardList />
                    </div>

                    <h3>
                        No Activity Found
                    </h3>

                    <p>
                        There are no activities
                        matching the selected
                        filters.
                    </p>

                </div>
            ) : (
                <div className="activity-timeline">

                    {filteredActivities.map(
                        (
                            activity,
                            index
                        ) => {
                            const config =
                                getConfig(
                                    activity
                                );

                            const Icon =
                                config.icon;

                            return (
                                <div
                                    className="activity-timeline-item"
                                    key={
                                        activity._id ||
                                        activity.id ||
                                        `${getActivityType(
                                            activity
                                        )}-${index}`
                                    }
                                >

                                    <div className="timeline-line" />

                                    <div
                                        className={`timeline-icon timeline-icon--${config.className}`}
                                    >
                                        <Icon />
                                    </div>

                                    <div className="timeline-content">

                                        <div className="timeline-content-header">

                                            <div>
                                                <span
                                                    className={`activity-type-badge activity-type-badge--${config.className}`}
                                                >
                                                    {
                                                        config.label
                                                    }
                                                </span>

                                                <h3>
                                                    {getActivityTitle(
                                                        activity
                                                    )}
                                                </h3>
                                            </div>

                                            <time>
                                                <FaClock />

                                                {formatDateTime(
                                                    getActivityDate(
                                                        activity
                                                    )
                                                )}
                                            </time>

                                        </div>

                                        {getActivityDescription(
                                            activity
                                        ) && (
                                            <p className="timeline-description">
                                                {getActivityDescription(
                                                    activity
                                                )}
                                            </p>
                                        )}

                                        <div className="timeline-meta">

                                            {activity.status && (
                                                <span>
                                                    Status:{" "}
                                                    <strong>
                                                        {
                                                            activity.status
                                                        }
                                                    </strong>
                                                </span>
                                            )}

                                            {activity.orderNumber && (
                                                <span>
                                                    Order:{" "}
                                                    <strong>
                                                        {
                                                            activity.orderNumber
                                                        }
                                                    </strong>
                                                </span>
                                            )}

                                            {activity.childName && (
                                                <span>
                                                    Child:{" "}
                                                    <strong>
                                                        {
                                                            activity.childName
                                                        }
                                                    </strong>
                                                </span>
                                            )}

                                            {activity.amount !==
                                                undefined && (
                                                <span>
                                                    Amount:{" "}
                                                    <strong>
                                                        {formatCurrency(
                                                            activity.amount
                                                        )}
                                                    </strong>
                                                </span>
                                            )}

                                        </div>

                                    </div>

                                </div>
                            );
                        }
                    )}

                </div>
            )}

        </div>
    );
};

export default AdminParentActivity;