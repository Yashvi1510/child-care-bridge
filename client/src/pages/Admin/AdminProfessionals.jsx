import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaUserCheck,
    FaSearch,
    FaUserMd,
    FaUserNurse,
    FaCheck,
    FaTimes,
    FaEye,
    FaHospital,
    FaGraduationCap,
    FaBriefcase,
    FaUserShield,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";
import adminService from "../../services/adminService";
import "./AdminDashboard.css";
import "./AdminCommon.css";

function AdminProfessionals() {
    const navigate = useNavigate();
    const [professionals, setProfessionals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [selectedPro, setSelectedPro] = useState(null);
    const [message, setMessage] = useState({ text: "", type: "" });

    const loadProfessionals = async () => {
        try {
            setLoading(true);
            const data = await adminService.getProfessionals({
                role: roleFilter,
                verificationStatus: statusFilter,
                search,
            });
            setProfessionals(data.professionals || []);
        } catch (err) {
            console.error("LOAD PROFESSIONALS ERROR:", err);
            setMessage({
                text: err.response?.data?.message || "Failed to load professionals",
                type: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem("ccb_user");
        if (!storedUser) {
            navigate("/login");
            return;
        }
        const user = JSON.parse(storedUser);
        if (user.role !== "admin") {
            navigate("/login");
            return;
        }
        loadProfessionals();
    }, [roleFilter, statusFilter]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        loadProfessionals();
    };

    const handleVerification = async (pro, newStatus) => {
        const targetUserId = pro.userId || pro.user?._id || pro._id;
        const confirmMsg =
            newStatus === "verified"
                ? `Verify and approve ${pro.name} as a certified ${pro.role}?`
                : newStatus === "rejected"
                ? `Reject verification for ${pro.name}?`
                : `Reset verification status for ${pro.name} back to pending?`;
        if (!window.confirm(confirmMsg)) return;

        try {
            await adminService.updateVerificationStatus(targetUserId, newStatus);
            setMessage({
                text: `Professional ${pro.name} status updated to ${newStatus}.`,
                type: "success",
            });
            loadProfessionals();
            if (selectedPro?._id === pro._id) {
                setSelectedPro((prev) => ({ ...prev, verificationStatus: newStatus }));
            }
        } catch (err) {
            setMessage({
                text: err.response?.data?.message || "Failed to update verification",
                type: "error",
            });
        }
    };

    const counts = {
        total: professionals.length,
        therapists: professionals.filter((p) => p.role === "therapist").length,
        doctors: professionals.filter((p) => p.role === "doctor").length,
        pending: professionals.filter((p) => p.verificationStatus === "pending").length,
        verified: professionals.filter((p) => p.verificationStatus === "verified").length,
    };

    return (
        <div className="admin-dashboard">
            <AdminSidebar />

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <h1>Professional Verification & Management</h1>
                        <p>Review credentials, clinical licenses, and approve Doctors and Therapists.</p>
                    </div>

                    <div className="admin-header-right">
                        <div className="admin-profile">
                            <div className="admin-profile-icon">
                                <FaUserShield />
                            </div>
                            <div>
                                <strong>Administrator</strong>
                                <span>Verification Desk</span>
                            </div>
                        </div>
                    </div>
                </header>

                {message.text && (
                    <div className={`admin-alert admin-alert-${message.type}`}>
                        {message.text}
                    </div>
                )}

                {/* STATS OVERVIEW */}
                <div className="admin-stat-grid" style={{ marginBottom: "24px" }}>
                    <div className="admin-stat-card">
                        <div className="stat-icon users"><FaUserCheck /></div>
                        <div className="stat-content">
                            <span>Total Enrolled</span>
                            <strong>{counts.total}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon therapists"><FaUserNurse /></div>
                        <div className="stat-content">
                            <span>Therapists</span>
                            <strong>{counts.therapists}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon doctors"><FaUserMd /></div>
                        <div className="stat-content">
                            <span>Doctors</span>
                            <strong>{counts.doctors}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon" style={{ background: "#fff7ed", color: "#ea580c" }}><FaUserCheck /></div>
                        <div className="stat-content">
                            <span>Pending Review</span>
                            <strong style={{ color: counts.pending > 0 ? "#ea580c" : "inherit" }}>
                                {counts.pending}
                            </strong>
                        </div>
                    </div>
                </div>

                {/* TOOLBAR */}
                <div className="admin-toolbar">
                    <form className="admin-toolbar-left" onSubmit={handleSearchSubmit}>
                        <div className="admin-search-box">
                            <FaSearch />
                            <input
                                type="text"
                                className="admin-input"
                                placeholder="Search by name, specialization, clinic..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="admin-btn admin-btn-primary admin-btn-sm">
                            Search
                        </button>
                    </form>

                    <div className="admin-toolbar-right">
                        <select
                            className="admin-select"
                            value={roleFilter}
                            onChange={(e) => setRoleFilter(e.target.value)}
                        >
                            <option value="all">All Types</option>
                            <option value="therapist">Therapists Only</option>
                            <option value="doctor">Doctors Only</option>
                        </select>

                        <select
                            className="admin-select"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">All Verification</option>
                            <option value="pending">Pending Only</option>
                            <option value="verified">Verified Only</option>
                            <option value="rejected">Rejected Only</option>
                        </select>
                    </div>
                </div>

                {/* PROFESSIONALS TABLE */}
                <div className="admin-table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Professional</th>
                                <th>Category</th>
                                <th>Specialization</th>
                                <th>Experience</th>
                                <th>Consultation Fee</th>
                                <th>Verification</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: "center", padding: "40px" }}>
                                        Loading professionals...
                                    </td>
                                </tr>
                            ) : professionals.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: "center", padding: "40px" }}>
                                        No professionals found matching the filters.
                                    </td>
                                </tr>
                            ) : (
                                professionals.map((p) => (
                                    <tr key={p._id}>
                                        <td>
                                            <div style={{ fontWeight: 650, color: "#1e293b" }}>{p.name}</div>
                                            <div style={{ fontSize: "11px", color: "#64748b" }}>{p.email}</div>
                                        </td>
                                        <td>
                                            <span
                                                className={`badge-pill ${
                                                    p.role === "doctor" ? "badge-warning" : "badge-info"
                                                }`}
                                            >
                                                {p.role === "doctor" ? <FaUserMd /> : <FaUserNurse />}
                                                {p.role}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ fontWeight: 500 }}>{p.specialization || "General"}</div>
                                            {p.hospital && (
                                                <div style={{ fontSize: "11px", color: "#64748b" }}>
                                                    <FaHospital style={{ marginRight: "4px" }} />
                                                    {p.hospital}
                                                </div>
                                            )}
                                        </td>
                                        <td>{p.experience ? `${p.experience} yrs` : "N/A"}</td>
                                        <td>₹{p.consultationFee || 0}</td>
                                        <td>
                                            <span
                                                className={`badge-pill ${
                                                    p.verificationStatus === "verified"
                                                        ? "badge-success"
                                                        : p.verificationStatus === "rejected"
                                                        ? "badge-danger"
                                                        : "badge-warning"
                                                }`}
                                            >
                                                {p.verificationStatus || "pending"}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", gap: "6px" }}>
                                                <button
                                                    className="admin-btn admin-btn-secondary admin-btn-sm"
                                                    title="View Profile Details"
                                                    onClick={() => setSelectedPro(p)}
                                                >
                                                    <FaEye />
                                                </button>
                                                {p.verificationStatus !== "verified" && (
                                                    <button
                                                        className="admin-btn admin-btn-success admin-btn-sm"
                                                        title="Approve / Verify"
                                                        onClick={() => handleVerification(p, "verified")}
                                                    >
                                                        <FaCheck /> Verify
                                                    </button>
                                                )}
                                                {p.verificationStatus !== "rejected" && (
                                                    <button
                                                        className="admin-btn admin-btn-danger admin-btn-sm"
                                                        title="Reject Verification"
                                                        onClick={() => handleVerification(p, "rejected")}
                                                    >
                                                        <FaTimes /> Reject
                                                    </button>
                                                )}
                                                {p.verificationStatus !== "pending" && (
                                                    <button
                                                        className="admin-btn admin-btn-secondary admin-btn-sm"
                                                        title="Reset to Pending"
                                                        onClick={() => handleVerification(p, "pending")}
                                                    >
                                                        Reset
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* MODAL */}
                {selectedPro && (
                    <div className="admin-modal-overlay" onClick={() => setSelectedPro(null)}>
                        <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                            <div className="admin-modal-header">
                                <h3>Professional Credentials</h3>
                                <button className="admin-modal-close" onClick={() => setSelectedPro(null)}>
                                    <FaTimes />
                                </button>
                            </div>
                            <div className="admin-modal-body">
                                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginBottom: "16px" }}>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Name</label>
                                        <div style={{ fontWeight: 600, fontSize: "15px" }}>{selectedPro.name}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Type</label>
                                        <div><span className="badge-pill badge-info">{selectedPro.role}</span></div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Email</label>
                                        <div>{selectedPro.email}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Phone</label>
                                        <div>{selectedPro.phone || "Not specified"}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Qualification</label>
                                        <div><FaGraduationCap style={{ marginRight: "4px" }} />{selectedPro.qualification || "Verified Degree"}</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Experience</label>
                                        <div><FaBriefcase style={{ marginRight: "4px" }} />{selectedPro.experience} years clinical practice</div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Consultation Fee</label>
                                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                                            <span style={{ fontWeight: 700, color: "#10b981", fontSize: "15px" }}>₹{selectedPro.consultationFee || 0} / session</span>
                                            <span style={{ fontSize: "11px", color: "#64748b", background: "#f1f5f9", padding: "2px 6px", borderRadius: "4px" }}>
                                                (Editable only by doctor)
                                            </span>
                                        </div>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Languages</label>
                                        <div>{Array.isArray(selectedPro.languages) ? selectedPro.languages.join(", ") : "English"}</div>
                                    </div>
                                    {selectedPro.registrationNumber && (
                                        <div>
                                            <label style={{ fontSize: "11px", color: "#64748b", textTransform: "uppercase" }}>Medical Council Reg. No.</label>
                                            <div style={{ fontWeight: 700, color: "#1e40af" }}>{selectedPro.registrationNumber}</div>
                                        </div>
                                    )}
                                </div>

                                {selectedPro.hospital && (
                                    <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "8px", marginBottom: "12px" }}>
                                        <strong>Hospital / Clinic Affiliation:</strong> {selectedPro.hospital}
                                    </div>
                                )}

                                <div style={{ padding: "12px", background: "#f8fafc", borderRadius: "8px", marginBottom: "12px" }}>
                                    <strong>Primary Specialization:</strong> {selectedPro.specialization}
                                    {selectedPro.specializations?.length > 0 && (
                                        <div style={{ marginTop: "6px" }}>
                                            <span style={{ fontSize: "12px", color: "#64748b" }}>Sub-specialties: </span>
                                            {selectedPro.specializations.join(", ")}
                                        </div>
                                    )}
                                </div>

                                {selectedPro.verificationDocument && (
                                    <div style={{ padding: "12px", background: "#eff6ff", borderRadius: "8px", border: "1px solid #bfdbfe", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                                        <div>
                                            <strong style={{ color: "#1e3a8a" }}>Verification Document:</strong>
                                            <span style={{ fontSize: "13px", color: "#475569", marginLeft: "6px" }}>Medical License / Certificate</span>
                                        </div>
                                        <a
                                            href={
                                                selectedPro.verificationDocument.startsWith("http")
                                                    ? selectedPro.verificationDocument
                                                    : `http://localhost:5000${selectedPro.verificationDocument.startsWith("/") ? "" : "/"}${selectedPro.verificationDocument}`
                                            }
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="admin-btn admin-btn-sm admin-btn-primary"
                                            style={{ textDecoration: "none" }}
                                        >
                                            View Document ↗
                                        </a>
                                    </div>
                                )}
                            </div>
                            <div className="admin-modal-footer">
                                {selectedPro.verificationStatus !== "verified" && (
                                    <button
                                        className="admin-btn admin-btn-success"
                                        onClick={() => handleVerification(selectedPro, "verified")}
                                    >
                                        <FaCheck /> Verify Professional
                                    </button>
                                )}
                                {selectedPro.verificationStatus !== "rejected" && (
                                    <button
                                        className="admin-btn admin-btn-danger"
                                        onClick={() => handleVerification(selectedPro, "rejected")}
                                    >
                                        <FaTimes /> Reject
                                    </button>
                                )}
                                {selectedPro.verificationStatus !== "pending" && (
                                    <button
                                        className="admin-btn admin-btn-secondary"
                                        onClick={() => handleVerification(selectedPro, "pending")}
                                    >
                                        Reset to Pending
                                    </button>
                                )}
                                <button className="admin-btn admin-btn-secondary" onClick={() => setSelectedPro(null)}>
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default AdminProfessionals;
