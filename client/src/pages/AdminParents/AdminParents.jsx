
import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

import {
    FaArrowLeft,
    FaChild,
    FaCheckCircle,
    FaEdit,
    FaEnvelope,
    FaEye,
    FaFilter,
    FaLanguage,
    FaPhone,
    FaRedo,
    FaSearch,
    FaShieldAlt,
    FaShoppingCart,
    FaTimesCircle,
    FaTrash,
    FaUserFriends,
    FaUserSlash,
    FaUsers,
    FaUserCheck,
    FaTachometerAlt,
    FaTimes,
    FaCalendarCheck,
    FaHeart,
} from "react-icons/fa";

import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";
import "../Admin/AdminDashboard.css";
import "../Admin/AdminCommon.css";
import "./AdminParents.css";
import { getImageUrl } from "../../utils/imageUrl";

// ======================================================
// API
// ======================================================

const API_BASE_URL =
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api";

// ======================================================
// CONSTANTS
// ======================================================

const ITEMS_PER_PAGE = 10;

// ======================================================
// HELPERS
// ======================================================

const getToken = () => {
    return (
        localStorage.getItem("ccb_token") ||
        localStorage.getItem("token") ||
        ""
    );
};

const getInitials = (name = "") => {
    const words = name
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    if (!words.length) {
        return "P";
    }

    if (words.length === 1) {
        return words[0]
            .substring(0, 2)
            .toUpperCase();
    }

    return (
        words[0][0] +
        words[words.length - 1][0]
    ).toUpperCase();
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

const formatDateTime = (date) => {
    if (!date) {
        return "—";
    }

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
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

const normalizeStatus = (parent) => {
    if (
        parent?.isActive === false ||
        parent?.status === "suspended"
    ) {
        return "suspended";
    }

    return "active";
};

const getLanguageLabel = (language) => {
    const languageMap = {
        en: "English",
        hi: "Hindi",
        gu: "Gujarati",
        english: "English",
        hindi: "Hindi",
        gujarati: "Gujarati",
    };

    return (
        languageMap[
            String(language || "").toLowerCase()
        ] || "English"
    );
};

// ======================================================
// COMPONENT
// ======================================================

const AdminParents = () => {
    const navigate = useNavigate();

    // ==================================================
    // STATE
    // ==================================================

    const [parents, setParents] = useState([]);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [error, setError] = useState("");

    const [searchTerm, setSearchTerm] = useState("");

    const [statusFilter, setStatusFilter] =
        useState("all");

    const [languageFilter, setLanguageFilter] =
        useState("all");

    const [currentPage, setCurrentPage] =
        useState(1);

    const [selectedParent, setSelectedParent] =
        useState(null);

    const [showDeleteModal, setShowDeleteModal] =
        useState(false);

    const [showStatusModal, setShowStatusModal] =
        useState(false);

    const [statusAction, setStatusAction] =
        useState("");

    const [actionLoading, setActionLoading] =
        useState(false);

    const [detailParentData, setDetailParentData] =
        useState(null);

    const [detailModalLoading, setDetailModalLoading] =
        useState(false);

    const [showDetailModal, setShowDetailModal] =
        useState(false);

    // ==================================================
    // FETCH PARENTS
    // ==================================================

    const fetchParents = useCallback(
        async (showRefreshLoader = false) => {
            try {
                if (showRefreshLoader) {
                    setRefreshing(true);
                } else {
                    setLoading(true);
                }

                setError("");

                const token = getToken();

                if (!token) {
                    navigate("/login");
                    return;
                }

                const response = await fetch(
                    `${API_BASE_URL}/admin/parents`,
                    {
                        method: "GET",
                        headers: {
                            Authorization:
                                `Bearer ${token}`,
                            "Content-Type":
                                "application/json",
                        },
                    }
                );

                const data =
                    await response.json();

                if (!response.ok) {
                    throw new Error(
                        data?.message ||
                        "Unable to load parents."
                    );
                }

                const parentData =
                    Array.isArray(data)
                        ? data
                        : Array.isArray(
                            data?.parents
                        )
                            ? data.parents
                            : Array.isArray(
                                data?.data
                            )
                                ? data.data
                                : [];

                setParents(parentData);
            } catch (err) {
                console.error(
                    "FETCH PARENTS ERROR:",
                    err
                );

                setError(
                    err?.message ||
                    "Failed to load parents."
                );
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [navigate]
    );

    useEffect(() => {
        fetchParents();
    }, [fetchParents]);

    // ==================================================
    // FILTERED PARENTS
    // ==================================================

    const filteredParents = useMemo(() => {
        const search =
            searchTerm
                .trim()
                .toLowerCase();

        return parents.filter((parent) => {
            const status =
                normalizeStatus(parent);

            const language =
                String(
                    parent?.language || ""
                ).toLowerCase();

            const searchableText = [
                parent?.name,
                parent?.email,
                parent?.phone,
                parent?._id,
                parent?.id,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                !search ||
                searchableText.includes(search);

            const matchesStatus =
                statusFilter === "all" ||
                status === statusFilter;

            const matchesLanguage =
                languageFilter === "all" ||
                language === languageFilter;

            return (
                matchesSearch &&
                matchesStatus &&
                matchesLanguage
            );
        });
    }, [
        parents,
        searchTerm,
        statusFilter,
        languageFilter,
    ]);

    // ==================================================
    // PAGINATION
    // ==================================================

    const totalPages = Math.max(
        1,
        Math.ceil(
            filteredParents.length /
            ITEMS_PER_PAGE
        )
    );

    const paginatedParents =
        useMemo(() => {
            const start =
                (currentPage - 1) *
                ITEMS_PER_PAGE;

            return filteredParents.slice(
                start,
                start + ITEMS_PER_PAGE
            );
        }, [
            filteredParents,
            currentPage,
        ]);

    useEffect(() => {
        if (currentPage > totalPages) {
            setCurrentPage(totalPages);
        }
    }, [
        currentPage,
        totalPages,
    ]);

    // ==================================================
    // STATISTICS
    // ==================================================

    const statistics = useMemo(() => {
        const total = parents.length;

        const active = parents.filter(
            (parent) =>
                normalizeStatus(parent) ===
                "active"
        ).length;

        const suspended = parents.filter(
            (parent) =>
                normalizeStatus(parent) ===
                "suspended"
        ).length;

        const children = parents.reduce(
            (sum, parent) =>
                sum +
                Number(
                    parent?.childCount ??
                    parent?.childrenCount ??
                    parent?.statistics
                        ?.children ??
                    0
                ),
            0
        );

        const orders = parents.reduce(
            (sum, parent) =>
                sum +
                Number(
                    parent?.orderCount ??
                    parent?.ordersCount ??
                    parent?.statistics
                        ?.orders ??
                    0
                ),
            0
        );

        const appointments =
            parents.reduce(
                (sum, parent) =>
                    sum +
                    Number(
                        parent?.appointmentCount ??
                        parent?.appointmentsCount ??
                        parent?.statistics
                            ?.appointments ??
                        0
                    ),
                0
            );

        return {
            total,
            active,
            suspended,
            children,
            orders,
            appointments,
        };
    }, [parents]);

    // ==================================================
    // RESET FILTERS
    // ==================================================

    const resetFilters = () => {
        setSearchTerm("");
        setStatusFilter("all");
        setLanguageFilter("all");
        setCurrentPage(1);
    };

    // ==================================================
    // BACK TO ADMIN DASHBOARD
    // ==================================================

    const handleBackToDashboard = () => {
        navigate("/admin-dashboard");
    };

    // ==================================================
    // VIEW PARENT (INLINE MODAL - SAME AS CHILD IN ADMIN)
    // ==================================================

    const handleView = async (parentId) => {
        setShowDetailModal(true);
        setDetailModalLoading(true);
        try {
            const token = getToken();
            const response = await fetch(`${API_BASE_URL}/admin/parents/${parentId}`, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
            });
            const data = await response.json();
            if (data?.success && data?.parent) {
                setDetailParentData(data);
            } else {
                const fallback = parents.find((p) => (p._id || p.id) === parentId);
                setDetailParentData({ parent: fallback, children: [] });
            }
        } catch (err) {
            console.error("LOAD PARENT DETAILS ERROR:", err);
            const fallback = parents.find((p) => (p._id || p.id) === parentId);
            setDetailParentData({ parent: fallback, children: [] });
        } finally {
            setDetailModalLoading(false);
        }
    };

    // ==================================================
    // EDIT PARENT
    // ==================================================

    const handleEdit = (parentId) => {
        navigate(
            `/admin/parents/${parentId}/edit`
        );
    };

    // ==================================================
    // CONTACT PARENT
    // ==================================================

    const handleContact = (parent) => {
        if (!parent?.email) {
            window.alert(
                "This parent does not have an email address."
            );
            return;
        }

        window.location.href =
            `mailto:${parent.email}`;
    };

    // ==================================================
    // OPEN STATUS MODAL
    // ==================================================

    const openStatusModal = (
        parent,
        action
    ) => {
        setSelectedParent(parent);
        setStatusAction(action);
        setShowStatusModal(true);
    };

    // ==================================================
    // UPDATE STATUS
    // ==================================================

    const handleStatusChange = async () => {
        if (!selectedParent) {
            return;
        }

        try {
            setActionLoading(true);

            const token = getToken();

            const parentId =
                selectedParent._id ||
                selectedParent.id;

            const isActivating =
                statusAction === "activate";

            const response = await fetch(
                `${API_BASE_URL}/admin/parents/${parentId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization:
                            `Bearer ${token}`,
                        "Content-Type":
                            "application/json",
                    },
                    body: JSON.stringify({
                        status:
                            isActivating
                                ? "active"
                                : "suspended",
                    }),
                }
            );

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data?.message ||
                    "Unable to update parent status."
                );
            }

            setShowStatusModal(false);
            setSelectedParent(null);
            setStatusAction("");

            if (
                detailParentData?.parent &&
                (detailParentData.parent._id || detailParentData.parent.id) === parentId
            ) {
                setDetailParentData((prev) => ({
                    ...prev,
                    parent: { ...prev.parent, isActive: isActivating },
                }));
            }

            await fetchParents(true);
        } catch (err) {
            console.error(
                "UPDATE PARENT STATUS ERROR:",
                err
            );

            window.alert(
                err?.message ||
                "Unable to update parent status."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // ==================================================
    // OPEN DELETE MODAL
    // ==================================================

    const openDeleteModal = (parent) => {
        setSelectedParent(parent);
        setShowDeleteModal(true);
    };

    // ==================================================
    // DELETE PARENT
    // ==================================================

    const handleDelete = async () => {
        if (!selectedParent) {
            return;
        }

        try {
            setActionLoading(true);

            const token = getToken();

            const parentId =
                selectedParent._id ||
                selectedParent.id;

            const response = await fetch(
                `${API_BASE_URL}/admin/parents/${parentId}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization:
                            `Bearer ${token}`,
                        "Content-Type":
                            "application/json",
                    },
                }
            );

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data?.message ||
                    "Unable to delete parent."
                );
            }

            setShowDeleteModal(false);
            setSelectedParent(null);

            await fetchParents(true);
        } catch (err) {
            console.error(
                "DELETE PARENT ERROR:",
                err
            );

            window.alert(
                err?.message ||
                "Unable to delete parent."
            );
        } finally {
            setActionLoading(false);
        }
    };

    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {
        return (
            <div className="admin-dashboard">
                <AdminSidebar />
                <main className="admin-main">
                    <header className="admin-header">
                        <div>
                            <h1>Parent Management</h1>
                            <p>Loading parent accounts and registered children data...</p>
                        </div>
                    </header>
                    <div className="admin-loading-page" style={{ minHeight: "400px" }}>
                        <div className="admin-loader"></div>
                        <h2>Loading Parent Profiles...</h2>
                        <p>Please wait while platform parent records are prepared.</p>
                    </div>
                </main>
            </div>
        );
    }

    // ==================================================
    // MAIN UI
    // ==================================================

    return (
        <div className="admin-dashboard">
            <AdminSidebar />

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <h1>Parent Management</h1>
                        <p>Manage registered parents, children profiles, orders, and consultations.</p>
                    </div>

                    <div className="admin-header-right">
                        <button
                            type="button"
                            className="admin-parent-btn admin-parent-btn--primary"
                            style={{
                                background: "#10b981",
                                borderColor: "#10b981",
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
                            className="admin-parent-btn admin-parent-btn--secondary"
                            onClick={() => fetchParents(true)}
                            disabled={refreshing}
                        >
                            <FaRedo
                                className={
                                    refreshing
                                        ? "admin-parent-spin"
                                        : ""
                                }
                            />
                            {refreshing
                                ? "Refreshing..."
                                : "Refresh"}
                        </button>

                        <div className="admin-profile">
                            <div className="admin-profile-icon">
                                <FaUsers />
                            </div>
                            <div>
                                <strong>Administrator</strong>
                                <span>Parent Registry</span>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="admin-parents">

            {/* ==========================================
                ERROR
            ========================================== */}

            {error && (
                <div className="admin-parents__error">

                    <FaTimesCircle />

                    <span>
                        {error}
                    </span>

                    <button
                        type="button"
                        onClick={() =>
                            fetchParents()
                        }
                    >
                        Try Again
                    </button>

                </div>
            )}

            {/* ==========================================
                STATISTICS
            ========================================== */}

            <div className="admin-parent-stats">

                <div className="admin-parent-stat-card">

                    <div className="admin-parent-stat-card__icon admin-parent-stat-card__icon--blue">
                        <FaUsers />
                    </div>

                    <div>

                        <span>
                            Total Parents
                        </span>

                        <strong>
                            {statistics.total}
                        </strong>

                    </div>

                </div>

                <div className="admin-parent-stat-card">

                    <div className="admin-parent-stat-card__icon admin-parent-stat-card__icon--green">
                        <FaUserCheck />
                    </div>

                    <div>

                        <span>
                            Active Parents
                        </span>

                        <strong>
                            {statistics.active}
                        </strong>

                    </div>

                </div>

                <div className="admin-parent-stat-card">

                    <div className="admin-parent-stat-card__icon admin-parent-stat-card__icon--orange">
                        <FaUserSlash />
                    </div>

                    <div>

                        <span>
                            Suspended
                        </span>

                        <strong>
                            {statistics.suspended}
                        </strong>

                    </div>

                </div>

                <div className="admin-parent-stat-card">

                    <div className="admin-parent-stat-card__icon admin-parent-stat-card__icon--purple">
                        <FaChild />
                    </div>

                    <div>

                        <span>
                            Children
                        </span>

                        <strong>
                            {statistics.children}
                        </strong>

                    </div>

                </div>

                <div className="admin-parent-stat-card">

                    <div className="admin-parent-stat-card__icon admin-parent-stat-card__icon--teal">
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

                <div className="admin-parent-stat-card">

                    <div className="admin-parent-stat-card__icon admin-parent-stat-card__icon--pink">
                        <FaShieldAlt />
                    </div>

                    <div>

                        <span>
                            Appointments
                        </span>

                        <strong>
                            {statistics.appointments}
                        </strong>

                    </div>

                </div>

            </div>

            {/* ==========================================
                FILTERS
            ========================================== */}

            <div className="admin-parents__filter-card">

                <div className="admin-parents__filter-header">

                    <div className="admin-parents__filter-title">

                        <FaFilter />

                        <span>
                            Search & Filters
                        </span>

                    </div>

                    <button
                        type="button"
                        className="admin-parents__reset"
                        onClick={
                            resetFilters
                        }
                    >
                        Reset Filters
                    </button>

                </div>

                <div className="admin-parents__filters">

                    {/* SEARCH */}

                    <div className="admin-parent-search">

                        <FaSearch />

                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(event) => {
                                setSearchTerm(
                                    event.target.value
                                );

                                setCurrentPage(1);
                            }}
                            placeholder="Search by name, email, phone or ID..."
                        />

                    </div>

                    {/* STATUS */}

                    <div className="admin-parent-filter">

                        <label>
                            Status
                        </label>

                        <select
                            value={statusFilter}
                            onChange={(event) => {
                                setStatusFilter(
                                    event.target.value
                                );

                                setCurrentPage(1);
                            }}
                        >

                            <option value="all">
                                All Status
                            </option>

                            <option value="active">
                                Active
                            </option>

                            <option value="suspended">
                                Suspended
                            </option>

                        </select>

                    </div>

                    {/* LANGUAGE */}

                    <div className="admin-parent-filter">

                        <label>
                            Language
                        </label>

                        <select
                            value={languageFilter}
                            onChange={(event) => {
                                setLanguageFilter(
                                    event.target.value
                                );

                                setCurrentPage(1);
                            }}
                        >

                            <option value="all">
                                All Languages
                            </option>

                            <option value="en">
                                English
                            </option>

                            <option value="hi">
                                Hindi
                            </option>

                            <option value="gu">
                                Gujarati
                            </option>

                        </select>

                    </div>

                </div>

            </div>

            {/* ==========================================
                RESULTS SUMMARY
            ========================================== */}

            <div className="admin-parents__results-bar">

                <div>

                    Showing{" "}

                    <strong>
                        {paginatedParents.length}
                    </strong>{" "}

                    of{" "}

                    <strong>
                        {filteredParents.length}
                    </strong>{" "}

                    parents

                </div>

                {(searchTerm ||
                    statusFilter !== "all" ||
                    languageFilter !== "all") && (

                    <span>
                        Filters applied
                    </span>

                )}

            </div>

            {/* ==========================================
                PARENT TABLE
            ========================================== */}

            <div className="admin-parents__table-card">

                {paginatedParents.length === 0 ? (

                    <div className="admin-parents__empty">

                        <div className="admin-parents__empty-icon">
                            <FaUsers />
                        </div>

                        <h3>
                            No parents found
                        </h3>

                        <p>
                            No parent records match
                            your current search or
                            filter criteria.
                        </p>

                        <button
                            type="button"
                            className="admin-parent-btn admin-parent-btn--primary"
                            onClick={
                                resetFilters
                            }
                        >
                            Clear Filters
                        </button>

                    </div>

                ) : (

                    <div className="admin-parents__table-wrapper">

                        <table className="admin-parents__table">

                            <thead>

                                <tr>

                                    <th>
                                        Parent
                                    </th>

                                    <th>
                                        Contact
                                    </th>

                                    <th>
                                        Language
                                    </th>

                                    <th>
                                        Children
                                    </th>

                                    <th>
                                        Orders
                                    </th>

                                    <th>
                                        Appointments
                                    </th>

                                    <th>
                                        Registered
                                    </th>

                                    <th>
                                        Status
                                    </th>

                                    <th>
                                        Actions
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {paginatedParents.map(
                                    (parent) => {

                                        const parentId =
                                            parent._id ||
                                            parent.id;

                                        const status =
                                            normalizeStatus(
                                                parent
                                            );

                                        const childCount =
                                            parent?.childCount ??
                                            parent?.childrenCount ??
                                            parent?.statistics
                                                ?.children ??
                                            0;

                                        const orderCount =
                                            parent?.orderCount ??
                                            parent?.ordersCount ??
                                            parent?.statistics
                                                ?.orders ??
                                            0;

                                        const appointmentCount =
                                            parent?.appointmentCount ??
                                            parent?.appointmentsCount ??
                                            parent?.statistics
                                                ?.appointments ??
                                            0;

                                        return (

                                            <tr
                                                key={
                                                    parentId
                                                }
                                            >

                                                {/* PARENT */}

                                                <td>

                                                    <div
                                                        className="admin-parent-user"
                                                        onClick={() => handleView(parentId)}
                                                        style={{ cursor: "pointer" }}
                                                        title="Click to view parent details"
                                                    >

                                                        <div className="admin-parent-avatar" style={{ overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                            {parent?.profileImage ? (
                                                                <img
                                                                    src={getImageUrl(parent.profileImage)}
                                                                    alt={parent?.name || "Parent"}
                                                                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                                                    onError={(e) => {
                                                                        e.target.style.display = "none";
                                                                        e.target.parentElement.innerText = getInitials(parent?.name);
                                                                    }}
                                                                />
                                                            ) : (
                                                                getInitials(
                                                                    parent?.name
                                                                )
                                                            )}
                                                        </div>

                                                        <div className="admin-parent-user__info">

                                                            <strong>
                                                                {parent?.name ||
                                                                    "Unnamed Parent"}
                                                            </strong>

                                                            <span>
                                                                ID:{" "}
                                                                {String(
                                                                    parentId ||
                                                                    ""
                                                                ).slice(
                                                                    -8
                                                                )}
                                                            </span>

                                                        </div>

                                                    </div>

                                                </td>

                                                {/* CONTACT */}

                                                <td>

                                                    <div className="admin-parent-contact">

                                                        <span>

                                                            <FaEnvelope />

                                                            {parent?.email ||
                                                                "No email"}

                                                        </span>

                                                        <span>

                                                            <FaPhone />

                                                            {parent?.phone ||
                                                                "No phone"}

                                                        </span>

                                                    </div>

                                                </td>

                                                {/* LANGUAGE */}

                                                <td>

                                                    <div className="admin-parent-language">

                                                        <FaLanguage />

                                                        <span>

                                                            {getLanguageLabel(
                                                                parent?.language
                                                            )}

                                                        </span>

                                                    </div>

                                                </td>

                                                {/* CHILDREN */}

                                                <td>

                                                    <span
                                                        className="admin-parent-number"
                                                        onClick={() => handleView(parentId)}
                                                        style={{
                                                            cursor: "pointer",
                                                            background: "#eff6ff",
                                                            color: "#2563eb",
                                                            padding: "5px 12px",
                                                            borderRadius: "20px",
                                                            fontWeight: "600",
                                                            transition: "all 0.2s ease"
                                                        }}
                                                        title="Click to view children records"
                                                    >

                                                        <FaChild />

                                                        {childCount} Child{childCount !== 1 ? "ren" : ""}

                                                    </span>

                                                </td>

                                                {/* ORDERS */}

                                                <td>

                                                    <span className="admin-parent-number">

                                                        <FaShoppingCart />

                                                        {orderCount}

                                                    </span>

                                                </td>

                                                {/* APPOINTMENTS */}

                                                <td>

                                                    <span className="admin-parent-number">

                                                        <FaShieldAlt />

                                                        {
                                                            appointmentCount
                                                        }

                                                    </span>

                                                </td>

                                                {/* REGISTERED */}

                                                <td>

                                                    <div className="admin-parent-date">

                                                        <strong>

                                                            {formatDate(
                                                                parent?.createdAt
                                                            )}

                                                        </strong>

                                                        <span>

                                                            {formatDateTime(
                                                                parent?.createdAt
                                                            )}

                                                        </span>

                                                    </div>

                                                </td>

                                                {/* STATUS */}

                                                <td>

                                                    <span
                                                        className={
                                                            `admin-parent-status admin-parent-status--${status}`
                                                        }
                                                    >

                                                        {status ===
                                                        "active" ? (
                                                            <FaCheckCircle />
                                                        ) : (
                                                            <FaTimesCircle />
                                                        )}

                                                        {status ===
                                                        "active"
                                                            ? "Active"
                                                            : "Suspended"}

                                                    </span>

                                                </td>

                                                {/* ACTIONS */}

                                                <td>

                                                    <div className="admin-parent-actions">

                                                        {/* VIEW */}

                                                        <button
                                                            type="button"
                                                            className="admin-parent-action admin-parent-action--view"
                                                            title="View Parent Details"
                                                            onClick={() =>
                                                                handleView(
                                                                    parentId
                                                                )
                                                            }
                                                        >
                                                            <FaEye />
                                                        </button>

                                                        {/* OPEN AS PARENT DASHBOARD */}

                                                        <button
                                                            type="button"
                                                            className="admin-parent-action"
                                                            style={{ color: "#16a34a" }}
                                                            title="Open as Parent Dashboard"
                                                            onClick={() =>
                                                                navigate("/parent-dashboard")
                                                            }
                                                        >
                                                            <FaTachometerAlt />
                                                        </button>

                                                        {/* EDIT */}

                                                        <button
                                                            type="button"
                                                            className="admin-parent-action admin-parent-action--edit"
                                                            title="Edit Parent"
                                                            onClick={() =>
                                                                handleEdit(
                                                                    parentId
                                                                )
                                                            }
                                                        >
                                                            <FaEdit />
                                                        </button>

                                                        {/* CONTACT */}

                                                        <button
                                                            type="button"
                                                            className="admin-parent-action admin-parent-action--contact"
                                                            title="Contact Parent"
                                                            onClick={() =>
                                                                handleContact(
                                                                    parent
                                                                )
                                                            }
                                                        >
                                                            <FaEnvelope />
                                                        </button>

                                                        {/* STATUS */}

                                                        {status ===
                                                        "active" ? (

                                                            <button
                                                                type="button"
                                                                className="admin-parent-action admin-parent-action--suspend"
                                                                title="Suspend Parent"
                                                                onClick={() =>
                                                                    openStatusModal(
                                                                        parent,
                                                                        "suspend"
                                                                    )
                                                                }
                                                            >
                                                                <FaUserSlash />
                                                            </button>

                                                        ) : (

                                                            <button
                                                                type="button"
                                                                className="admin-parent-action admin-parent-action--activate"
                                                                title="Activate Parent"
                                                                onClick={() =>
                                                                    openStatusModal(
                                                                        parent,
                                                                        "activate"
                                                                    )
                                                                }
                                                            >
                                                                <FaUserCheck />
                                                            </button>

                                                        )}

                                                        {/* DELETE */}

                                                        <button
                                                            type="button"
                                                            className="admin-parent-action admin-parent-action--delete"
                                                            title="Delete Parent"
                                                            onClick={() =>
                                                                openDeleteModal(
                                                                    parent
                                                                )
                                                            }
                                                        >
                                                            <FaTrash />
                                                        </button>

                                                    </div>

                                                </td>

                                            </tr>

                                        );
                                    }
                                )}

                            </tbody>

                        </table>

                    </div>

                )}

            </div>

            {/* ==========================================
                PAGINATION
            ========================================== */}

            {filteredParents.length >
                ITEMS_PER_PAGE && (

                <div className="admin-parents__pagination">

                    <button
                        type="button"
                        disabled={
                            currentPage === 1
                        }
                        onClick={() =>
                            setCurrentPage(
                                (page) =>
                                    Math.max(
                                        1,
                                        page - 1
                                    )
                            )
                        }
                    >
                        Previous
                    </button>

                    <div className="admin-parents__page-numbers">

                        {Array.from(
                            {
                                length: totalPages,
                            },
                            (_, index) =>
                                index + 1
                        ).map((page) => (

                            <button
                                key={page}
                                type="button"
                                className={
                                    currentPage ===
                                    page
                                        ? "active"
                                        : ""
                                }
                                onClick={() =>
                                    setCurrentPage(
                                        page
                                    )
                                }
                            >
                                {page}
                            </button>

                        ))}

                    </div>

                    <button
                        type="button"
                        disabled={
                            currentPage ===
                            totalPages
                        }
                        onClick={() =>
                            setCurrentPage(
                                (page) =>
                                    Math.min(
                                        totalPages,
                                        page + 1
                                    )
                            )
                        }
                    >
                        Next
                    </button>

                </div>

            )}

            {/* ==========================================
                STATUS MODAL
            ========================================== */}

            {showStatusModal &&
                selectedParent && (

                <div
                    className="admin-parents__modal-overlay"
                    onClick={() => {
                        if (!actionLoading) {
                            setShowStatusModal(
                                false
                            );
                        }
                    }}
                >

                    <div
                        className="admin-parents__modal"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >

                        <div className="admin-parents__modal-icon admin-parents__modal-icon--warning">

                            {statusAction ===
                            "activate" ? (
                                <FaUserCheck />
                            ) : (
                                <FaUserSlash />
                            )}

                        </div>

                        <h3>

                            {statusAction ===
                            "activate"
                                ? "Activate Parent?"
                                : "Suspend Parent?"}

                        </h3>

                        <p>

                            Are you sure you want to{" "}

                            {statusAction ===
                            "activate"
                                ? "activate"
                                : "suspend"}{" "}

                            <strong>
                                {
                                    selectedParent?.name
                                }
                            </strong>
                            ?

                        </p>

                        {statusAction ===
                            "suspend" && (

                            <div className="admin-parents__modal-warning">

                                <FaShieldAlt />

                                <span>
                                    The parent will
                                    no longer be able
                                    to use active
                                    platform features
                                    until activated
                                    again.
                                </span>

                            </div>

                        )}

                        <div className="admin-parents__modal-actions">

                            <button
                                type="button"
                                className="admin-parent-btn admin-parent-btn--secondary"
                                disabled={
                                    actionLoading
                                }
                                onClick={() =>
                                    setShowStatusModal(
                                        false
                                    )
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className={
                                    statusAction ===
                                    "activate"
                                        ? "admin-parent-btn admin-parent-btn--success"
                                        : "admin-parent-btn admin-parent-btn--warning"
                                }
                                disabled={
                                    actionLoading
                                }
                                onClick={
                                    handleStatusChange
                                }
                            >

                                {actionLoading
                                    ? "Updating..."
                                    : statusAction ===
                                      "activate"
                                        ? "Activate Parent"
                                        : "Suspend Parent"}

                            </button>

                        </div>

                    </div>

                </div>

            )}

            {/* ==========================================
                DELETE MODAL
            ========================================== */}

            {showDeleteModal &&
                selectedParent && (

                <div
                    className="admin-parents__modal-overlay"
                    onClick={() => {
                        if (!actionLoading) {
                            setShowDeleteModal(
                                false
                            );
                        }
                    }}
                >

                    <div
                        className="admin-parents__modal"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >

                        <div className="admin-parents__modal-icon admin-parents__modal-icon--danger">

                            <FaTrash />

                        </div>

                        <h3>
                            Delete Parent?
                        </h3>

                        <p>

                            Are you sure you want to
                            permanently delete{" "}

                            <strong>
                                {
                                    selectedParent?.name
                                }
                            </strong>
                            ?

                        </p>

                        <div className="admin-parents__modal-warning admin-parents__modal-warning--danger">

                            <FaTimesCircle />

                            <span>
                                This action cannot be
                                undone. The parent
                                account will be removed
                                from the system.
                            </span>

                        </div>

                        <div className="admin-parents__modal-actions">

                            <button
                                type="button"
                                className="admin-parent-btn admin-parent-btn--secondary"
                                disabled={
                                    actionLoading
                                }
                                onClick={() =>
                                    setShowDeleteModal(
                                        false
                                    )
                                }
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="admin-parent-btn admin-parent-btn--danger"
                                disabled={
                                    actionLoading
                                }
                                onClick={
                                    handleDelete
                                }
                            >

                                {actionLoading
                                    ? "Deleting..."
                                    : "Delete Parent"}

                            </button>

                        </div>

                    </div>

                </div>

            )}

            {/* ==========================================
                PARENT & CHILDREN DETAILS MODAL (SAME AS CHILD IN ADMIN)
            ========================================== */}
            {showDetailModal && (
                <div
                    className="admin-parent-modal-overlay"
                    onClick={() => {
                        setShowDetailModal(false);
                        setDetailParentData(null);
                    }}
                >
                    <div
                        className="admin-parent-modal-card"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="admin-parent-modal-header">
                            <div className="modal-header-profile">
                                <div className="modal-parent-avatar">
                                    {detailParentData?.parent?.profileImage ? (
                                        <img
                                            src={getImageUrl(detailParentData.parent.profileImage)}
                                            alt={detailParentData.parent?.name || "Parent"}
                                            onError={(e) => {
                                                e.target.style.display = "none";
                                                e.target.parentElement.innerText = getInitials(
                                                    detailParentData.parent?.name
                                                );
                                            }}
                                        />
                                    ) : (
                                        getInitials(detailParentData?.parent?.name)
                                    )}
                                </div>
                                <div>
                                    <div className="modal-header-title-row">
                                        <h3>{detailParentData?.parent?.name || "Parent Details"}</h3>
                                        <span
                                            className={`parent-dash-status ${
                                                detailParentData?.parent?.isActive !== false
                                                    ? "active"
                                                    : "suspended"
                                            }`}
                                        >
                                            {detailParentData?.parent?.isActive !== false
                                                ? "Active Account"
                                                : "Suspended"}
                                        </span>
                                    </div>
                                    <div className="modal-parent-meta">
                                        <span>
                                            <FaEnvelope /> {detailParentData?.parent?.email || "No email"}
                                        </span>
                                        <span>
                                            <FaPhone /> {detailParentData?.parent?.phone || "No phone"}
                                        </span>
                                        <span>
                                            <FaLanguage /> {detailParentData?.parent?.language || "English"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="modal-header-actions">
                                <button
                                    type="button"
                                    className={`modal-status-toggle-btn ${
                                        detailParentData?.parent?.isActive !== false
                                            ? "btn-suspend"
                                            : "btn-activate"
                                    }`}
                                    onClick={() => {
                                        openStatusModal(
                                            detailParentData.parent,
                                            detailParentData?.parent?.isActive !== false
                                                ? "suspend"
                                                : "activate"
                                        );
                                    }}
                                    disabled={actionLoading}
                                >
                                    {detailParentData?.parent?.isActive !== false ? (
                                        <>
                                            <FaTimesCircle /> Suspend Account
                                        </>
                                    ) : (
                                        <>
                                            <FaCheckCircle /> Activate Account
                                        </>
                                    )}
                                </button>
                                <button
                                    type="button"
                                    className="modal-close-icon-btn"
                                    onClick={() => {
                                        setShowDetailModal(false);
                                        setDetailParentData(null);
                                    }}
                                >
                                    <FaTimes />
                                </button>
                            </div>
                        </div>

                        {/* Modal Body */}
                        <div className="admin-parent-modal-body">
                            {detailModalLoading ? (
                                <div className="modal-loading-state">
                                    <FaRedo className="admin-parent-spin" />
                                    <p>Loading parent profile and registered child health records...</p>
                                </div>
                            ) : (
                                <>
                                    {/* Registered Children Section */}
                                    <div className="modal-section-block">
                                        <div className="modal-block-header">
                                            <h4>
                                                <FaChild /> Registered Children (
                                                {detailParentData?.children?.length || 0})
                                            </h4>
                                            <span className="modal-block-badge">Family Care Records</span>
                                        </div>

                                        {(!detailParentData?.children ||
                                            detailParentData.children.length === 0) ? (
                                            <div className="modal-empty-children">
                                                <FaChild />
                                                <p>No registered children under this parent account.</p>
                                            </div>
                                        ) : (
                                            <div className="modal-children-grid">
                                                {detailParentData.children.map((child) => (
                                                    <div key={child._id} className="modal-child-card">
                                                        <div className="modal-child-header">
                                                            <div className="modal-child-avatar">
                                                                {child.profileImage ? (
                                                                    <img
                                                                        src={getImageUrl(child.profileImage)}
                                                                        alt={child.name || "Child"}
                                                                        onError={(e) => {
                                                                            e.target.style.display = "none";
                                                                            e.target.parentElement.innerText = (
                                                                                child.name?.charAt(0) || "C"
                                                                            ).toUpperCase();
                                                                        }}
                                                                    />
                                                                ) : (
                                                                    (child.name?.charAt(0) || "C").toUpperCase()
                                                                )}
                                                            </div>
                                                            <div className="modal-child-title">
                                                                <h5>{child.name || "Unnamed Child"}</h5>
                                                                <div className="child-badge-row">
                                                                    <span className="child-gender-pill">
                                                                        {child.gender || "Child"}
                                                                    </span>
                                                                    {child.bloodGroup && (
                                                                        <span className="child-blood-pill">
                                                                            🩸 {child.bloodGroup}
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="modal-child-details">
                                                            <div className="child-info-row">
                                                                <span>Date of Birth:</span>
                                                                <strong>
                                                                    {child.dob
                                                                        ? formatDate(child.dob)
                                                                        : child.dateOfBirth
                                                                        ? formatDate(child.dateOfBirth)
                                                                        : "Not recorded"}
                                                                </strong>
                                                            </div>
                                                            {child.age !== undefined && child.age !== null && (
                                                                <div className="child-info-row">
                                                                    <span>Age:</span>
                                                                    <strong>{child.age} years</strong>
                                                                </div>
                                                            )}
                                                            {(child.height || child.weight) && (
                                                                <div className="child-info-row">
                                                                    <span>Vitals:</span>
                                                                    <strong>
                                                                        {child.height ? `${child.height} cm` : ""}
                                                                        {child.height && child.weight ? " • " : ""}
                                                                        {child.weight ? `${child.weight} kg` : ""}
                                                                    </strong>
                                                                </div>
                                                            )}
                                                        </div>

                                                        {child.milestones && child.milestones.length > 0 && (
                                                            <div className="child-milestones-box">
                                                                <label>Milestones ({child.milestones.length})</label>
                                                                <div className="milestones-pill-wrap">
                                                                    {child.milestones.slice(0, 4).map((m, idx) => (
                                                                        <span key={idx} className="milestone-chip">
                                                                            ✓ {m.milestone || m}
                                                                        </span>
                                                                    ))}
                                                                    {child.milestones.length > 4 && (
                                                                        <span className="milestone-chip more">
                                                                            +{child.milestones.length - 4} more
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        )}

                                                        {child.medicalHistory && child.medicalHistory.length > 0 && (
                                                            <div className="child-medical-box">
                                                                <label>Medical History</label>
                                                                <ul>
                                                                    {child.medicalHistory.slice(0, 3).map((med, idx) => (
                                                                        <li key={idx}>
                                                                            <strong>{med.condition || med}</strong>
                                                                            {med.details ? ` - ${med.details}` : ""}
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Stats Overview */}
                                    <div className="modal-stats-overview">
                                        <div className="modal-stat-box">
                                            <FaShoppingCart />
                                            <div>
                                                <strong>{detailParentData?.orders?.length || 0}</strong>
                                                <span>Platform Orders</span>
                                            </div>
                                        </div>
                                        <div className="modal-stat-box">
                                            <FaCalendarCheck />
                                            <div>
                                                <strong>{detailParentData?.appointments?.length || 0}</strong>
                                                <span>Consultations</span>
                                            </div>
                                        </div>
                                        <div className="modal-stat-box">
                                            <FaHeart />
                                            <div>
                                                <strong>{detailParentData?.donations?.length || 0}</strong>
                                                <span>Donations</span>
                                            </div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="admin-parent-modal-footer">
                            <div className="footer-left-info">
                                Registered on:{" "}
                                <strong>
                                    {detailParentData?.parent?.createdAt
                                        ? formatDate(detailParentData.parent.createdAt)
                                        : "—"}
                                </strong>
                            </div>
                            <button
                                type="button"
                                className="btn-modal-close"
                                onClick={() => {
                                    setShowDetailModal(false);
                                    setDetailParentData(null);
                                }}
                            >
                                Close Window
                            </button>
                        </div>
                    </div>
                </div>
            )}

                </div>
            </main>
        </div>
    );
};

export default AdminParents;

