import React, { useState, useEffect } from "react";
import {
    FaChartLine,
    FaPlus,
    FaChild,
    FaCheckCircle,
    FaSpinner,
    FaComments,
    FaRunning,
    FaBrain,
    FaHeart,
    FaHands,
} from "react-icons/fa";
import therapistService from "../../services/therapistService";

const categories = [
    { key: "speech", label: "Speech & Articulation", icon: FaComments },
    { key: "communication", label: "Receptive & Expressive Language", icon: FaComments },
    { key: "fineMotor", label: "Fine Motor Skills", icon: FaHands },
    { key: "grossMotor", label: "Gross Motor Coordination", icon: FaRunning },
    { key: "sensory", label: "Sensory Processing", icon: FaHeart },
    { key: "social", label: "Social & Emotional", icon: FaHeart },
    { key: "cognitive", label: "Cognitive Problem-Solving", icon: FaBrain },
    { key: "dailyLiving", label: "Activities of Daily Living (ADL)", icon: FaHands },
];

const TherapistProgress = () => {
    const [children, setChildren] = useState([]);
    const [selectedChildId, setSelectedChildId] = useState("");
    const [progressRecords, setProgressRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");

    // Form inputs
    const [evalCategory, setEvalCategory] = useState("speech");
    const [evalScore, setEvalScore] = useState(70);
    const [activitiesCompleted, setActivitiesCompleted] = useState(5);
    const [evalNotes, setEvalNotes] = useState("");
    const [milestoneTitle, setMilestoneTitle] = useState("");

    useEffect(() => {
        loadChildren();
    }, []);

    useEffect(() => {
        if (selectedChildId) {
            loadProgress(selectedChildId);
        }
    }, [selectedChildId]);

    const loadChildren = async () => {
        try {
            setLoading(true);
            const res = await therapistService.getChildren();
            if (res.success && res.children?.length > 0) {
                setChildren(res.children);
                setSelectedChildId(res.children[0]._id);
            }
        } catch (err) {
            console.error("Load children error:", err);
        } finally {
            setLoading(false);
        }
    };

    const loadProgress = async (cId) => {
        try {
            const res = await therapistService.getChildProgress(cId);
            if (res.success) {
                setProgressRecords(res.progressRecords || []);
            }
        } catch (err) {
            console.error("Load progress records error:", err);
        }
    };

    const handleRecordProgress = async (e) => {
        e.preventDefault();
        if (!selectedChildId) return;

        try {
            setSubmitting(true);
            const payload = {
                category: evalCategory,
                score: Number(evalScore),
                activitiesCompleted: Number(activitiesCompleted),
                notes: evalNotes,
                milestones: milestoneTitle ? [{ title: milestoneTitle, status: "achieved", date: new Date() }] : [],
            };

            const res = await therapistService.recordChildProgress(selectedChildId, payload);
            if (res.success) {
                setMessage("Developmental progress evaluation recorded successfully!");
                setTimeout(() => setMessage(""), 3500);
                setShowModal(false);
                setEvalNotes("");
                setMilestoneTitle("");
                await loadProgress(selectedChildId);
            }
        } catch (err) {
            console.error("Record progress error:", err);
            alert("Failed to record progress.");
        } finally {
            setSubmitting(false);
        }
    };

    // Calculate latest score for each category
    const categoryScores = {};
    categories.forEach((cat) => {
        const matches = progressRecords.filter((r) => r.category === cat.key);
        if (matches.length > 0) {
            categoryScores[cat.key] = matches[0]; // sorted by recordedAt descending
        }
    });

    const selectedChild = children.find((c) => c._id === selectedChildId);

    return (
        <div className="therapist-progress-container">
            <div className="section-header">
                <div>
                    <h2>Developmental Progress Evaluator</h2>
                    <p>
                        Evaluate and track developmental scores across core pediatric functional domains.
                    </p>
                </div>
                {selectedChildId && (
                    <button
                        className="btn-primary-action"
                        onClick={() => setShowModal(true)}
                    >
                        <FaPlus /> Record Developmental Evaluation
                    </button>
                )}
            </div>

            {message && (
                <div className="alert-message alert-success">
                    <FaCheckCircle />
                    <span>{message}</span>
                </div>
            )}

            {/* Select Child */}
            <div className="table-controls-card">
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <label>Active Child Client: </label>
                    <select
                        value={selectedChildId}
                        onChange={(e) => setSelectedChildId(e.target.value)}
                        style={{ padding: "0.5rem 1rem", borderRadius: "8px", border: "1px solid #cbd5e1" }}
                    >
                        {children.map((c) => (
                            <option key={c._id} value={c._id}>
                                {c.name} ({c.gender})
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="therapist-card card-loading">
                    <FaSpinner className="spin" />
                    <p>Loading progress tracking module...</p>
                </div>
            ) : !selectedChild ? (
                <div className="therapist-card empty-card">
                    <FaChild className="empty-icon" />
                    <h3>No Children Available</h3>
                    <p>Once you accept therapy requests or appointments, client children will appear here.</p>
                </div>
            ) : (
                <div className="progress-content-layout">
                    {/* Domain Scores Cards */}
                    <div className="domain-scores-grid">
                        {categories.map((cat) => {
                            const Icon = cat.icon;
                            const record = categoryScores[cat.key];
                            const score = record ? record.score : 0;
                            const prev = record ? record.previousScore : 0;
                            const delta = score - prev;

                            return (
                                <div key={cat.key} className="domain-card">
                                    <div className="domain-card-top">
                                        <div className="domain-icon-box">
                                            <Icon />
                                        </div>
                                        <span className="domain-score-num">{score}%</span>
                                    </div>

                                    <h4>{cat.label}</h4>

                                    <div className="progress-bar-bg">
                                        <div
                                            className="progress-bar-fill"
                                            style={{
                                                width: `${score}%`,
                                                backgroundColor: score >= 70 ? "#10b981" : score >= 40 ? "#3b82f6" : "#f59e0b",
                                            }}
                                        />
                                    </div>

                                    <div className="domain-footer">
                                        <span>
                                            {delta >= 0 ? `+${delta}% improvement` : `${delta}% change`}
                                        </span>
                                        <small>
                                            {record
                                                ? `Updated ${new Date(record.recordedAt).toLocaleDateString()}`
                                                : "No eval yet"}
                                        </small>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Historical Evaluation Logs */}
                    <div className="therapist-card" style={{ marginTop: "2rem" }}>
                        <div className="card-header">
                            <h3>Evaluation History: {selectedChild.name}</h3>
                        </div>
                        <div className="card-body">
                            {progressRecords.length === 0 ? (
                                <p className="text-muted">No evaluations recorded yet for this child.</p>
                            ) : (
                                <div className="history-table-wrapper">
                                    <table className="custom-table">
                                        <thead>
                                            <tr>
                                                <th>Date</th>
                                                <th>Category</th>
                                                <th>Score</th>
                                                <th>Clinical Notes</th>
                                                <th>Milestones</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {progressRecords.map((r) => (
                                                <tr key={r._id}>
                                                    <td>{new Date(r.recordedAt).toLocaleDateString()}</td>
                                                    <td>
                                                        <span className="badge-category">{r.category}</span>
                                                    </td>
                                                    <td>
                                                        <strong>{r.score}/100</strong>
                                                    </td>
                                                    <td>{r.notes || "Standard assessment"}</td>
                                                    <td>
                                                        {r.milestones?.map((m) => m.title).join(", ") || "-"}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal for recording progress */}
            {showModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Record Evaluation: {selectedChild?.name}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleRecordProgress} className="modal-form">
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Developmental Domain / Category <span className="req">*</span></label>
                                    <select
                                        value={evalCategory}
                                        onChange={(e) => setEvalCategory(e.target.value)}
                                        required
                                    >
                                        {categories.map((c) => (
                                            <option key={c.key} value={c.key}>
                                                {c.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Clinical Proficiency Score (0 - 100) <span className="req">*</span>: <strong>{evalScore}%</strong></label>
                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={evalScore}
                                        onChange={(e) => setEvalScore(e.target.value)}
                                        style={{ width: "100%" }}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Target Activities Completed</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={activitiesCompleted}
                                        onChange={(e) => setActivitiesCompleted(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Clinical Notes / Observation</label>
                                    <textarea
                                        rows="3"
                                        placeholder="Specific improvements observed, prompt level required..."
                                        value={evalNotes}
                                        onChange={(e) => setEvalNotes(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Milestone Achieved (Optional)</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Can independently pronounce multi-syllable words"
                                        value={milestoneTitle}
                                        onChange={(e) => setMilestoneTitle(e.target.value)}
                                    />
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
                                    {submitting ? <><FaSpinner className="spin" /> Saving...</> : "Save Progress Evaluation"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TherapistProgress;
