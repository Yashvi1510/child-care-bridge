import React, { useState, useEffect } from "react";
import {
    FaCalendarAlt,
    FaCheckCircle,
    FaTimesCircle,
    FaClock,
    FaSearch,
    FaVideo,
    FaMapMarkerAlt,
    FaChild,
    FaUser,
    FaPhone,
    FaEnvelope,
    FaNotesMedical,
    FaSpinner,
    FaFilter,
    FaInfoCircle,
} from "react-icons/fa";
import therapistService from "../../services/therapistService";

const TherapistAppointments = () => {
    const [appointments, setAppointments] = useState([]);
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("ALL");
    const [searchTerm, setSearchTerm] = useState("");
    const [actionLoadingId, setActionLoadingId] = useState(null);
    const [message, setMessage] = useState("");

    // Modal state for clinical session completion notes
    const [selectedApt, setSelectedApt] = useState(null);
    const [sessionNotes, setSessionNotes] = useState("");

    useEffect(() => {
        loadAppointments();
    }, [activeTab]);

    const loadAppointments = async () => {
        try {
            setLoading(true);
            const params = activeTab !== "ALL" ? { status: activeTab } : {};
            const res = await therapistService.getAppointments(params);
            if (res.success) {
                setAppointments(res.appointments || []);
                setRequests(res.requests || []);
            }
        } catch (err) {
            console.error("Load appointments error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateStatus = async (id, status, notes = "") => {
        try {
            setActionLoadingId(id);
            const res = await therapistService.updateAppointmentStatus(id, {
                status,
                notes,
            });
            if (res.success) {
                setMessage(`Appointment status updated to ${status}.`);
                setTimeout(() => setMessage(""), 3500);
                await loadAppointments();
                setSelectedApt(null);
                setSessionNotes("");
            }
        } catch (err) {
            console.error("Update status error:", err);
            alert(err.response?.data?.message || "Failed to update appointment status.");
        } finally {
            setActionLoadingId(null);
        }
    };

    const handleReject = (id) => {
        const reason = window.prompt("Enter cancellation or decline reason for the parent:");
        if (reason !== null) {
            handleUpdateStatus(id, "CANCELLED", reason);
        }
    };

    // Filter appointments by search term
    const filteredAppointments = appointments.filter((apt) => {
        const term = searchTerm.toLowerCase();
        const childName = apt.child?.name?.toLowerCase() || "";
        const parentName = apt.parent?.name?.toLowerCase() || "";
        const reason = apt.reason?.toLowerCase() || "";
        return childName.includes(term) || parentName.includes(term) || reason.includes(term);
    });

    return (
        <div className="therapist-appointments-container">
            <div className="section-header">
                <div>
                    <h2>Therapy Sessions & Appointments</h2>
                    <p>Manage booked consultations, confirm requests, and record completed sessions.</p>
                </div>
            </div>

            {message && (
                <div className="alert-message alert-success">
                    <FaCheckCircle />
                    <span>{message}</span>
                </div>
            )}

            {/* Controls Bar: Tabs and Search */}
            <div className="table-controls-card">
                <div className="status-tabs">
                    {["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"].map((tab) => (
                        <button
                            key={tab}
                            className={`tab-btn ${activeTab === tab ? "active" : ""}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="search-bar">
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search child, parent, or notes..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Appointments Grid */}
            {loading ? (
                <div className="therapist-card card-loading">
                    <FaSpinner className="spin" />
                    <p>Loading appointments and therapy requests...</p>
                </div>
            ) : filteredAppointments.length === 0 ? (
                <div className="therapist-card empty-card">
                    <FaCalendarAlt className="empty-icon" />
                    <h3>No appointments found</h3>
                    <p>There are no therapy sessions matching your filter criteria.</p>
                </div>
            ) : (
                <div className="appointments-grid">
                    {filteredAppointments.map((apt) => {
                        const isPending = apt.status === "PENDING";
                        const isConfirmed = apt.status === "CONFIRMED";
                        const isCompleted = apt.status === "COMPLETED";

                        return (
                            <div key={apt._id} className="appointment-card">
                                <div className="apt-card-top">
                                    <div className="apt-datetime">
                                        <FaCalendarAlt />
                                        <span>
                                            {new Date(apt.appointmentDate).toLocaleDateString("en-IN", {
                                                weekday: "short",
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </span>
                                        <span className="apt-time-badge">
                                            <FaClock /> {apt.startTime} - {apt.endTime}
                                        </span>
                                    </div>
                                    <span className={`status-badge badge-${apt.status.toLowerCase()}`}>
                                        {apt.status}
                                    </span>
                                </div>

                                <div className="apt-card-body">
                                    <div className="child-info-row">
                                        <div className="child-avatar-pill">
                                            <FaChild />
                                        </div>
                                        <div>
                                            <h4>{apt.child?.name || "Child Client"}</h4>
                                            <span className="child-subtext">
                                                {apt.child?.gender || "N/A"} •{" "}
                                                {apt.child?.dob
                                                    ? `${Math.floor((new Date() - new Date(apt.child.dob)) / (365.25 * 24 * 60 * 60 * 1000))} yrs`
                                                    : "Age N/A"}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="apt-detail-row">
                                        <span className="detail-label">Parent / Guardian:</span>
                                        <span className="detail-val">
                                            <FaUser /> {apt.parent?.name || "Parent"}
                                        </span>
                                    </div>

                                    {apt.parent?.phone && (
                                        <div className="apt-detail-row">
                                            <span className="detail-label">Contact:</span>
                                            <span className="detail-val">
                                                <FaPhone /> {apt.parent.phone}
                                            </span>
                                        </div>
                                    )}

                                    <div className="apt-detail-row">
                                        <span className="detail-label">Consultation Mode:</span>
                                        <span className="detail-val mode-pill">
                                            {apt.consultationMode === "Online" ? (
                                                <><FaVideo /> Online Session</>
                                            ) : (
                                                <><FaMapMarkerAlt /> Clinic / In-Person</>
                                            )}
                                        </span>
                                    </div>

                                    {apt.fee > 0 && (
                                        <div className="apt-detail-row">
                                            <span className="detail-label">Session Fee:</span>
                                            <span className="detail-val font-semibold">₹{apt.fee}</span>
                                        </div>
                                    )}

                                    {apt.reason && (
                                        <div className="apt-reason-box">
                                            <strong>Reason for Visit:</strong>
                                            <p>{apt.reason}</p>
                                        </div>
                                    )}

                                    {apt.notes && (
                                        <div className="apt-notes-box">
                                            <strong>Therapist Notes:</strong>
                                            <p>{apt.notes}</p>
                                        </div>
                                    )}
                                </div>

                                <div className="apt-card-actions">
                                    {isPending && (
                                        <>
                                            <button
                                                className="btn-action-confirm"
                                                disabled={actionLoadingId === apt._id}
                                                onClick={() => handleUpdateStatus(apt._id, "CONFIRMED")}
                                            >
                                                <FaCheckCircle /> Confirm Session
                                            </button>
                                            <button
                                                className="btn-action-reject"
                                                disabled={actionLoadingId === apt._id}
                                                onClick={() => handleReject(apt._id)}
                                            >
                                                <FaTimesCircle /> Decline
                                            </button>
                                        </>
                                    )}

                                    {isConfirmed && (
                                        <>
                                            <button
                                                className="btn-action-complete"
                                                disabled={actionLoadingId === apt._id}
                                                onClick={() => setSelectedApt(apt)}
                                            >
                                                <FaNotesMedical /> Complete & Document
                                            </button>
                                            <button
                                                className="btn-action-cancel"
                                                disabled={actionLoadingId === apt._id}
                                                onClick={() => handleReject(apt._id)}
                                            >
                                                Cancel
                                            </button>
                                        </>
                                    )}

                                    {isCompleted && (
                                        <span className="text-completed-pill">
                                            <FaCheckCircle /> Completed
                                        </span>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal for documenting completion notes */}
            {selectedApt && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Complete Therapy Session: {selectedApt.child?.name}</h3>
                            <button className="modal-close" onClick={() => setSelectedApt(null)}>
                                ×
                            </button>
                        </div>
                        <div className="modal-body">
                            <p>
                                Document clinical notes and recommendations for the parent before marking this session as completed:
                            </p>
                            <textarea
                                rows="5"
                                placeholder="Enter clinical observations, exercises practiced, and recommendations for home practice..."
                                value={sessionNotes}
                                onChange={(e) => setSessionNotes(e.target.value)}
                            />
                        </div>
                        <div className="modal-footer">
                            <button className="btn-cancel" onClick={() => setSelectedApt(null)}>
                                Cancel
                            </button>
                            <button
                                className="btn-primary-action"
                                disabled={actionLoadingId === selectedApt._id}
                                onClick={() => handleUpdateStatus(selectedApt._id, "COMPLETED", sessionNotes)}
                            >
                                <FaCheckCircle /> Mark Completed & Notify Parent
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TherapistAppointments;
