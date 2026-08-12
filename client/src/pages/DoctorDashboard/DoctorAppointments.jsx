import React, { useState, useEffect } from "react";
import {
    FaCalendarAlt,
    FaCalendarCheck,
    FaClock,
    FaChild,
    FaUser,
    FaPhone,
    FaEnvelope,
    FaVideo,
    FaHospital,
    FaCheck,
    FaTimes,
    FaFileMedical,
    FaSpinner,
    FaSearch,
    FaFilter,
    FaSyncAlt,
} from "react-icons/fa";
import doctorService from "../../services/doctorService";

const DoctorAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState("ALL");
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Consultation Completion Modal State
    const [selectedAptForNotes, setSelectedAptForNotes] = useState(null);
    const [consultationNotes, setConsultationNotes] = useState("");
    const [updatingStatus, setUpdatingStatus] = useState(false);

    useEffect(() => {
        loadAppointments();
    }, [filter]);

    const loadAppointments = async () => {
        try {
            setLoading(true);
            setError("");
            const params = {};
            if (filter !== "ALL") {
                if (filter === "today" || filter === "upcoming") {
                    params.filter = filter;
                } else {
                    params.status = filter;
                }
            }
            const res = await doctorService.getAppointments(params);
            if (res.success) {
                setAppointments(res.appointments || []);
            }
        } catch (err) {
            console.error("Load doctor appointments error:", err);
            setError(err.response?.data?.message || "Failed to load appointments.");
        } finally {
            setLoading(false);
        }
    };

    const handleConfirm = async (aptId) => {
        try {
            setError("");
            setSuccess("");
            const res = await doctorService.updateAppointmentStatus(aptId, { status: "CONFIRMED" });
            if (res.success) {
                setSuccess("Appointment confirmed successfully.");
                await loadAppointments();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Unable to confirm appointment.");
        }
    };

    const handleCancel = async (aptId) => {
        const reason = window.prompt("Please provide a reason for cancellation:", "Doctor unavailable / Rescheduling requested");
        if (reason === null) return;

        try {
            setError("");
            setSuccess("");
            const res = await doctorService.updateAppointmentStatus(aptId, {
                status: "CANCELLED",
                reason,
            });
            if (res.success) {
                setSuccess("Appointment cancelled.");
                await loadAppointments();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Unable to cancel appointment.");
        }
    };

    const openCompleteModal = (apt) => {
        setSelectedAptForNotes(apt);
        setConsultationNotes(apt.notes || "");
    };

    const handleSaveCompleted = async (e) => {
        e.preventDefault();
        if (!selectedAptForNotes) return;

        try {
            setUpdatingStatus(true);
            setError("");
            setSuccess("");
            const res = await doctorService.updateAppointmentStatus(selectedAptForNotes._id, {
                status: "COMPLETED",
                consultationNotes: consultationNotes.trim(),
            });
            if (res.success) {
                setSuccess("Consultation marked as COMPLETED and clinical notes saved.");
                setSelectedAptForNotes(null);
                setConsultationNotes("");
                await loadAppointments();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Unable to complete appointment.");
        } finally {
            setUpdatingStatus(false);
        }
    };

    const filteredList = appointments.filter((apt) => {
        const childName = apt.child?.name?.toLowerCase() || "";
        const parentName = apt.parent?.name?.toLowerCase() || "";
        const reason = apt.reason?.toLowerCase() || "";
        const query = search.toLowerCase();
        return childName.includes(query) || parentName.includes(query) || reason.includes(query);
    });

    return (
        <div className="doctor-appointments-page">
            <div className="page-header-row">
                <div>
                    <h1>Appointment Consultations</h1>
                    <p>Manage booked consultations, patient schedules, and clinical progress notes.</p>
                </div>
                <button className="btn-refresh" onClick={loadAppointments} title="Refresh records">
                    <FaSyncAlt /> Refresh
                </button>
            </div>

            {/* Filter Tabs & Search Bar */}
            <div className="appointments-filter-bar">
                <div className="filter-tabs">
                    <button
                        className={`tab-btn ${filter === "ALL" ? "active" : ""}`}
                        onClick={() => setFilter("ALL")}
                    >
                        All Consultations
                    </button>
                    <button
                        className={`tab-btn ${filter === "today" ? "active" : ""}`}
                        onClick={() => setFilter("today")}
                    >
                        Today
                    </button>
                    <button
                        className={`tab-btn ${filter === "upcoming" ? "active" : ""}`}
                        onClick={() => setFilter("upcoming")}
                    >
                        Upcoming
                    </button>
                    <button
                        className={`tab-btn ${filter === "PENDING" ? "active" : ""}`}
                        onClick={() => setFilter("PENDING")}
                    >
                        Pending Requests
                    </button>
                    <button
                        className={`tab-btn ${filter === "CONFIRMED" ? "active" : ""}`}
                        onClick={() => setFilter("CONFIRMED")}
                    >
                        Confirmed
                    </button>
                    <button
                        className={`tab-btn ${filter === "COMPLETED" ? "active" : ""}`}
                        onClick={() => setFilter("COMPLETED")}
                    >
                        Completed
                    </button>
                    <button
                        className={`tab-btn ${filter === "CANCELLED" ? "active" : ""}`}
                        onClick={() => setFilter("CANCELLED")}
                    >
                        Cancelled
                    </button>
                </div>

                <div className="appointments-search-box">
                    <FaSearch />
                    <input
                        type="text"
                        placeholder="Search child, parent, or reason..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            {/* Alerts */}
            {error && (
                <div className="doc-form-alert alert-error">
                    <span>{error}</span>
                </div>
            )}
            {success && (
                <div className="doc-form-alert alert-success">
                    <span>{success}</span>
                </div>
            )}

            {/* Appointments Grid / List */}
            {loading ? (
                <div className="appointments-loading">
                    <FaSpinner className="spin" />
                    <p>Loading appointments...</p>
                </div>
            ) : filteredList.length === 0 ? (
                <div className="doctor-empty-state">
                    <FaCalendarAlt />
                    <h3>No appointments found</h3>
                    <p>
                        There are no consultations matching the selected filter criteria.
                    </p>
                </div>
            ) : (
                <div className="appointments-cards-grid">
                    {filteredList.map((apt) => (
                        <div key={apt._id} className={`doctor-appointment-card status-border-${apt.status.toLowerCase()}`}>
                            <div className="apt-card-top">
                                <div className="apt-child-info">
                                    <div className="child-avatar-pill">
                                        <FaChild />
                                    </div>
                                    <div>
                                        <h3>{apt.child?.name || "Child Patient"}</h3>
                                        <span>
                                            {apt.child?.dob ? `${new Date().getFullYear() - new Date(apt.child.dob).getFullYear()} yrs old` : "Pediatric Patient"} • {apt.child?.gender || "Child"}
                                        </span>
                                    </div>
                                </div>
                                <span className={`status-pill pill-${apt.status.toLowerCase()}`}>
                                    {apt.status}
                                </span>
                            </div>

                            <div className="apt-card-details">
                                <div className="detail-item">
                                    <FaCalendarAlt />
                                    <span>
                                        {new Date(apt.appointmentDate).toLocaleDateString("en-IN", {
                                            weekday: "short",
                                            day: "numeric",
                                            month: "short",
                                            year: "numeric",
                                        })}
                                    </span>
                                </div>
                                <div className="detail-item">
                                    <FaClock />
                                    <span>{apt.startTime} - {apt.endTime}</span>
                                </div>
                                <div className="detail-item">
                                    {apt.consultationMode === "Online" ? <FaVideo /> : <FaHospital />}
                                    <span>Mode: {apt.consultationMode}</span>
                                </div>
                                <div className="detail-item">
                                    <FaUser />
                                    <span>Parent: {apt.parent?.name || "Guardian"}</span>
                                </div>
                                {apt.parent?.phone && (
                                    <div className="detail-item">
                                        <FaPhone />
                                        <span>{apt.parent.phone}</span>
                                    </div>
                                )}
                            </div>

                            {apt.reason && (
                                <div className="apt-card-reason">
                                    <strong>Parent Concern / Chief Complaint:</strong>
                                    <p>"{apt.reason}"</p>
                                </div>
                            )}

                            {apt.notes && (
                                <div className="apt-card-notes">
                                    <strong>Clinical Consultation Notes:</strong>
                                    <p>{apt.notes}</p>
                                </div>
                            )}

                            <div className="apt-card-footer">
                                <span className="apt-fee-badge">
                                    Fee: ₹{apt.fee || 0}
                                </span>

                                <div className="apt-actions">
                                    {apt.status === "PENDING" && (
                                        <button
                                            className="btn-action btn-confirm"
                                            onClick={() => handleConfirm(apt._id)}
                                            title="Confirm consultation"
                                        >
                                            <FaCheck /> Confirm
                                        </button>
                                    )}

                                    {apt.status === "CONFIRMED" && (
                                        <button
                                            className="btn-action btn-complete"
                                            onClick={() => openCompleteModal(apt)}
                                            title="Record notes and mark completed"
                                        >
                                            <FaFileMedical /> Complete Consultation
                                        </button>
                                    )}

                                    {(apt.status === "PENDING" || apt.status === "CONFIRMED") && (
                                        <button
                                            className="btn-action btn-cancel"
                                            onClick={() => handleCancel(apt._id)}
                                            title="Cancel consultation"
                                        >
                                            <FaTimes /> Cancel
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Complete Consultation Notes Modal */}
            {selectedAptForNotes && (
                <div className="doctor-modal-overlay">
                    <div className="doctor-modal-card">
                        <div className="modal-header">
                            <div>
                                <h3>Complete Consultation & Record Notes</h3>
                                <p>
                                    Patient: <strong>{selectedAptForNotes.child?.name}</strong> • Parent: {selectedAptForNotes.parent?.name}
                                </p>
                            </div>
                            <button
                                className="modal-close"
                                onClick={() => setSelectedAptForNotes(null)}
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSaveCompleted}>
                            <div className="modal-body">
                                <div className="doc-form-group">
                                    <label>Clinical Observation & Developmental Recommendations *</label>
                                    <textarea
                                        rows={6}
                                        required
                                        placeholder="Record diagnosis notes, developmental milestone observations, therapy kit recommendations, or follow-up schedules..."
                                        value={consultationNotes}
                                        onChange={(e) => setConsultationNotes(e.target.value)}
                                    />
                                    <small>These clinical notes will be securely stored with this consultation record.</small>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn-modal-cancel"
                                    onClick={() => setSelectedAptForNotes(null)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-modal-save"
                                    disabled={updatingStatus}
                                >
                                    {updatingStatus ? (
                                        <>
                                            <FaSpinner className="spin" /> Saving...
                                        </>
                                    ) : (
                                        "Save Notes & Mark Completed"
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorAppointments;
