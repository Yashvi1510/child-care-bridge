import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

import {
    FaArrowLeft,
    FaBaby,
    FaCalendarAlt,
    FaCheckCircle,
    FaChevronRight,
    FaClock,
    FaDownload,
    FaEye,
    FaFileAlt,
    FaHeartbeat,
    FaHistory,
    FaInfoCircle,
    FaLanguage,
    FaNotesMedical,
    FaPhone,
    FaRedo,
    FaRulerVertical,
    FaShieldAlt,
    FaStethoscope,
    FaTasks,
    FaUser,
    FaUserCircle,
    FaWeight,
} from "react-icons/fa";

import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUrl";

import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";

import "./AdminChildProfile.css";

const AdminChildProfile = () => {
    const navigate = useNavigate();

    const { id } =
        useParams();

    const [child, setChild] =
        useState(null);

    const [progress, setProgress] =
        useState([]);

    const [screenings, setScreenings] =
        useState([]);

    const [auditLogs, setAuditLogs] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [activeTab, setActiveTab] =
        useState("overview");

    const [error, setError] =
        useState("");

    const token =
        localStorage.getItem(
            "ccb_token"
        ) ||
        localStorage.getItem(
            "token"
        );

    const config = useMemo(
        () => ({
            headers: {
                Authorization: `Bearer ${token}`,
            },
        }),
        [token]
    );

    // ==================================================
    // FETCH PROFILE
    // ==================================================

    const fetchProfile =
        useCallback(
            async () => {
                try {
                    setLoading(true);
                    setError("");

                    const response =
                        await api.get(
                            `/admin/children/${id}`,
                            config
                        );

                    setChild(
                        response.data?.child ||
                            null
                    );

                    setProgress(
                        response.data?.progress ||
                            []
                    );

                    setScreenings(
                        response.data
                            ?.screenings || []
                    );

                    const auditResponse =
                        await api.get(
                            `/admin/children/${id}/audit-logs`,
                            config
                        );

                    setAuditLogs(
                        auditResponse
                            .data?.logs || []
                    );
                } catch (err) {
                    console.error(
                        "FETCH CHILD PROFILE ERROR:",
                        err
                    );

                    setError(
                        err.response
                            ?.data
                            ?.message ||
                            "Unable to load child profile."
                    );
                } finally {
                    setLoading(false);
                }
            },
            [id, config]
        );

    useEffect(() => {
        fetchProfile();
    }, [fetchProfile]);

    // ==================================================
    // AGE
    // ==================================================

    const getAge = () => {
        if (
            child?.age !== null &&
            child?.age !== undefined
        ) {
            return `${child.age} years`;
        }

        if (
            child?.dateOfBirth
        ) {
            const dob =
                new Date(
                    child.dateOfBirth
                );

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

            return `${age} years`;
        }

        return "Not recorded";
    };

    // ==================================================
    // DATE
    // ==================================================

    const formatDate = (
        value
    ) => {
        if (!value) {
            return "Not recorded";
        }

        const date =
            new Date(value);

        if (
            Number.isNaN(
                date.getTime()
            )
        ) {
            return "Not recorded";
        }

        return date.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
            }
        );
    };

    // ==================================================
    // DEVELOPMENT AREAS
    // ==================================================

    const getAreas = () => {
        const areas =
            child?.developmentAreas;

        if (
            !Array.isArray(
                areas
            )
        ) {
            return [];
        }

        return areas
            .map((area) => {
                if (
                    typeof area ===
                    "string"
                ) {
                    return area;
                }

                return (
                    area?.name ||
                    area?.area ||
                    area?.title ||
                    ""
                );
            })
            .filter(Boolean);
    };

    // ==================================================
    // REPORTS
    // ==================================================

    const reports =
        child?.uploadedReports ||
        [];

    // ==================================================
    // VIEW REPORT
    // ==================================================

    const handleViewReport =
        async (
            index
        ) => {
            try {
                const response =
                    await api.get(
                        `/admin/children/${id}/reports/${index}`,
                        config
                    );

                const url =
                    response.data
                        ?.report
                        ?.url;

                if (!url) {
                    alert(
                        "This report does not have a viewable file."
                    );

                    return;
                }

                window.open(
                    url,
                    "_blank",
                    "noopener,noreferrer"
                );

                fetchProfile();
            } catch (err) {
                console.error(
                    "VIEW REPORT ERROR:",
                    err
                );

                alert(
                    err.response
                        ?.data
                        ?.message ||
                        "Unable to open report."
                );
            }
        };

    // ==================================================
    // PROGRESS SCORE
    // ==================================================

    const getScoreClass = (
        score
    ) => {
        const numeric =
            Number(score);

        if (
            numeric >= 75
        ) {
            return "score-high";
        }

        if (
            numeric >= 45
        ) {
            return "score-medium";
        }

        return "score-low";
    };

    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {
        return (
            <div className="admin-page-shell">

                <AdminSidebar />

                <main className="admin-main-content">

                    <div className="child-profile-loading">

                        <div className="profile-loading-spinner" />

                        <h3>
                            Loading Child Profile
                        </h3>

                        <p>
                            Retrieving
                            authorized profile
                            information securely...
                        </p>

                    </div>

                </main>

            </div>
        );
    }

    // ==================================================
    // ERROR
    // ==================================================

    if (error || !child) {
        return (
            <div className="admin-page-shell">

                <AdminSidebar />

                <main className="admin-main-content">

                    <div className="child-profile-error">

                        <FaInfoCircle />

                        <h2>
                            Unable to Open Profile
                        </h2>

                        <p>
                            {error ||
                                "The requested child profile could not be found."}
                        </p>

                        <div className="profile-error-actions">

                            <button
                                type="button"
                                onClick={
                                    fetchProfile
                                }
                            >
                                <FaRedo />
                                Try Again
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate(
                                        "/admin/children"
                                    )
                                }
                            >
                                <FaArrowLeft />
                                Back to Children
                            </button>

                        </div>

                    </div>

                </main>

            </div>
        );
    }

    return (
        <div className="admin-page-shell">

            <AdminSidebar />

            <main className="admin-main-content">

                {/* ======================================
                    HEADER
                ====================================== */}

                <div className="child-profile-topbar">

                    <div>

                        <button
                            type="button"
                            className="child-profile-back"
                            onClick={() =>
                                navigate(
                                    "/admin/children"
                                )
                            }
                        >
                            <FaArrowLeft />
                            Back to Children
                        </button>

                        <div className="child-profile-heading">

                            <div className="child-large-avatar">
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
                                    <FaBaby />
                                )}
                            </div>

                            <div>
                                <div className="child-title-row">

                                    <h1>
                                        {
                                            child.name
                                        }
                                    </h1>

                                    <span
                                        className={`profile-status ${
                                            child.isActive
                                                ? "active"
                                                : "inactive"
                                        }`}
                                    >
                                        <span />
                                        {child.isActive
                                            ? "Active Profile"
                                            : "Inactive Profile"}
                                    </span>

                                </div>

                                <p>
                                    Child ID:{" "}
                                    {child._id}
                                </p>

                                <div className="profile-secure-label">
                                    <FaShieldAlt />
                                    Authorized Admin
                                    View
                                </div>

                            </div>

                        </div>

                    </div>

                    <div className="child-profile-actions">

                        <button
                            type="button"
                            onClick={
                                fetchProfile
                            }
                        >
                            <FaRedo />
                            Refresh
                        </button>

                    </div>

                </div>

                {/* ======================================
                    ACCESS WARNING
                ====================================== */}

                <div className="profile-access-banner">

                    <FaShieldAlt />

                    <div>

                        <strong>
                            Sensitive Child Information
                        </strong>

                        <p>
                            This profile contains
                            developmental,
                            therapy, screening and
                            uploaded-report
                            information. Your access
                            has been recorded in the
                            administrative audit log.
                        </p>

                    </div>

                </div>

                {/* ======================================
                    BASIC INFORMATION
                ====================================== */}

                <section className="child-info-card">

                    <div className="section-title">

                        <div className="section-title-icon">
                            <FaUser />
                        </div>

                        <div>
                            <h2>
                                Basic Information
                            </h2>

                            <p>
                                Core child profile
                                information.
                            </p>
                        </div>

                    </div>

                    <div className="basic-info-grid">

                        <div className="basic-info-item">
                            <span>
                                <FaBaby />
                                Child Name
                            </span>

                            <strong>
                                {
                                    child.name ||
                                    "Not recorded"
                                }
                            </strong>
                        </div>

                        <div className="basic-info-item">
                            <span>
                                <FaCalendarAlt />
                                Age
                            </span>

                            <strong>
                                {getAge()}
                            </strong>
                        </div>

                        <div className="basic-info-item">
                            <span>
                                <FaUserCircle />
                                Gender
                            </span>

                            <strong>
                                {
                                    child.gender ||
                                    "Not recorded"
                                }
                            </strong>
                        </div>

                        <div className="basic-info-item">
                            <span>
                                <FaRulerVertical />
                                Height
                            </span>

                            <strong>
                                {child.height
                                    ? `${child.height} cm`
                                    : "Not recorded"}
                            </strong>
                        </div>

                        <div className="basic-info-item">
                            <span>
                                <FaWeight />
                                Weight
                            </span>

                            <strong>
                                {child.weight
                                    ? `${child.weight} kg`
                                    : "Not recorded"}
                            </strong>
                        </div>

                        <div className="basic-info-item">
                            <span>
                                <FaCalendarAlt />
                                Profile Created
                            </span>

                            <strong>
                                {formatDate(
                                    child.createdAt
                                )}
                            </strong>
                        </div>

                    </div>

                </section>

                {/* ======================================
                    PARENT ACCOUNT
                ====================================== */}

                <section className="child-info-card">

                    <div className="section-title">

                        <div className="section-title-icon">
                            <FaUser />
                        </div>

                        <div>
                            <h2>
                                Parent Account
                            </h2>

                            <p>
                                Account associated
                                with this child.
                            </p>
                        </div>

                    </div>

                    <div className="parent-account-box">

                        <div className="parent-account-avatar">
                            <FaUser />
                        </div>

                        <div className="parent-account-main">

                            <h3>
                                {
                                    child.parent
                                        ?.name ||
                                    "Parent not linked"
                                }
                            </h3>

                            <div className="parent-account-details">

                                <span>
                                    <FaUserCircle />
                                    Parent Account
                                </span>

                                {child.parent
                                    ?.email && (
                                    <span>
                                        <FaInfoCircle />
                                        {
                                            child
                                                .parent
                                                .email
                                        }
                                    </span>
                                )}

                                {child.parent
                                    ?.phone && (
                                    <span>
                                        <FaPhone />
                                        {
                                            child
                                                .parent
                                                .phone
                                        }
                                    </span>
                                )}

                                {child.parent
                                    ?.language && (
                                    <span>
                                        <FaLanguage />
                                        {
                                            child
                                                .parent
                                                .language
                                        }
                                    </span>
                                )}

                            </div>

                        </div>

                        <span
                            className={`parent-account-status ${
                                child.parent
                                    ?.isActive
                                    ? "active"
                                    : "inactive"
                            }`}
                        >
                            {child.parent
                                ?.isActive
                                ? "Active Account"
                                : "Inactive Account"}
                        </span>

                    </div>

                </section>

                {/* ======================================
                    TABS
                ====================================== */}

                <section className="child-details-card">

                    <div className="child-tabs">

                        <button
                            type="button"
                            className={
                                activeTab ===
                                "overview"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                setActiveTab(
                                    "overview"
                                )
                            }
                        >
                            <FaHeartbeat />
                            Overview
                        </button>

                        <button
                            type="button"
                            className={
                                activeTab ===
                                "therapy"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                setActiveTab(
                                    "therapy"
                                )
                            }
                        >
                            <FaStethoscope />
                            Therapy
                        </button>

                        <button
                            type="button"
                            className={
                                activeTab ===
                                "progress"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                setActiveTab(
                                    "progress"
                                )
                            }
                        >
                            <FaHeartbeat />
                            Progress
                        </button>

                        <button
                            type="button"
                            className={
                                activeTab ===
                                "activities"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                setActiveTab(
                                    "activities"
                                )
                            }
                        >
                            <FaTasks />
                            Activities
                        </button>

                        <button
                            type="button"
                            className={
                                activeTab ===
                                "screenings"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                setActiveTab(
                                    "screenings"
                                )
                            }
                        >
                            <FaNotesMedical />
                            Screenings
                        </button>

                        <button
                            type="button"
                            className={
                                activeTab ===
                                "reports"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                setActiveTab(
                                    "reports"
                                )
                            }
                        >
                            <FaFileAlt />
                            Reports
                        </button>

                        <button
                            type="button"
                            className={
                                activeTab ===
                                "audit"
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                setActiveTab(
                                    "audit"
                                )
                            }
                        >
                            <FaHistory />
                            Audit History
                        </button>

                    </div>

                    {/* ==================================
                        OVERVIEW
                    ================================== */}

                    {activeTab ===
                        "overview" && (
                        <div className="tab-content">

                            <div className="development-section">

                                <div className="content-section-heading">
                                    <h3>
                                        Development Areas
                                    </h3>

                                    <p>
                                        Development
                                        areas recorded
                                        for this child.
                                    </p>
                                </div>

                                {getAreas()
                                    .length >
                                0 ? (
                                    <div className="development-area-grid">

                                        {getAreas().map(
                                            (
                                                area,
                                                index
                                            ) => (
                                                <div
                                                    className="development-area-card"
                                                    key={`${area}-${index}`}
                                                >
                                                    <FaHeartbeat />

                                                    <span>
                                                        {
                                                            area
                                                        }
                                                    </span>
                                                </div>
                                            )
                                        )}

                                    </div>
                                ) : (
                                    <div className="no-data-box">
                                        No development
                                        areas have been
                                        recorded.
                                    </div>
                                )}

                            </div>

                            <div className="overview-stat-grid">

                                <div className="overview-stat">
                                    <FaStethoscope />

                                    <div>
                                        <span>
                                            Therapy
                                            Records
                                        </span>

                                        <strong>
                                            {
                                                (
                                                    child.therapyHistory ||
                                                    []
                                                )
                                                    .length
                                            }
                                        </strong>
                                    </div>
                                </div>

                                <div className="overview-stat">
                                    <FaHeartbeat />

                                    <div>
                                        <span>
                                            Progress
                                            Records
                                        </span>

                                        <strong>
                                            {
                                                progress.length
                                            }
                                        </strong>
                                    </div>
                                </div>

                                <div className="overview-stat">
                                    <FaNotesMedical />

                                    <div>
                                        <span>
                                            Screening
                                            Records
                                        </span>

                                        <strong>
                                            {
                                                screenings.length
                                            }
                                        </strong>
                                    </div>
                                </div>

                                <div className="overview-stat">
                                    <FaFileAlt />

                                    <div>
                                        <span>
                                            Uploaded
                                            Reports
                                        </span>

                                        <strong>
                                            {
                                                reports.length
                                            }
                                        </strong>
                                    </div>
                                </div>

                            </div>

                        </div>
                    )}

                    {/* ==================================
                        THERAPY
                    ================================== */}

                    {activeTab ===
                        "therapy" && (
                        <div className="tab-content">

                            <div className="content-section-heading">
                                <h3>
                                    Therapy History
                                </h3>

                                <p>
                                    Recorded therapy
                                    and professional
                                    care history.
                                </p>
                            </div>

                            {Array.isArray(
                                child.therapyHistory
                            ) &&
                            child
                                .therapyHistory
                                .length >
                                0 ? (
                                <div className="timeline">

                                    {child.therapyHistory.map(
                                        (
                                            therapy,
                                            index
                                        ) => (
                                            <div
                                                className="timeline-item"
                                                key={
                                                    index
                                                }
                                            >

                                                <div className="timeline-dot">
                                                    <FaStethoscope />
                                                </div>

                                                <div className="timeline-content">

                                                    <div className="timeline-top">
                                                        <h4>
                                                            {typeof therapy ===
                                                            "string"
                                                                ? therapy
                                                                : therapy
                                                                      ?.therapyType ||
                                                                  therapy
                                                                      ?.type ||
                                                                  "Therapy Session"}
                                                        </h4>

                                                        <span>
                                                            {formatDate(
                                                                therapy
                                                                    ?.date ||
                                                                    therapy
                                                                        ?.sessionDate ||
                                                                    therapy
                                                                        ?.createdAt
                                                            )}
                                                        </span>
                                                    </div>

                                                    {therapy
                                                        ?.therapist && (
                                                        <p>
                                                            Therapist:{" "}
                                                            {
                                                                therapy.therapist
                                                            }
                                                        </p>
                                                    )}

                                                    {therapy
                                                        ?.notes && (
                                                        <p>
                                                            {
                                                                therapy.notes
                                                            }
                                                        </p>
                                                    )}

                                                </div>

                                            </div>
                                        )
                                    )}

                                </div>
                            ) : (
                                <div className="no-data-box">
                                    No therapy history
                                    has been
                                    recorded.
                                </div>
                            )}

                        </div>
                    )}

                    {/* ==================================
                        PROGRESS
                    ================================== */}

                    {activeTab ===
                        "progress" && (
                        <div className="tab-content">

                            <div className="content-section-heading">
                                <h3>
                                    Development Progress
                                </h3>

                                <p>
                                    Progress records
                                    submitted for
                                    different
                                    development
                                    categories.
                                </p>
                            </div>

                            {progress.length >
                            0 ? (
                                <div className="progress-record-list">

                                    {progress.map(
                                        (
                                            item,
                                            index
                                        ) => (
                                            <div
                                                className="progress-record"
                                                key={
                                                    item._id ||
                                                    index
                                                }
                                            >

                                                <div className="progress-record-main">

                                                    <div className="progress-record-title">
                                                        <span>
                                                            {
                                                                item.category ||
                                                                "Development"
                                                            }
                                                        </span>

                                                        <strong
                                                            className={getScoreClass(
                                                                item.score
                                                            )}
                                                        >
                                                            {item.score ??
                                                                0}
                                                            %
                                                        </strong>
                                                    </div>

                                                    <div className="progress-bar">
                                                        <div
                                                            style={{
                                                                width: `${Math.min(
                                                                    Math.max(
                                                                        Number(
                                                                            item.score
                                                                        ) ||
                                                                            0,
                                                                        0
                                                                    ),
                                                                    100
                                                                )}%`,
                                                            }}
                                                        />
                                                    </div>

                                                    <div className="progress-meta">

                                                        <span>
                                                            <FaCalendarAlt />
                                                            {formatDate(
                                                                item.recordedAt ||
                                                                    item.createdAt
                                                            )}
                                                        </span>

                                                        <span>
                                                            <FaTasks />
                                                            Activities:{" "}
                                                            {item.activitiesCompleted ??
                                                                0}
                                                        </span>

                                                    </div>

                                                    {item.notes && (
                                                        <p className="progress-note">
                                                            {
                                                                item.notes
                                                            }
                                                        </p>
                                                    )}

                                                </div>

                                            </div>
                                        )
                                    )}

                                </div>
                            ) : (
                                <div className="no-data-box">
                                    No progress
                                    records have been
                                    recorded.
                                </div>
                            )}

                        </div>
                    )}

                    {/* ==================================
                        ACTIVITIES
                    ================================== */}

                    {activeTab ===
                        "activities" && (
                        <div className="tab-content">

                            <div className="content-section-heading">
                                <h3>
                                    Activities
                                </h3>

                                <p>
                                    Activities
                                    associated with
                                    the child's
                                    development.
                                </p>
                            </div>

                            {Array.isArray(
                                child.activities
                            ) &&
                            child
                                .activities
                                .length >
                                0 ? (
                                <div className="activity-grid">

                                    {child.activities.map(
                                        (
                                            activity,
                                            index
                                        ) => (
                                            <div
                                                className="activity-card"
                                                key={
                                                    index
                                                }
                                            >

                                                <div className="activity-icon">
                                                    <FaTasks />
                                                </div>

                                                <div>
                                                    <h4>
                                                        {typeof activity ===
                                                        "string"
                                                            ? activity
                                                            : activity
                                                                  ?.name ||
                                                              activity
                                                                  ?.title ||
                                                              "Activity"}
                                                    </h4>

                                                    {activity
                                                        ?.category && (
                                                        <span>
                                                            {
                                                                activity.category
                                                            }
                                                        </span>
                                                    )}

                                                    {activity
                                                        ?.completed !==
                                                        undefined && (
                                                        <div className="activity-complete">
                                                            {activity.completed ? (
                                                                <>
                                                                    <FaCheckCircle />
                                                                    Completed
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <FaClock />
                                                                    Pending
                                                                </>
                                                            )}
                                                        </div>
                                                    )}

                                                </div>

                                            </div>
                                        )
                                    )}

                                </div>
                            ) : (
                                <div className="no-data-box">
                                    No activities
                                    have been
                                    recorded.
                                </div>
                            )}

                        </div>
                    )}

                    {/* ==================================
                        SCREENINGS
                    ================================== */}

                    {activeTab ===
                        "screenings" && (
                        <div className="tab-content">

                            <div className="content-section-heading">
                                <h3>
                                    Screening History
                                </h3>

                                <p>
                                    Previous CareBridge
                                    screening
                                    records.
                                </p>
                            </div>

                            {screenings.length >
                            0 ? (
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
                                                    index
                                                }
                                            >

                                                <div className="screening-icon">
                                                    <FaNotesMedical />
                                                </div>

                                                <div className="screening-main">

                                                    <div className="screening-title-row">

                                                        <h4>
                                                            Screening{" "}
                                                            #
                                                            {screenings.length -
                                                                index}
                                                        </h4>

                                                        <span>
                                                            {formatDate(
                                                                screening.createdAt ||
                                                                    screening.date
                                                            )}
                                                        </span>

                                                    </div>

                                                    {screening
                                                        .overallLevel && (
                                                        <div className="screening-level">
                                                            {
                                                                screening.overallLevel
                                                            }
                                                        </div>
                                                    )}

                                                    {screening
                                                        .concerns
                                                        ?.length >
                                                        0 && (
                                                        <div className="screening-detail">
                                                            <strong>
                                                                Concerns
                                                            </strong>

                                                            <ul>
                                                                {screening.concerns.map(
                                                                    (
                                                                        concern,
                                                                        concernIndex
                                                                    ) => (
                                                                        <li
                                                                            key={
                                                                                concernIndex
                                                                            }
                                                                        >
                                                                            {typeof concern ===
                                                                            "string"
                                                                                ? concern
                                                                                : concern?.title ||
                                                                                  concern?.name ||
                                                                                  "Concern"}
                                                                        </li>
                                                                    )
                                                                )}
                                                            </ul>
                                                        </div>
                                                    )}

                                                    {screening
                                                        .strengths
                                                        ?.length >
                                                        0 && (
                                                        <div className="screening-detail">
                                                            <strong>
                                                                Strengths
                                                            </strong>

                                                            <ul>
                                                                {screening.strengths.map(
                                                                    (
                                                                        strength,
                                                                        strengthIndex
                                                                    ) => (
                                                                        <li
                                                                            key={
                                                                                strengthIndex
                                                                            }
                                                                        >
                                                                            {typeof strength ===
                                                                            "string"
                                                                                ? strength
                                                                                : strength?.title ||
                                                                                  strength?.name ||
                                                                                  "Strength"}
                                                                        </li>
                                                                    )
                                                                )}
                                                            </ul>
                                                        </div>
                                                    )}

                                                </div>

                                            </div>
                                        )
                                    )}

                                </div>
                            ) : (
                                <div className="no-data-box">
                                    No screening
                                    history is
                                    available.
                                </div>
                            )}

                        </div>
                    )}

                    {/* ==================================
                        REPORTS
                    ================================== */}

                    {activeTab ===
                        "reports" && (
                        <div className="tab-content">

                            <div className="content-section-heading">
                                <h3>
                                    Uploaded Reports
                                </h3>

                                <p>
                                    Reports uploaded
                                    through the child
                                    profile.
                                </p>
                            </div>

                            {reports.length >
                            0 ? (
                                <div className="reports-list">

                                    {reports.map(
                                        (
                                            report,
                                            index
                                        ) => (
                                            <div
                                                className="report-card"
                                                key={
                                                    index
                                                }
                                            >

                                                <div className="report-icon">
                                                    <FaFileAlt />
                                                </div>

                                                <div className="report-info">

                                                    <h4>
                                                        {report
                                                            ?.name ||
                                                            report
                                                                ?.fileName ||
                                                            `Child Report ${
                                                                index +
                                                                1
                                                            }`}
                                                    </h4>

                                                    <p>
                                                        Uploaded:{" "}
                                                        {formatDate(
                                                            report
                                                                ?.uploadedAt ||
                                                                report
                                                                    ?.createdAt
                                                        )}
                                                    </p>

                                                    {report
                                                        ?.type && (
                                                        <span>
                                                            {
                                                                report.type
                                                            }
                                                        </span>
                                                    )}

                                                </div>

                                                <button
                                                    type="button"
                                                    className="report-view-btn"
                                                    onClick={() =>
                                                        handleViewReport(
                                                            index
                                                        )
                                                    }
                                                >
                                                    <FaEye />
                                                    View Report
                                                </button>

                                            </div>
                                        )
                                    )}

                                </div>
                            ) : (
                                <div className="no-data-box">
                                    No uploaded
                                    reports are
                                    available.
                                </div>
                            )}

                        </div>
                    )}

                    {/* ==================================
                        AUDIT
                    ================================== */}

                    {activeTab ===
                        "audit" && (
                        <div className="tab-content">

                            <div className="content-section-heading">
                                <h3>
                                    Access Audit History
                                </h3>

                                <p>
                                    Administrative
                                    access events
                                    associated with
                                    this child
                                    profile.
                                </p>
                            </div>

                            {auditLogs.length >
                            0 ? (
                                <div className="audit-list">

                                    {auditLogs.map(
                                        (
                                            log,
                                            index
                                        ) => (
                                            <div
                                                className="audit-item"
                                                key={
                                                    log._id ||
                                                    index
                                                }
                                            >

                                                <div className="audit-icon">
                                                    <FaShieldAlt />
                                                </div>

                                                <div className="audit-main">

                                                    <strong>
                                                        {log.action
                                                            ?.replaceAll(
                                                                "_",
                                                                " "
                                                            ) ||
                                                            "ACCESS EVENT"}
                                                    </strong>

                                                    <span>
                                                        Admin:{" "}
                                                        {log
                                                            .admin
                                                            ?.name ||
                                                            "Administrator"}
                                                    </span>

                                                    <small>
                                                        {
                                                            log
                                                                .admin
                                                                ?.email
                                                        }
                                                    </small>

                                                </div>

                                                <div className="audit-time">

                                                    <span>
                                                        {formatDate(
                                                            log.createdAt
                                                        )}
                                                    </span>

                                                    <small>
                                                        {log.createdAt
                                                            ? new Date(
                                                                  log.createdAt
                                                              ).toLocaleTimeString(
                                                                  "en-IN",
                                                                  {
                                                                      hour: "2-digit",
                                                                      minute: "2-digit",
                                                                  }
                                                              )
                                                            : ""}
                                                    </small>

                                                </div>

                                            </div>
                                        )
                                    )}

                                </div>
                            ) : (
                                <div className="no-data-box">
                                    No audit events
                                    available.
                                </div>
                            )}

                        </div>
                    )}

                </section>

                {/* ======================================
                    FINAL PRIVACY NOTE
                ====================================== */}

                <div className="profile-bottom-security">

                    <FaShieldAlt />

                    <div>
                        <strong>
                            Privacy & Accountability
                        </strong>

                        <p>
                            Administrative access
                            to this child profile is
                            logged. Only authorized
                            administrators should
                            access information that is
                            necessary for platform
                            operations.
                        </p>
                    </div>

                </div>

            </main>

        </div>
    );
};

export default AdminChildProfile;