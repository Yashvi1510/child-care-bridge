import React, { useState, useEffect } from "react";
import {
    FaNotesMedical,
    FaPlus,
    FaChild,
    FaCalendarAlt,
    FaClock,
    FaCheckCircle,
    FaSpinner,
    FaVideo,
    FaMapMarkerAlt,
    FaStar,
} from "react-icons/fa";
import therapistService from "../../services/therapistService";

const TherapistSessionRecords = () => {
    const [sessions, setSessions] = useState([]);
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [selectedChildFilter, setSelectedChildFilter] = useState("");
    const [message, setMessage] = useState("");

    // Form inputs
    const [childId, setChildId] = useState("");
    const [sessionDate, setSessionDate] = useState(new Date().toISOString().split("T")[0]);
    const [durationMinutes, setDurationMinutes] = useState(45);
    const [sessionType, setSessionType] = useState("Speech & Language Therapy");
    const [mode, setMode] = useState("Offline");
    const [activitiesPerformed, setActivitiesPerformed] = useState("");
    const [observations, setObservations] = useState("");
    const [childEngagement, setChildEngagement] = useState("Good");
    const [progressNotes, setProgressNotes] = useState("");
    const [homeExerciseAssigned, setHomeExerciseAssigned] = useState("");
    const [nextSessionGoal, setNextSessionGoal] = useState("");

    useEffect(() => {
        loadData();
    }, [selectedChildFilter]);

    const loadData = async () => {
        try {
            setLoading(true);
            const params = selectedChildFilter ? { childId: selectedChildFilter } : {};
            const [sessionsRes, childrenRes] = await Promise.all([
                therapistService.getSessionRecords(params),
                therapistService.getChildren(),
            ]);

            if (sessionsRes.success) setSessions(sessionsRes.sessions || []);
            if (childrenRes.success) setChildren(childrenRes.children || []);
        } catch (err) {
            console.error("Load sessions error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateSession = async (e) => {
        e.preventDefault();
        if (!childId) {
            alert("Please choose a child.");
            return;
        }

        try {
            setSubmitting(true);
            const payload = {
                childId,
                sessionDate,
                durationMinutes: Number(durationMinutes),
                sessionType,
                mode,
                activitiesPerformed: activitiesPerformed.split("\n").filter((a) => a.trim()),
                observations,
                childEngagement,
                progressNotes,
                homeExerciseAssigned,
                nextSessionGoal,
            };

            const res = await therapistService.createSessionRecord(payload);
            if (res.success) {
                setMessage("Clinical session record documented successfully!");
                setTimeout(() => setMessage(""), 3500);
                setShowModal(false);
                // Reset
                setObservations("");
                setProgressNotes("");
                setActivitiesPerformed("");
                setHomeExerciseAssigned("");
                setNextSessionGoal("");
                await loadData();
            }
        } catch (err) {
            console.error("Create session error:", err);
            alert(err.response?.data?.message || "Failed to record session.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="therapist-sessions-container">
            <div className="section-header">
                <div>
                    <h2>Clinical Session Documentation</h2>
                    <p>
                        Keep detailed clinical audit trails of each therapy session, engagement levels, activities conducted, and parent home practice.
                    </p>
                </div>
                <button
                    className="btn-primary-action"
                    onClick={() => setShowModal(true)}
                >
                    <FaPlus /> Record New Session Notes
                </button>
            </div>

            {message && (
                <div className="alert-message alert-success">
                    <FaCheckCircle />
                    <span>{message}</span>
                </div>
            )}

            {/* Filter */}
            <div className="table-controls-card">
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <label>Filter by Child Client: </label>
                    <select
                        value={selectedChildFilter}
                        onChange={(e) => setSelectedChildFilter(e.target.value)}
                        style={{ padding: "0.5rem 1rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                    >
                        <option value="">All Children</option>
                        {children.map((c) => (
                            <option key={c._id} value={c._id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="counter-badge">
                    Total Documented Sessions: <strong>{sessions.length}</strong>
                </div>
            </div>

            {loading ? (
                <div className="therapist-card card-loading">
                    <FaSpinner className="spin" />
                    <p>Loading clinical session records...</p>
                </div>
            ) : sessions.length === 0 ? (
                <div className="therapist-card empty-card">
                    <FaNotesMedical className="empty-icon" />
                    <h3>No Clinical Session Records Found</h3>
                    <p>Document notes after completing consultations to track therapy progress.</p>
                </div>
            ) : (
                <div className="sessions-list-grid">
                    {sessions.map((s) => (
                        <div key={s._id} className="session-record-card">
                            <div className="record-card-top">
                                <div>
                                    <span className="record-type-pill">{s.sessionType}</span>
                                    <h4>{s.child?.name || "Child Client"}</h4>
                                    <div className="record-meta">
                                        <span>
                                            <FaCalendarAlt />{" "}
                                            {new Date(s.sessionDate).toLocaleDateString("en-IN", {
                                                weekday: "short",
                                                day: "numeric",
                                                month: "short",
                                                year: "numeric",
                                            })}
                                        </span>
                                        <span><FaClock /> {s.durationMinutes} mins</span>
                                        <span>
                                            {s.mode === "Online" ? (
                                                <><FaVideo /> Online</>
                                            ) : (
                                                <><FaMapMarkerAlt /> Clinic / Offline</>
                                            )}
                                        </span>
                                    </div>
                                </div>
                                <div className="engagement-pill">
                                    <FaStar /> Engagement: <strong>{s.childEngagement}</strong>
                                </div>
                            </div>

                            <div className="record-card-body">
                                {s.observations && (
                                    <div className="record-section">
                                        <strong>Clinical Observations:</strong>
                                        <p>{s.observations}</p>
                                    </div>
                                )}

                                {s.progressNotes && (
                                    <div className="record-section">
                                        <strong>Progress & Milestones Noted:</strong>
                                        <p>{s.progressNotes}</p>
                                    </div>
                                )}

                                {s.activitiesPerformed && s.activitiesPerformed.length > 0 && (
                                    <div className="record-section">
                                        <strong>Activities Conducted:</strong>
                                        <ul>
                                            {s.activitiesPerformed.map((act, i) => (
                                                <li key={i}>{act}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {s.homeExerciseAssigned && (
                                    <div className="record-section home-box">
                                        <strong>Assigned Home Practice:</strong>
                                        <p>{s.homeExerciseAssigned}</p>
                                    </div>
                                )}

                                {s.nextSessionGoal && (
                                    <div className="record-section">
                                        <strong>Target for Next Session:</strong>
                                        <p>{s.nextSessionGoal}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Session Modal */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content modal-large">
                        <div className="modal-header">
                            <h3>Document Therapy Session Notes</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleCreateSession} className="modal-form">
                            <div className="modal-body">
                                <div className="form-grid-2">
                                    <div className="form-group">
                                        <label>Select Child Client <span className="req">*</span></label>
                                        <select
                                            value={childId}
                                            onChange={(e) => setChildId(e.target.value)}
                                            required
                                        >
                                            <option value="">-- Choose child --</option>
                                            {children.map((c) => (
                                                <option key={c._id} value={c._id}>
                                                    {c.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Session Date <span className="req">*</span></label>
                                        <input
                                            type="date"
                                            value={sessionDate}
                                            onChange={(e) => setSessionDate(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-grid-3">
                                    <div className="form-group">
                                        <label>Duration (Minutes)</label>
                                        <input
                                            type="number"
                                            value={durationMinutes}
                                            onChange={(e) => setDurationMinutes(e.target.value)}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Consultation Mode</label>
                                        <select value={mode} onChange={(e) => setMode(e.target.value)}>
                                            <option value="Offline">Offline / Clinic</option>
                                            <option value="Online">Online Video Consultation</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Child Engagement Level</label>
                                        <select
                                            value={childEngagement}
                                            onChange={(e) => setChildEngagement(e.target.value)}
                                        >
                                            <option value="Excellent">Excellent</option>
                                            <option value="Good">Good</option>
                                            <option value="Moderate">Moderate</option>
                                            <option value="Needs Encouragement">Needs Encouragement</option>
                                            <option value="Distracted">Distracted</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Clinical Observations</label>
                                    <textarea
                                        rows="2"
                                        placeholder="Mood, attention span, sensory responses, verbal responses..."
                                        value={observations}
                                        onChange={(e) => setObservations(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Progress Notes</label>
                                    <textarea
                                        rows="2"
                                        placeholder="Developmental advancements observed during today's session..."
                                        value={progressNotes}
                                        onChange={(e) => setProgressNotes(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Activities & Exercises Conducted (One per line)</label>
                                    <textarea
                                        rows="2"
                                        placeholder="Oral motor exercise&#10;Phonological drill with flashcards&#10;Turn-taking conversational exercise"
                                        value={activitiesPerformed}
                                        onChange={(e) => setActivitiesPerformed(e.target.value)}
                                    />
                                </div>

                                <div className="form-grid-2">
                                    <div className="form-group">
                                        <label>Home Exercise Assigned to Parents</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. 10 min daily mirror articulation drill"
                                            value={homeExerciseAssigned}
                                            onChange={(e) => setHomeExerciseAssigned(e.target.value)}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Objective for Next Session</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Transition to two-word sentence structures"
                                            value={nextSessionGoal}
                                            onChange={(e) => setNextSessionGoal(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary-action"
                                    disabled={submitting}
                                >
                                    {submitting ? <><FaSpinner className="spin" /> Saving Notes...</> : "Save Clinical Record"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TherapistSessionRecords;
