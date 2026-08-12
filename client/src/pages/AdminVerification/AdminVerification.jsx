
import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";

import { useNavigate } from "react-router-dom";
import axios from "axios";

import {
    FaArrowLeft,
    FaCheckCircle,
    FaClock,
    FaExclamationCircle,
    FaEye,
    FaFileAlt,
    FaFilter,
    FaIdCard,
    FaRedo,
    FaSearch,
    FaTimes,
    FaTimesCircle,
    FaUserCheck,
    FaUserMd,
    FaUserNurse,
    FaBriefcase,
    FaRupeeSign,
    FaLanguage,
} from "react-icons/fa";

import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";
import { getImageUrl } from "../../utils/imageUrl";
import "./AdminVerification.css";

const API_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const apiRequest = async (method, endpoint, data = null) => {
    const token =
        localStorage.getItem("ccb_token") ||
        localStorage.getItem("token");

    if (!token) {
        throw new Error("Your session has expired. Please log in again.");
    }

    const config = {
        method,
        url: `${API_URL}${endpoint}`,
        timeout: 15000,
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    if (data !== null) {
        config.data = data;
        config.headers["Content-Type"] = "application/json";
    }

    return axios(config);
};

const extractProfessionals = (response) => {
    const data = response?.data;

    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.professionals)) return data.professionals;
    if (Array.isArray(data?.users)) return data.users;
    if (Array.isArray(data?.verificationRequests)) {
        return data.verificationRequests;
    }
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.data?.professionals)) {
        return data.data.professionals;
    }
    if (Array.isArray(data?.data?.users)) {
        return data.data.users;
    }

    return [];
};

const normalizeStatus = (professional) => {
    const value =
        professional?.verificationStatus ||
        professional?.verification?.status ||
        "pending";

    const status = String(value).toLowerCase().trim();

    if (status === "approved") return "verified";

    if (["pending", "verified", "rejected"].includes(status)) {
        return status;
    }

    return "pending";
};

const getProfessionalName = (professional) => {
    if (professional?.name) return professional.name;

    if (professional?.firstName || professional?.lastName) {
        return `${professional?.firstName || ""} ${professional?.lastName || ""
            }`.trim();
    }

    return "Unknown Professional";
};

const getDocumentValue = (professional) => {
    const doc =
        professional?.verificationDocument ||
        professional?.verification?.document ||
        professional?.document ||
        "";

    if (!doc) return "";

    if (
        doc.startsWith("http://") ||
        doc.startsWith("https://") ||
        doc.startsWith("blob:")
    ) {
        return doc;
    }

    const clean = doc.startsWith("/") ? doc : `/${doc}`;
    const baseUrl = API_URL.replace(/\/api\/?$/, "");
    return `${baseUrl}${clean}`;
};

const getProfessionalId = (professional) => {
    const id =
        professional?.userId ||
        professional?.user?._id ||
        professional?.user ||
        professional?._id ||
        professional?.id ||
        "";

    return typeof id === "object" && id !== null
        ? String(id._id || "")
        : String(id);
};

const normalizeRole = (professional) =>
    String(professional?.role || "").toLowerCase().trim();

const getRoleLabel = (role) => {
    if (role === "doctor") return "Doctor";
    if (role === "therapist") return "Therapist";
    return role || "Professional";
};

const getRoleIcon = (role) =>
    role === "doctor" ? <FaUserMd /> : <FaUserNurse />;

const getLanguages = (professional) => {
    const languages =
        professional?.languages ||
        professional?.languagesSpoken;

    if (Array.isArray(languages)) {
        return languages.join(", ") || "Not specified";
    }

    return languages || "Not specified";
};

function AdminVerification() {
    const navigate = useNavigate();

    const [professionals, setProfessionals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("pending");
    const [roleFilter, setRoleFilter] = useState("all");

    const [selectedProfessional, setSelectedProfessional] = useState(null);
    const [showDetails, setShowDetails] = useState(false);
    const [showRejectModal, setShowRejectModal] = useState(false);

    const [rejectReason, setRejectReason] = useState("");
    const [processingId, setProcessingId] = useState(null);

    const [actionMessage, setActionMessage] = useState({
        type: "",
        text: "",
    });



    const fetchProfessionals = useCallback(async (isRefresh = false) => {
        try {
            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            setError("");

            const response = await apiRequest(
                "GET",
                "/admin/professionals"
            );

            let list = extractProfessionals(response);

            list = list
                .filter((professional) => {
                    const role = normalizeRole(professional);

                    return role === "doctor" || role === "therapist";
                })
                .map((professional) => {
                    const status = normalizeStatus(professional);

                    return {
                        ...professional,
                        verificationStatus: status,
                    };
                });

            list.sort((a, b) => {
                const aPending =
                    normalizeStatus(a) === "pending" ? 0 : 1;

                const bPending =
                    normalizeStatus(b) === "pending" ? 0 : 1;

                return aPending - bPending;
            });

            setProfessionals(list);
        } catch (err) {
            console.error(
                "VERIFICATION FETCH ERROR:",
                err?.response?.data || err
            );

            setProfessionals([]);

            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to load verification requests."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchProfessionals();
    }, [fetchProfessionals]);

    useEffect(() => {
        if (!actionMessage.text) return undefined;

        const timer = setTimeout(() => {
            setActionMessage({ type: "", text: "" });
        }, 5000);

        return () => clearTimeout(timer);
    }, [actionMessage]);

    const filteredProfessionals = useMemo(() => {
        const searchText = search.trim().toLowerCase();

        return professionals.filter((professional) => {
            const name = getProfessionalName(professional).toLowerCase();
            const email = String(professional.email || "").toLowerCase();
            const phone = String(
                professional.phone || professional.mobile || ""
            ).toLowerCase();
            const specialization = String(
                professional.specialization || ""
            ).toLowerCase();

            const status = normalizeStatus(professional);
            const role = normalizeRole(professional);

            const matchesSearch =
                !searchText ||
                name.includes(searchText) ||
                email.includes(searchText) ||
                phone.includes(searchText) ||
                specialization.includes(searchText);

            const matchesStatus =
                statusFilter === "all" || status === statusFilter;

            const matchesRole =
                roleFilter === "all" || role === roleFilter;

            return matchesSearch && matchesStatus && matchesRole;
        });
    }, [professionals, search, statusFilter, roleFilter]);

    const statistics = useMemo(() => {
        const result = {
            total: professionals.length,
            pending: 0,
            verified: 0,
            rejected: 0,
            doctors: 0,
            therapists: 0,
        };

        professionals.forEach((professional) => {
            const status = normalizeStatus(professional);
            const role = normalizeRole(professional);

            if (status === "pending") result.pending += 1;
            if (status === "verified") result.verified += 1;
            if (status === "rejected") result.rejected += 1;
            if (role === "doctor") result.doctors += 1;
            if (role === "therapist") result.therapists += 1;
        });

        return result;
    }, [professionals]);

    const showMessage = (type, text) => {
        setActionMessage({ type, text });
    };

    const handleViewDetails = (professional) => {
        setSelectedProfessional(professional);
        setShowDetails(true);
    };

    const closeDetails = () => {
        setShowDetails(false);
        setSelectedProfessional(null);
    };

    const updateVerification = async (
        professional,
        status,
        reason = ""
    ) => {
        const id = getProfessionalId(professional);

        if (!id) {
            showMessage(
                "error",
                "The User ID is missing. Check the backend professionals response."
            );
            return;
        }

        if (!["pending", "verified", "rejected"].includes(status)) {
            showMessage("error", "Invalid verification status.");
            return;
        }

        if (status === "rejected" && !reason.trim()) {
            showMessage("error", "Please provide a rejection reason.");
            return;
        }

        try {
            setProcessingId(id);
            setActionMessage({ type: "", text: "" });

            await apiRequest(
                "PATCH",
                `/admin/users/${encodeURIComponent(id)}/verification`,
                {
                    verificationStatus: status,
                    verificationReason:
                        status === "rejected" ? reason.trim() : "",
                }
            );

            showMessage(
                "success",
                status === "verified"
                    ? `${getProfessionalName(professional)} has been verified successfully.`
                    : status === "rejected"
                        ? "Professional verification was rejected."
                        : "Professional verification is pending again."
            );

            setShowRejectModal(false);
            setShowDetails(false);
            setSelectedProfessional(null);
            setRejectReason("");

            await fetchProfessionals(true);
        } catch (err) {
            console.error("VERIFICATION UPDATE ERROR:", err);

            const code = err?.response?.status;

            showMessage(
                "error",
                err?.response?.data?.message ||
                (code === 401
                    ? "Your session has expired. Please log in again."
                    : code === 403
                        ? "Only an authorized admin can change verification status."
                        : code === 404
                            ? "Verification route or professional was not found."
                            : err?.message ||
                            "Unable to update verification status.")
            );
        } finally {
            setProcessingId(null);
        }
    };

    const handleApprove = (professional) => {
        const confirmed = window.confirm(
            `Verify ${getProfessionalName(professional)} as a CareBridge professional?`
        );

        if (confirmed) {
            updateVerification(professional, "verified");
        }
    };

    const openRejectModal = (professional) => {
        setSelectedProfessional(professional);
        setRejectReason("");
        setShowDetails(false);
        setShowRejectModal(true);
    };

    const closeRejectModal = () => {
        if (processingId !== null) return;

        setShowRejectModal(false);
        setRejectReason("");
        setSelectedProfessional(null);
    };

    const handleReject = async () => {
        if (!selectedProfessional) return;

        if (!rejectReason.trim()) {
            showMessage("error", "Please provide a rejection reason.");
            return;
        }

        await updateVerification(
            selectedProfessional,
            "rejected",
            rejectReason
        );
    };

    const handleResetPending = (professional) => {
        const confirmed = window.confirm(
            `Move ${getProfessionalName(professional)} back to pending verification?`
        );

        if (confirmed) {
            updateVerification(professional, "pending");
        }
    };

    const renderStatus = (professional) => {
        const status = normalizeStatus(professional);

        if (status === "verified") {
            return (
                <span className="verification-status approved">
                    <FaCheckCircle /> Verified
                </span>
            );
        }

        if (status === "rejected") {
            return (
                <span className="verification-status rejected">
                    <FaTimesCircle /> Rejected
                </span>
            );
        }

        return (
            <span className="verification-status pending">
                <FaClock /> Pending
            </span>
        );
    };

    if (loading) {
        return (
            <div className="admin-layout">
                <AdminSidebar />
                <main className="admin-main verification-page">
                    <div className="verification-loading">
                        <div className="verification-spinner" />
                        <h3>Loading Verification Records</h3>
                        <p>
                            Loading doctors and therapists awaiting admin review.
                        </p>
                    </div>
                </main>
            </div>
        );
    }

    return (
        <div className="admin-layout">
            <AdminSidebar />

            <main className="admin-main verification-page">
                <div className="verification-page-header">
                    <div>
                        <button
                            type="button"
                            className="admin-back-btn"
                            onClick={() => navigate("/admin-dashboard")}
                        >
                            <FaArrowLeft /> Dashboard
                        </button>

                        <div className="verification-title-row">
                            <div className="verification-title-icon">
                                <FaUserCheck />
                            </div>

                            <div>
                                <h1>Professional Verification</h1>
                                <p>
                                    Review professional credentials and approve
                                    doctors and therapists before they provide services.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        className="verification-refresh-btn"
                        onClick={() => fetchProfessionals(true)}
                        disabled={refreshing}
                    >
                        <FaRedo className={refreshing ? "spin" : ""} />
                        {refreshing ? "Refreshing..." : "Refresh"}
                    </button>
                </div>

                {actionMessage.text && (
                    <div
                        role="alert"
                        className={`verification-message ${actionMessage.type}`}
                    >
                        {actionMessage.type === "success"
                            ? <FaCheckCircle />
                            : <FaExclamationCircle />}

                        <span>{actionMessage.text}</span>

                        <button
                            type="button"
                            aria-label="Dismiss message"
                            onClick={() =>
                                setActionMessage({ type: "", text: "" })
                            }
                        >
                            <FaTimes />
                        </button>
                    </div>
                )}

                {error && (
                    <div className="verification-error" role="alert">
                        <FaExclamationCircle />

                        <div>
                            <strong>Unable to load records</strong>
                            <p>{error}</p>

                            {error.toLowerCase().includes("log in") && (
                                <button
                                    type="button"
                                    onClick={() => navigate("/login")}
                                >
                                    Go to Login
                                </button>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => fetchProfessionals()}
                        >
                            Try Again
                        </button>
                    </div>
                )}

                <section className="verification-statistics">
                    {[
                        ["Total Professionals", statistics.total, "total"],
                        ["Pending Review", statistics.pending, "pending"],
                        ["Verified", statistics.verified, "approved"],
                        ["Rejected", statistics.rejected, "rejected"],
                        ["Doctors", statistics.doctors, "total"],
                        ["Therapists", statistics.therapists, "total"],
                    ].map(([label, value, className]) => (
                        <div
                            className={`verification-stat-card ${className}`}
                            key={label}
                        >
                            <div className="verification-stat-icon">
                                {label === "Doctors"
                                    ? <FaUserMd />
                                    : label === "Therapists"
                                        ? <FaUserNurse />
                                        : label === "Pending Review"
                                            ? <FaClock />
                                            : label === "Verified"
                                                ? <FaCheckCircle />
                                                : label === "Rejected"
                                                    ? <FaTimesCircle />
                                                    : <FaUserCheck />}
                            </div>

                            <div>
                                <span>{label}</span>
                                <strong>{value}</strong>
                            </div>
                        </div>
                    ))}
                </section>

                <section className="verification-filter-card">
                    <div className="verification-search">
                        <FaSearch />
                        <input
                            type="search"
                            aria-label="Search professionals"
                            placeholder="Search name, email, phone or specialization..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <div className="verification-filter">
                        <FaFilter />
                        <select
                            aria-label="Filter by verification status"
                            value={statusFilter}
                            onChange={(event) =>
                                setStatusFilter(event.target.value)
                            }
                        >
                            <option value="pending">Pending Review</option>
                            <option value="all">All Statuses</option>
                            <option value="verified">Verified</option>
                            <option value="rejected">Rejected</option>
                        </select>
                    </div>

                    <div className="verification-filter">
                        <FaUserCheck />
                        <select
                            aria-label="Filter by professional role"
                            value={roleFilter}
                            onChange={(event) =>
                                setRoleFilter(event.target.value)
                            }
                        >
                            <option value="all">All Professionals</option>
                            <option value="doctor">Doctors</option>
                            <option value="therapist">Therapists</option>
                        </select>
                    </div>
                </section>

                <div className="verification-result-summary">
                    <span>
                        Showing <strong>{filteredProfessionals.length}</strong>{" "}
                        of <strong>{professionals.length}</strong> professionals
                    </span>

                    {(search || statusFilter !== "pending" || roleFilter !== "all") && (
                        <button
                            type="button"
                            onClick={() => {
                                setSearch("");
                                setStatusFilter("pending");
                                setRoleFilter("all");
                            }}
                        >
                            Show Pending Only
                        </button>
                    )}
                </div>

                <section className="verification-table-card">
                    {filteredProfessionals.length === 0 ? (
                        <div className="verification-empty">
                            <div className="verification-empty-icon">
                                <FaUserCheck />
                            </div>
                            <h3>
                                {statusFilter === "pending"
                                    ? "No Pending Verification Requests"
                                    : "No Verification Records Found"}
                            </h3>
                            <p>
                                {statusFilter === "pending"
                                    ? "All currently returned professionals have been reviewed, or no pending requests have been submitted."
                                    : "No professionals match your search or filters."}
                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setStatusFilter("pending");
                                    setRoleFilter("all");
                                    fetchProfessionals(true);
                                }}
                            >
                                Refresh Pending Requests
                            </button>
                        </div>
                    ) : (
                        <div className="verification-table-wrapper">
                            <table className="verification-table">
                                <thead>
                                    <tr>
                                        <th>Professional</th>
                                        <th>Role</th>
                                        <th>Specialization</th>
                                        <th>Experience</th>
                                        <th>Consultation Fee</th>
                                        <th>Verification</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredProfessionals.map((professional, index) => {
                                        const id = getProfessionalId(professional);
                                        const role = normalizeRole(professional);
                                        const status = normalizeStatus(professional);

                                        return (
                                            <tr key={id || `${role}-${index}`}>
                                                <td>
                                                    <div className="professional-cell">
                                                        <div className="professional-avatar">
                                                            {professional.profileImage
                                                                ? (
                                                                    <img
                                                                        src={getImageUrl(professional.profileImage)}
                                                                        alt={getProfessionalName(professional)}
                                                                        onError={(e) => {
                                                                            e.target.style.display = "none";
                                                                        }}
                                                                    />
                                                                )
                                                                : getRoleIcon(role)}
                                                        </div>

                                                        <div>
                                                            <strong>
                                                                {getProfessionalName(professional)}
                                                            </strong>
                                                            <span>
                                                                {professional.email || "No email"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td>
                                                    <span className="professional-role">
                                                        {getRoleIcon(role)}
                                                        {getRoleLabel(role)}
                                                    </span>
                                                </td>

                                                <td>
                                                    {professional.specialization || "Not specified"}
                                                </td>

                                                <td>
                                                    {professional.experience != null
                                                        ? `${professional.experience} years`
                                                        : "—"}
                                                </td>

                                                <td>
                                                    <span style={{ fontWeight: 650, color: "#059669" }}>
                                                        ₹{professional.consultationFee ?? 0}
                                                    </span>
                                                </td>

                                                <td>{renderStatus(professional)}</td>

                                                <td>
                                                    <div className="verification-actions">
                                                        <button
                                                            type="button"
                                                            className="action-view"
                                                            title="View details"
                                                            onClick={() =>
                                                                handleViewDetails(professional)
                                                            }
                                                        >
                                                            <FaEye />
                                                        </button>

                                                        {status === "pending" && (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    className="action-approve"
                                                                    title="Verify professional"
                                                                    disabled={processingId === id}
                                                                    onClick={() =>
                                                                        handleApprove(professional)
                                                                    }
                                                                >
                                                                    <FaCheckCircle />
                                                                </button>

                                                                <button
                                                                    type="button"
                                                                    className="action-reject"
                                                                    title="Reject verification"
                                                                    disabled={processingId === id}
                                                                    onClick={() =>
                                                                        openRejectModal(professional)
                                                                    }
                                                                >
                                                                    <FaTimesCircle />
                                                                </button>
                                                            </>
                                                        )}

                                                        {status !== "pending" && (
                                                            <button
                                                                type="button"
                                                                className="action-pending"
                                                                title="Move back to pending"
                                                                disabled={processingId === id}
                                                                onClick={() =>
                                                                    handleResetPending(professional)
                                                                }
                                                            >
                                                                <FaClock />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </main>

            {showDetails && selectedProfessional && (
                <div
                    className="verification-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeDetails();
                    }}
                >
                    <div
                        className="verification-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="verification-details-title"
                    >
                        <div className="verification-modal-header">
                            <div>
                                <span>Professional Details</span>
                                <h2 id="verification-details-title">
                                    {getProfessionalName(selectedProfessional)}
                                </h2>
                            </div>

                            <button type="button" onClick={closeDetails}>
                                <FaTimes />
                            </button>
                        </div>

                        <div className="verification-modal-body">
                            <div className="details-status-row">
                                {renderStatus(selectedProfessional)}
                            </div>

                            <div className="details-section">
                                <h3><FaIdCard /> Basic Information</h3>
                                <div className="details-grid">
                                    <div className="detail-item">
                                        <span>Full Name</span>
                                        <strong>{getProfessionalName(selectedProfessional)}</strong>
                                    </div>
                                    <div className="detail-item">
                                        <span>Role</span>
                                        <strong>{getRoleLabel(normalizeRole(selectedProfessional))}</strong>
                                    </div>
                                    <div className="detail-item">
                                        <span>Email</span>
                                        <strong>{selectedProfessional.email || "Not available"}</strong>
                                    </div>
                                    <div className="detail-item">
                                        <span>Phone</span>
                                        <strong>
                                            {selectedProfessional.phone ||
                                                selectedProfessional.mobile ||
                                                "Not available"}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            <div className="details-section">
                                <h3><FaBriefcase /> Professional Information</h3>
                                <div className="details-grid">
                                    <div className="detail-item">
                                        <span>Specialization</span>
                                        <strong>{selectedProfessional.specialization || "Not specified"}</strong>
                                    </div>
                                    {selectedProfessional.qualification && (
                                        <div className="detail-item">
                                            <span>Qualification</span>
                                            <strong>{selectedProfessional.qualification}</strong>
                                        </div>
                                    )}
                                    {selectedProfessional.registrationNumber && (
                                        <div className="detail-item">
                                            <span>Medical Council Reg. No.</span>
                                            <strong style={{ color: "#1e40af", fontWeight: 700 }}>
                                                {selectedProfessional.registrationNumber}
                                            </strong>
                                        </div>
                                    )}
                                    <div className="detail-item">
                                        <span>Experience</span>
                                        <strong>
                                            {selectedProfessional.experience != null
                                                ? `${selectedProfessional.experience} years`
                                                : "Not specified"}
                                        </strong>
                                    </div>
                                    <div className="detail-item">
                                        <span>Consultation Fee</span>
                                        <div>
                                            <strong style={{ color: "#059669", fontSize: "1.05rem", display: "flex", alignItems: "center", gap: "4px" }}>
                                                <FaRupeeSign /> {selectedProfessional.consultationFee ?? 0}
                                            </strong>
                                            <small style={{ color: "#64748b", fontSize: "11px", display: "block", marginTop: "2px" }}>
                                                (Set & editable only by Doctor in Doctor Dashboard)
                                            </small>
                                        </div>
                                    </div>
                                    <div className="detail-item">
                                        <span>Languages</span>
                                        <strong>
                                            <FaLanguage /> {getLanguages(selectedProfessional)}
                                        </strong>
                                    </div>
                                </div>
                            </div>

                            <div className="details-section">
                                <h3><FaFileAlt /> Verification Document</h3>
                                {getDocumentValue(selectedProfessional) ? (
                                    <a
                                        href={getDocumentValue(selectedProfessional)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="verification-document-link"
                                    >
                                        <FaFileAlt /> View Submitted Document
                                    </a>
                                ) : (
                                    <div className="document-missing">
                                        <FaExclamationCircle />
                                        No verification document was submitted.
                                    </div>
                                )}
                            </div>

                            {selectedProfessional.verificationReason && (
                                <div className="details-section">
                                    <h3><FaExclamationCircle /> Verification Reason</h3>
                                    <div className="verification-reason-box">
                                        {selectedProfessional.verificationReason}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="verification-modal-footer">
                            <button
                                type="button"
                                className="modal-close-btn"
                                onClick={closeDetails}
                            >
                                Close
                            </button>

                            {normalizeStatus(selectedProfessional) === "pending" && (
                                <>
                                    <button
                                        type="button"
                                        className="modal-reject-btn"
                                        disabled={processingId !== null}
                                        onClick={() =>
                                            openRejectModal(selectedProfessional)
                                        }
                                    >
                                        <FaTimesCircle /> Reject
                                    </button>

                                    <button
                                        type="button"
                                        className="modal-approve-btn"
                                        disabled={processingId !== null}
                                        onClick={() => handleApprove(selectedProfessional)}
                                    >
                                        <FaCheckCircle /> Verify
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {showRejectModal && selectedProfessional && (
                <div
                    className="verification-modal-overlay"
                    onMouseDown={(event) => {
                        if (event.target === event.currentTarget) closeRejectModal();
                    }}
                >
                    <div
                        className="verification-reject-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="verification-reject-title"
                    >
                        <div className="verification-modal-header">
                            <div>
                                <span>Verification Action</span>
                                <h2 id="verification-reject-title">
                                    Reject Verification
                                </h2>
                            </div>

                            <button
                                type="button"
                                disabled={processingId !== null}
                                onClick={closeRejectModal}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="verification-reject-body">
                            <div className="reject-warning">
                                <FaExclamationCircle />
                                <div>
                                    <strong>Rejecting professional verification</strong>
                                    <p>
                                        Explain what needs to be corrected so the
                                        professional understands the decision.
                                    </p>
                                </div>
                            </div>

                            <label htmlFor="verification-reject-reason">
                                Rejection Reason
                            </label>

                            <textarea
                                id="verification-reject-reason"
                                value={rejectReason}
                                onChange={(event) =>
                                    setRejectReason(event.target.value)
                                }
                                placeholder="Explain why the submitted documents could not be verified."
                                rows={5}
                                maxLength={500}
                                required
                            />

                            <div className="reject-character-count">
                                {rejectReason.length}/500
                            </div>
                        </div>

                        <div className="verification-modal-footer">
                            <button
                                type="button"
                                className="modal-close-btn"
                                disabled={processingId !== null}
                                onClick={closeRejectModal}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="modal-reject-btn"
                                disabled={!rejectReason.trim() || processingId !== null}
                                onClick={handleReject}
                            >
                                <FaTimesCircle />
                                {processingId !== null
                                    ? "Rejecting..."
                                    : "Reject Verification"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AdminVerification;
