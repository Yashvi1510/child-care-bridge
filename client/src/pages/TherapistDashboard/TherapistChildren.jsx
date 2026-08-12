import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    FaChild,
    FaSearch,
    FaNotesMedical,
    FaClipboardList,
    FaChartLine,
    FaPhone,
    FaEnvelope,
    FaFileAlt,
    FaCalendarAlt,
    FaSpinner,
    FaUser,
    FaAllergies,
    FaHeartbeat,
    FaHistory,
} from "react-icons/fa";
import therapistService from "../../services/therapistService";
import { getImageUrl } from "../../utils/imageUrl";

const TherapistChildren = () => {
    const navigate = useNavigate();
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedChild, setSelectedChild] = useState(null);
    const [childDetailsLoading, setChildDetailsLoading] = useState(false);
    const [childDetails, setChildDetails] = useState(null);

    useEffect(() => {
        loadChildren();
    }, []);

    const loadChildren = async () => {
        try {
            setLoading(true);
            const res = await therapistService.getChildren();
            if (res.success) {
                setChildren(res.children || []);
            }
        } catch (err) {
            console.error("Load children error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenDossier = async (childId) => {
        try {
            setChildDetailsLoading(true);
            setSelectedChild(childId);
            const res = await therapistService.getChildDetails(childId);
            if (res.success) {
                setChildDetails(res);
            }
        } catch (err) {
            console.error("Load child details error:", err);
            alert("Could not load child clinical record.");
        } finally {
            setChildDetailsLoading(false);
        }
    };

    const filteredChildren = children.filter((c) => {
        const term = searchTerm.toLowerCase();
        return (
            c.name?.toLowerCase().includes(term) ||
            c.parent?.name?.toLowerCase().includes(term)
        );
    });

    const calculateAge = (dob) => {
        if (!dob) return "N/A";
        const diff = new Date() - new Date(dob);
        const years = Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
        return `${years} yrs`;
    };

    return (
        <div className="therapist-children-container">
            <div className="section-header">
                <div>
                    <h2>Client Children & Clinical Profiles</h2>
                    <p>
                        Authorized developmental dossiers of children who have active consultations or therapy plans with you.
                    </p>
                </div>
            </div>

            {/* Search and summary */}
            <div className="table-controls-card">
                <div className="search-bar" style={{ maxWidth: "450px" }}>
                    <FaSearch className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search child by name or parent..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <div className="counter-badge">
                    Total Active Clients: <strong>{children.length}</strong>
                </div>
            </div>

            {loading ? (
                <div className="therapist-card card-loading">
                    <FaSpinner className="spin" />
                    <p>Loading authorized child profiles...</p>
                </div>
            ) : filteredChildren.length === 0 ? (
                <div className="therapist-card empty-card">
                    <FaChild className="empty-icon" />
                    <h3>No children records found</h3>
                    <p>
                        Children with accepted therapy requests or confirmed appointments will automatically appear here.
                    </p>
                </div>
            ) : (
                <div className="children-grid">
                    {filteredChildren.map((child) => (
                        <div key={child._id} className="child-card">
                            <div className="child-card-header">
                                <div className="child-avatar">
                                    {child.profileImage ? (
                                        <img
                                            src={getImageUrl(child.profileImage)}
                                            alt={child.name}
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
                                    <span className="child-age-pill">
                                        {child.gender} • Age: {calculateAge(child.dob)}
                                    </span>
                                </div>
                            </div>

                            <div className="child-card-body">
                                <div className="child-meta-row">
                                    <span className="meta-label">Parent:</span>
                                    <span className="meta-val">
                                        <FaUser /> {child.parent?.name || "Parent"}
                                    </span>
                                </div>

                                {child.parent?.phone && (
                                    <div className="child-meta-row">
                                        <span className="meta-label">Phone:</span>
                                        <span className="meta-val">
                                            <FaPhone /> {child.parent.phone}
                                        </span>
                                    </div>
                                )}

                                <div className="child-meta-row">
                                    <span className="meta-label">Therapy Plan:</span>
                                    <span className="meta-val">
                                        {child.activePlan ? (
                                            <span className="badge-active-plan">Active Plan</span>
                                        ) : (
                                            <span className="badge-no-plan">No Active Plan</span>
                                        )}
                                    </span>
                                </div>

                                <div className="child-meta-row">
                                    <span className="meta-label">Sessions Held:</span>
                                    <span className="meta-val">
                                        <strong>{child.sessionCount || 0}</strong> recorded
                                    </span>
                                </div>

                                {child.allergies && child.allergies.length > 0 && (
                                    <div className="child-allergies-tag">
                                        <FaAllergies /> Allergies: {child.allergies.join(", ")}
                                    </div>
                                )}
                            </div>

                            <div className="child-card-actions">
                                <button
                                    className="btn-outline-action"
                                    onClick={() => handleOpenDossier(child._id)}
                                >
                                    <FaFileAlt /> View Clinical Dossier
                                </button>
                                <button
                                    className="btn-primary-action"
                                    onClick={() => navigate(`/therapist-dashboard/therapy-plans?childId=${child._id}`)}
                                >
                                    <FaClipboardList /> Plan
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Clinical Dossier Drawer Modal */}
            {selectedChild && (
                <div className="modal-overlay">
                    <div className="modal-content modal-large">
                        <div className="modal-header">
                            <h3>
                                Clinical Dossier: {childDetails?.child?.name || "Child Profile"}
                            </h3>
                            <button className="modal-close" onClick={() => setSelectedChild(null)}>
                                ×
                            </button>
                        </div>

                        <div className="modal-body">
                            {childDetailsLoading ? (
                                <div className="card-loading">
                                    <FaSpinner className="spin" />
                                    <p>Loading complete clinical records...</p>
                                </div>
                            ) : !childDetails ? (
                                <p>Record not found.</p>
                            ) : (
                                <div className="dossier-layout">
                                    {/* General Details */}
                                    <div className="dossier-section">
                                        <h4>Biometric & General Information</h4>
                                        <div className="dossier-grid">
                                            <div>
                                                <strong>Full Name:</strong> {childDetails.child?.name}
                                            </div>
                                            <div>
                                                <strong>Gender:</strong> {childDetails.child?.gender}
                                            </div>
                                            <div>
                                                <strong>DOB:</strong>{" "}
                                                {childDetails.child?.dob
                                                    ? new Date(childDetails.child.dob).toLocaleDateString()
                                                    : "N/A"}
                                            </div>
                                            <div>
                                                <strong>Blood Group:</strong>{" "}
                                                {childDetails.child?.bloodGroup || "Not specified"}
                                            </div>
                                            <div>
                                                <strong>Parent Contact:</strong>{" "}
                                                {childDetails.child?.parent?.name} ({childDetails.child?.parent?.phone || "N/A"})
                                            </div>
                                        </div>
                                    </div>

                                    {/* Medical Conditions */}
                                    <div className="dossier-section">
                                        <h4>Medical History & Diagnoses</h4>
                                        {(!childDetails.child?.medicalHistory || childDetails.child.medicalHistory.length === 0) ? (
                                            <p className="text-muted">No prior medical conditions entered by parent.</p>
                                        ) : (
                                            <ul className="dossier-list">
                                                {childDetails.child.medicalHistory.map((m, idx) => (
                                                    <li key={idx}>
                                                        <strong>{m.condition}:</strong> {m.details || "No notes"}
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    {/* Therapy Plans */}
                                    <div className="dossier-section">
                                        <h4>Therapy Plans ({childDetails.therapyPlans?.length || 0})</h4>
                                        {(!childDetails.therapyPlans || childDetails.therapyPlans.length === 0) ? (
                                            <p className="text-muted">No therapy plans created yet for this child.</p>
                                        ) : (
                                            <div className="mini-plan-list">
                                                {childDetails.therapyPlans.map((plan) => (
                                                    <div key={plan._id} className="mini-plan-card">
                                                        <strong>{plan.title}</strong>
                                                        <span>Domain: {plan.domain} • Status: {plan.status}</span>
                                                        <small>Frequency: {plan.sessionFrequency}</small>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Recent Sessions */}
                                    <div className="dossier-section">
                                        <h4>Clinical Session History ({childDetails.sessionRecords?.length || 0})</h4>
                                        {(!childDetails.sessionRecords || childDetails.sessionRecords.length === 0) ? (
                                            <p className="text-muted">No clinical session notes recorded yet.</p>
                                        ) : (
                                            <div className="mini-session-list">
                                                {childDetails.sessionRecords.slice(0, 5).map((s) => (
                                                    <div key={s._id} className="mini-session-item">
                                                        <div className="session-date-col">
                                                            {new Date(s.sessionDate).toLocaleDateString()}
                                                        </div>
                                                        <div className="session-content-col">
                                                            <strong>{s.sessionType}</strong> ({s.durationMinutes} mins)
                                                            <p>Obs: {s.observations || "Standard engagement"}</p>
                                                            {s.homeExerciseAssigned && (
                                                                <small>Home: {s.homeExerciseAssigned}</small>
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
                            <button className="btn-cancel" onClick={() => setSelectedChild(null)}>
                                Close Dossier
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TherapistChildren;
