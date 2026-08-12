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
    FaBaby,
    FaChild,
    FaChevronRight,
    FaCircle,
    FaEye,
    FaFilter,
    FaGenderless,
    FaHeartbeat,
    FaRedo,
    FaSearch,
    FaShieldAlt,
    FaUser,
    FaUsers,
    FaWeight,
    FaRulerVertical,
} from "react-icons/fa";

import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUrl";

import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";

import "./AdminChildren.css";

const AdminChildren = () => {
    const navigate = useNavigate();

    const [children, setChildren] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [search, setSearch] =
        useState("");

    const [gender, setGender] =
        useState("");

    const [status, setStatus] =
        useState("");

    const [page, setPage] =
        useState(1);

    const [pagination, setPagination] =
        useState({
            page: 1,
            total: 0,
            totalPages: 1,
        });

    const [selectedChild, setSelectedChild] =
        useState(null);

    const token =
        localStorage.getItem(
            "ccb_token"
        ) ||
        localStorage.getItem(
            "token"
        );

    const getConfig = useMemo(
        () => ({
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }),
        [token]
    );

    // ==================================================
    // FETCH CHILDREN
    // ==================================================

    const fetchChildren =
        useCallback(
            async () => {
                try {
                    setLoading(true);
                    setError("");

                    const params = {
                        page,
                        limit: 20,
                    };

                    if (
                        search.trim()
                    ) {
                        params.search =
                            search.trim();
                    }

                    if (gender) {
                        params.gender =
                            gender;
                    }

                    if (status) {
                        params.status =
                            status;
                    }

                    const response =
                        await api.get(
                            "/admin/children",
                            {
                                ...getConfig,
                                params,
                            }
                        );

                    setChildren(
                        response.data?.children ||
                            []
                    );

                    setPagination(
                        response.data
                            ?.pagination || {
                            page: 1,
                            total: 0,
                            totalPages: 1,
                        }
                    );
                } catch (err) {
                    console.error(
                        "FETCH CHILDREN ERROR:",
                        err
                    );

                    setError(
                        err.response
                            ?.data
                            ?.message ||
                            "Unable to load child profiles."
                    );
                } finally {
                    setLoading(false);
                }
            },
            [
                page,
                search,
                gender,
                status,
                getConfig,
            ]
        );

    useEffect(() => {
        fetchChildren();
    }, [fetchChildren]);

    // ==================================================
    // SEARCH
    // ==================================================

    const handleSearchSubmit =
        (event) => {
            event.preventDefault();

            if (page !== 1) {
                setPage(1);
            } else {
                fetchChildren();
            }
        };

    // ==================================================
    // RESET FILTERS
    // ==================================================

    const resetFilters = () => {
        setSearch("");
        setGender("");
        setStatus("");
        setPage(1);
    };

    // ==================================================
    // VIEW PROFILE
    // ==================================================

    const openProfile = (
        child
    ) => {
        setSelectedChild(child);

        navigate(
            `/admin/children/${child._id}`
        );
    };

    // ==================================================
    // FORMAT AGE
    // ==================================================

    const getAge = (child) => {
        if (
            child?.age !== null &&
            child?.age !== undefined
        ) {
            return `${child.age} yrs`;
        }

        if (
            child?.dateOfBirth
        ) {
            const dob =
                new Date(
                    child.dateOfBirth
                );

            if (
                !Number.isNaN(
                    dob.getTime()
                )
            ) {
                const today =
                    new Date();

                let age =
                    today.getFullYear() -
                    dob.getFullYear();

                const month =
                    today.getMonth() -
                    dob.getMonth();

                if (
                    month < 0 ||
                    (month === 0 &&
                        today.getDate() <
                            dob.getDate())
                ) {
                    age--;
                }

                return `${age} yrs`;
            }
        }

        return "—";
    };

    // ==================================================
    // DEVELOPMENT AREAS
    // ==================================================

    const getAreas = (
        areas
    ) => {
        if (
            !areas ||
            !Array.isArray(
                areas
            )
        ) {
            return [];
        }

        return areas
            .map((item) => {
                if (
                    typeof item ===
                    "string"
                ) {
                    return item;
                }

                return (
                    item?.name ||
                    item?.area ||
                    item?.title ||
                    ""
                );
            })
            .filter(Boolean)
            .slice(0, 3);
    };

    return (
        <div className="admin-page-shell">

            <AdminSidebar />

            <main className="admin-main-content">

                {/* ======================================
                    TOP BAR
                ====================================== */}

                <div className="admin-children-topbar">

                    <div>
                        <button
                            type="button"
                            className="admin-back-btn"
                            onClick={() =>
                                navigate(
                                    "/admin/dashboard"
                                )
                            }
                        >
                            <FaArrowLeft />
                            <span>
                                Back to Dashboard
                            </span>
                        </button>

                        <div className="admin-children-heading">
                            <div className="admin-children-heading-icon">
                                <FaChild />
                            </div>

                            <div>
                                <h1>
                                    Child Profile Management
                                </h1>

                                <p>
                                    Securely inspect
                                    child development
                                    information and
                                    care history.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="admin-refresh-btn"
                        onClick={
                            fetchChildren
                        }
                        disabled={
                            loading
                        }
                    >
                        <FaRedo
                            className={
                                loading
                                    ? "spin"
                                    : ""
                            }
                        />
                        Refresh
                    </button>

                </div>

                {/* ======================================
                    PRIVACY BANNER
                ====================================== */}

                <section className="child-privacy-banner">

                    <div className="privacy-banner-icon">
                        <FaShieldAlt />
                    </div>

                    <div>
                        <strong>
                            Controlled Child Data Access
                        </strong>

                        <p>
                            Child profiles contain
                            sensitive developmental
                            information. Access is
                            restricted to authorized
                            administrators and profile
                            access is recorded in the
                            audit history.
                        </p>
                    </div>

                </section>

                {/* ======================================
                    SUMMARY CARDS
                ====================================== */}

                <section className="children-summary-grid">

                    <div className="child-summary-card">
                        <div className="summary-card-icon">
                            <FaChild />
                        </div>

                        <div>
                            <span>
                                Total Profiles
                            </span>

                            <strong>
                                {pagination.total ||
                                    0}
                            </strong>
                        </div>
                    </div>

                    <div className="child-summary-card">
                        <div className="summary-card-icon">
                            <FaUsers />
                        </div>

                        <div>
                            <span>
                                Current Page
                            </span>

                            <strong>
                                {pagination.page ||
                                    1}
                            </strong>
                        </div>
                    </div>

                    <div className="child-summary-card">
                        <div className="summary-card-icon">
                            <FaHeartbeat />
                        </div>

                        <div>
                            <span>
                                Access Control
                            </span>

                            <strong>
                                Admin Only
                            </strong>
                        </div>
                    </div>

                </section>

                {/* ======================================
                    FILTERS
                ====================================== */}

                <section className="children-filter-card">

                    <div className="filter-title">
                        <FaFilter />

                        <div>
                            <h3>
                                Find Child Profile
                            </h3>

                            <p>
                                Search and filter
                                authorized profiles.
                            </p>
                        </div>
                    </div>

                    <form
                        className="children-filter-form"
                        onSubmit={
                            handleSearchSubmit
                        }
                    >

                        <div className="filter-search-box">
                            <FaSearch />

                            <input
                                type="text"
                                placeholder="Search by child name..."
                                value={search}
                                onChange={(event) =>
                                    setSearch(
                                        event.target
                                            .value
                                    )
                                }
                            />
                        </div>

                        <select
                            value={gender}
                            onChange={(event) => {
                                setGender(
                                    event.target
                                        .value
                                );
                                setPage(1);
                            }}
                        >
                            <option value="">
                                All Genders
                            </option>

                            <option value="Male">
                                Male
                            </option>

                            <option value="Female">
                                Female
                            </option>

                            <option value="Other">
                                Other
                            </option>
                        </select>

                        <select
                            value={status}
                            onChange={(event) => {
                                setStatus(
                                    event.target
                                        .value
                                );
                                setPage(1);
                            }}
                        >
                            <option value="">
                                All Status
                            </option>

                            <option value="active">
                                Active
                            </option>

                            <option value="inactive">
                                Inactive
                            </option>
                        </select>

                        <button
                            type="submit"
                            className="children-search-btn"
                        >
                            <FaSearch />
                            Search
                        </button>

                        <button
                            type="button"
                            className="children-reset-btn"
                            onClick={
                                resetFilters
                            }
                        >
                            <FaRedo />
                            Reset
                        </button>

                    </form>

                </section>

                {/* ======================================
                    ERROR
                ====================================== */}

                {error && (
                    <div className="children-error">
                        {error}

                        <button
                            type="button"
                            onClick={
                                fetchChildren
                            }
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* ======================================
                    CHILD TABLE
                ====================================== */}

                <section className="children-table-card">

                    <div className="children-table-header">

                        <div>
                            <h2>
                                Child Profiles
                            </h2>

                            <p>
                                Showing authorized
                                child records.
                            </p>
                        </div>

                        <span className="secure-access-badge">
                            <FaShieldAlt />
                            Secure Access
                        </span>

                    </div>

                    {loading ? (
                        <div className="children-loading">
                            <div className="loading-spinner" />
                            <p>
                                Loading child
                                profiles...
                            </p>
                        </div>
                    ) : children.length ===
                      0 ? (
                        <div className="children-empty">
                            <FaChild />

                            <h3>
                                No Child Profiles
                            </h3>

                            <p>
                                No child profiles
                                match the selected
                                filters.
                            </p>

                            <button
                                type="button"
                                onClick={
                                    resetFilters
                                }
                            >
                                Clear Filters
                            </button>
                        </div>
                    ) : (
                        <div className="children-table-wrapper">

                            <table className="children-table">

                                <thead>
                                    <tr>
                                        <th>
                                            Child
                                        </th>

                                        <th>
                                            Age
                                        </th>

                                        <th>
                                            Gender
                                        </th>

                                        <th>
                                            Height
                                        </th>

                                        <th>
                                            Weight
                                        </th>

                                        <th>
                                            Development
                                        </th>

                                        <th>
                                            Parent
                                        </th>

                                        <th>
                                            Status
                                        </th>

                                        <th>
                                            Action
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {children.map(
                                        (
                                            child
                                        ) => {
                                            const areas =
                                                getAreas(
                                                    child.developmentAreas
                                                );

                                            return (
                                                <tr
                                                    key={
                                                        child._id
                                                    }
                                                >
                                                    <td>
                                                        <div className="child-table-profile">

                                                            <div className="child-avatar">
                                                                {child.profileImage ? (
                                                                    <img
                                                                        src={
                                                                            getImageUrl(child.profileImage)
                                                                        }
                                                                        alt={
                                                                            child.name
                                                                        }
                                                                        onError={(e) => {
                                                                            e.target.style.display = "none";
                                                                        }}
                                                                    />
                                                                ) : (
                                                                    <FaChild />
                                                                )}
                                                            </div>

                                                            <div>
                                                                <strong>
                                                                    {
                                                                        child.name
                                                                    }
                                                                </strong>

                                                                <small>
                                                                    ID:{" "}
                                                                    {String(
                                                                        child._id
                                                                    ).slice(
                                                                        -8
                                                                    )}
                                                                </small>
                                                            </div>

                                                        </div>
                                                    </td>

                                                    <td>
                                                        <span className="table-info">
                                                            {
                                                                getAge(
                                                                    child
                                                                )
                                                            }
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <span className="gender-value">
                                                            <FaGenderless />
                                                            {
                                                                child.gender ||
                                                                "—"
                                                            }
                                                        </span>
                                                    </td>

                                                    <td>
                                                        {child.height
                                                            ? `${child.height} cm`
                                                            : "—"}
                                                    </td>

                                                    <td>
                                                        {child.weight
                                                            ? `${child.weight} kg`
                                                            : "—"}
                                                    </td>

                                                    <td>
                                                        <div className="development-tags">
                                                            {areas.length >
                                                            0 ? (
                                                                areas.map(
                                                                    (
                                                                        area,
                                                                        index
                                                                    ) => (
                                                                        <span
                                                                            key={
                                                                                `${area}-${index}`
                                                                            }
                                                                        >
                                                                            {
                                                                                area
                                                                            }
                                                                        </span>
                                                                    )
                                                                )
                                                            ) : (
                                                                <span className="muted-tag">
                                                                    Not
                                                                    recorded
                                                                </span>
                                                            )}
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <div className="parent-mini-info">
                                                            <FaUser />

                                                            <span>
                                                                {
                                                                    child
                                                                        .parent
                                                                        ?.name ||
                                                                    "Not linked"
                                                                }
                                                            </span>
                                                        </div>
                                                    </td>

                                                    <td>
                                                        <span
                                                            className={`child-status ${
                                                                child.isActive
                                                                    ? "active"
                                                                    : "inactive"
                                                            }`}
                                                        >
                                                            <FaCircle />

                                                            {child.isActive
                                                                ? "Active"
                                                                : "Inactive"}
                                                        </span>
                                                    </td>

                                                    <td>
                                                        <button
                                                            type="button"
                                                            className="view-child-btn"
                                                            onClick={() =>
                                                                openProfile(
                                                                    child
                                                                )
                                                            }
                                                        >
                                                            <FaEye />
                                                            View
                                                            <FaChevronRight />
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        }
                                    )}
                                </tbody>

                            </table>

                        </div>
                    )}

                    {/* ==================================
                        PAGINATION
                    ================================== */}

                    {!loading &&
                        children.length >
                            0 && (
                            <div className="children-pagination">

                                <button
                                    type="button"
                                    disabled={
                                        page <=
                                        1
                                    }
                                    onClick={() =>
                                        setPage(
                                            (
                                                current
                                            ) =>
                                                Math.max(
                                                    current -
                                                        1,
                                                    1
                                                )
                                        )
                                    }
                                >
                                    Previous
                                </button>

                                <span>
                                    Page{" "}
                                    <strong>
                                        {pagination.page ||
                                            page}
                                    </strong>{" "}
                                    of{" "}
                                    <strong>
                                        {pagination.totalPages ||
                                            1}
                                    </strong>
                                </span>

                                <button
                                    type="button"
                                    disabled={
                                        page >=
                                        (pagination.totalPages ||
                                            1)
                                    }
                                    onClick={() =>
                                        setPage(
                                            (
                                                current
                                            ) =>
                                                current +
                                                1
                                        )
                                    }
                                >
                                    Next
                                </button>

                            </div>
                        )}

                </section>

                {/* ======================================
                    FOOTER NOTE
                ====================================== */}

                <div className="children-security-footer">
                    <FaShieldAlt />

                    <span>
                        Child information is
                        restricted to authorized
                        administrative access.
                        Profile and report access
                        events are recorded for
                        accountability.
                    </span>
                </div>

            </main>

        </div>
    );
};

export default AdminChildren;