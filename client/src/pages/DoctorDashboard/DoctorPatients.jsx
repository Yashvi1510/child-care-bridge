import React, { useState, useEffect } from "react";
import {
    FaChild,
    FaUser,
    FaPhone,
    FaEnvelope,
    FaCalendarAlt,
    FaFileMedical,
    FaNotesMedical,
    FaSpinner,
    FaSearch,
    FaEye,
    FaExclamationCircle,
    FaHeartbeat,
    FaShieldAlt,
} from "react-icons/fa";
import doctorService from "../../services/doctorService";
import { getImageUrl } from "../../utils/imageUrl";

const DoctorPatients = () => {
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [error, setError] = useState("");

    // Selected Child Detail Modal
    const [selectedChild, setSelectedChild] = useState(null);
    const [childDetailLoading, setChildDetailLoading] = useState(false);
    const [childDetailData, setChildDetailData] = useState(null);

    useEffect(() => {
        loadPatients();
    }, []);

    const loadPatients = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await doctorService.getPatients();
            if (res.success) {
                setPatients(res.patients || []);
            }
        } catch (err) {
            console.error("Load doctor patients error:", err);
            setError(err.response?.data?.message || "Failed to load patient records.");
        } finally {
            setLoading(false);
        }
    };

    const handleViewChildHistory = async (childId) => {
        try {
            setChildDetailLoading(true);
            setSelectedChild(childId);
            const res = await doctorService.getPatientDetails(childId);
            if (res.success) {
                setChildDetailData(res);
            }
        } catch (err) {
            console.error("Load child details error:", err);
            alert(err.response?.data?.message || "Unable to load patient records.");
            setSelectedChild(null);
        } finally {
            setChildDetailLoading(false);
        }
    };

    const filteredPatients = patients.filter((item) => {
        const name = item.child?.name?.toLowerCase() || "";
        const parentName = item.parent?.name?.toLowerCase() || "";
        const query = search.toLowerCase();
        return name.includes(query) || parentName.includes(query);
    });

    return (
        <div className="doctor-patients-page">
            <div className="page-header-row">
                <div>
                    <h1>Authorized Patient & Child Records</h1>
                    <p>
                        Clinical history and development profiles for children under your authorized medical care.
                    </p>
                </div>

                <div className="privacy-badge">
                    <FaShieldAlt /> HIPAA & Consent Compliant
                </div>
            </div>

            <div className="patients-toolbar">
                <div className="appointments-search-box">
                    <FaSearch />
                    <input
                        type="text"
                        placeholder="Search by child name or parent..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <span className="badge-count">{filteredPatients.length} Authorized Patients</span>
            </div>

            {error && (
                <div className="doc-form-alert alert-error">
                    <span>{error}</span>
                </div>
            )}

            {loading ? (
                <div className="appointments-loading">
                    <FaSpinner className="spin" />
                    <p>Loading patient records...</p>
                </div>
            ) : filteredPatients.length === 0 ? (
                <div className="doctor-empty-state">
                    <FaChild />
                    <h3>No patient records found</h3>
                    <p>
                        Children with confirmed consultation bookings assigned to your care will be listed here.
                    </p>
                </div>
            ) : (
                <div className="patients-grid">
                    {filteredPatients.map((item) => {
                        const child = item.child;
                        const parent = item.parent;
                        const age = child?.dob
                            ? `${new Date().getFullYear() - new Date(child.dob).getFullYear()} yrs`
                            : "Pediatric";

                        return (
                            <div key={child._id} className="patient-card">
                                <div className="patient-card-header">
                                    <div className="child-avatar" style={{ overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                        {child.profileImage ? (
                                            <img
                                                src={getImageUrl(child.profileImage)}
                                                alt={child.name}
                                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                                onError={(e) => {
                                                    e.target.style.display = "none";
                                                }}
                                            />
                                        ) : (
                                            <FaChild />
                                        )}
                                    </div>
                                    <div>
                                        <h3>{child.name}</h3>
                                        <span>
                                            {age} • {child.gender || "Child"}
                                        </span>
                                    </div>
                                    <span className="consultation-count-badge">
                                        {item.totalAppointments} Consultation{item.totalAppointments > 1 ? "s" : ""}
                                    </span>
                                </div>

                                <div className="patient-card-body">
                                    <div className="patient-info-row">
                                        <FaUser />
                                        <span>Parent: <strong>{parent?.name || "Guardian"}</strong></span>
                                    </div>
                                    {parent?.phone && (
                                        <div className="patient-info-row">
                                            <FaPhone />
                                            <span>{parent.phone}</span>
                                        </div>
                                    )}
                                    {child.medicalConditions && child.medicalConditions.length > 0 && (
                                        <div className="patient-conditions-row">
                                            <FaHeartbeat />
                                            <div className="condition-pills">
                                                {child.medicalConditions.map((cond, idx) => (
                                                    <span key={idx} className="cond-pill">
                                                        {cond}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="patient-card-footer">
                                    <small>
                                        Last Visit:{" "}
                                        {item.lastAppointment
                                            ? new Date(item.lastAppointment).toLocaleDateString("en-IN", {
                                                  day: "numeric",
                                                  month: "short",
                                                  year: "numeric",
                                              })
                                            : "Recent"}
                                    </small>
                                    <button
                                        className="btn-view-history"
                                        onClick={() => handleViewChildHistory(child._id)}
                                    >
                                        <FaEye /> Clinical Records
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Child Medical History Modal */}
            {selectedChild && (
                <div className="doctor-modal-overlay">
                    <div className="doctor-modal-card modal-lg">
                        <div className="modal-header">
                            <div>
                                <h3>Child Clinical & Development Profile</h3>
                                <p>Comprehensive medical background and consultation progress notes</p>
                            </div>
                            <button
                                className="modal-close"
                                onClick={() => {
                                    setSelectedChild(null);
                                    setChildDetailData(null);
                                }}
                            >
                                ✕
                            </button>
                        </div>

                        <div className="modal-body">
                            {childDetailLoading || !childDetailData ? (
                                <div className="appointments-loading">
                                    <FaSpinner className="spin" />
                                    <p>Loading clinical background...</p>
                                </div>
                            ) : (
                                <div className="child-history-view">
                                    {/* Child Vitals Box */}
                                    <div className="child-profile-summary-box">
                                        <div className="summary-col">
                                            <span>Full Name:</span>
                                            <strong>{childDetailData.child.name}</strong>
                                        </div>
                                        <div className="summary-col">
                                            <span>Date of Birth / Age:</span>
                                            <strong>
                                                {childDetailData.child.dob
                                                    ? new Date(childDetailData.child.dob).toLocaleDateString()
                                                    : "N/A"}{" "}
                                                ({childDetailData.child.dob ? `${new Date().getFullYear() - new Date(childDetailData.child.dob).getFullYear()} years` : ""})
                                            </strong>
                                        </div>
                                        <div className="summary-col">
                                            <span>Gender:</span>
                                            <strong>{childDetailData.child.gender || "N/A"}</strong>
                                        </div>
                                        <div className="summary-col">
                                            <span>Blood Group:</span>
                                            <strong>{childDetailData.child.bloodGroup || "Not specified"}</strong>
                                        </div>
                                    </div>

                                    {/* Medical Conditions & Allergies */}
                                    <div className="clinical-tags-section">
                                        <div className="tag-group">
                                            <h4>Identified Medical & Developmental Conditions</h4>
                                            <div className="tag-pills">
                                                {childDetailData.child.medicalConditions?.length > 0 ? (
                                                    childDetailData.child.medicalConditions.map((item, idx) => (
                                                        <span key={idx} className="cond-pill">
                                                            {item}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-muted">None reported by parent</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="tag-group">
                                            <h4>Known Allergies</h4>
                                            <div className="tag-pills">
                                                {childDetailData.child.allergies?.length > 0 ? (
                                                    childDetailData.child.allergies.map((item, idx) => (
                                                        <span key={idx} className="allergy-pill">
                                                            {item}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-muted">No allergies recorded</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Consultation History with THIS Doctor */}
                                    <div className="consultation-history-section">
                                        <h4>Consultation & Progress History (With Dr. {childDetailData.child.name}'s File)</h4>
                                        {childDetailData.consultations?.length === 0 ? (
                                            <p className="text-muted">No past consultation records on file.</p>
                                        ) : (
                                            <div className="history-timeline">
                                                {childDetailData.consultations.map((c) => (
                                                    <div key={c._id} className="timeline-item">
                                                        <div className="timeline-date">
                                                            <strong>
                                                                {new Date(c.appointmentDate).toLocaleDateString("en-IN", {
                                                                    day: "numeric",
                                                                    month: "short",
                                                                    year: "numeric",
                                                                })}
                                                            </strong>
                                                            <span>{c.startTime} - {c.endTime}</span>
                                                            <span className={`status-pill pill-${c.status.toLowerCase()}`}>
                                                                {c.status}
                                                            </span>
                                                        </div>
                                                        <div className="timeline-content">
                                                            <p><strong>Chief Concern:</strong> {c.reason || "General Consultation"}</p>
                                                            {c.notes && (
                                                                <div className="clinical-note-box">
                                                                    <strong>Doctor Clinical Notes:</strong>
                                                                    <p>{c.notes}</p>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="modal-footer">
                            <button
                                className="btn-modal-cancel"
                                onClick={() => {
                                    setSelectedChild(null);
                                    setChildDetailData(null);
                                }}
                            >
                                Close Records
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DoctorPatients;
