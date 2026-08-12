import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import {
    FaClipboardList,
    FaPlus,
    FaChild,
    FaCalendarAlt,
    FaCheckCircle,
    FaHourglassHalf,
    FaSpinner,
    FaEdit,
    FaBullseye,
    FaHome,
    FaClock,
} from "react-icons/fa";
import therapistService from "../../services/therapistService";

const TherapistTherapyPlans = () => {
    const [searchParams] = useSearchParams();
    const queryChildId = searchParams.get("childId");

    const [plans, setPlans] = useState([]);
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");

    // Form inputs
    const [selectedChildId, setSelectedChildId] = useState(queryChildId || "");
    const [title, setTitle] = useState("");
    const [therapyType, setTherapyType] = useState("Speech & Language Therapy");
    const [domain, setDomain] = useState("Communication & Language");
    const [baselineObservations, setBaselineObservations] = useState("");
    const [shortTermGoals, setShortTermGoals] = useState("");
    const [longTermGoals, setLongTermGoals] = useState("");
    const [recommendedActivities, setRecommendedActivities] = useState("");
    const [homePracticeInstructions, setHomePracticeInstructions] = useState("");
    const [parentGuidance, setParentGuidance] = useState("");
    const [sessionFrequency, setSessionFrequency] = useState("2 sessions / week");
    const [sessionDuration, setSessionDuration] = useState(45);
    const [targetReviewDate, setTargetReviewDate] = useState("");

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [plansRes, childrenRes] = await Promise.all([
                therapistService.getTherapyPlans(),
                therapistService.getChildren(),
            ]);

            if (plansRes.success) setPlans(plansRes.plans || []);
            if (childrenRes.success) {
                setChildren(childrenRes.children || []);
                if (queryChildId && !selectedChildId) {
                    setSelectedChildId(queryChildId);
                    setShowCreateModal(true);
                }
            }
        } catch (err) {
            console.error("Load therapy plans error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreatePlan = async (e) => {
        e.preventDefault();
        if (!selectedChildId) {
            alert("Please select a child for this therapy plan.");
            return;
        }

        try {
            setSubmitting(true);
            const payload = {
                childId: selectedChildId,
                title,
                therapyType,
                domain,
                baselineObservations,
                shortTermGoals: shortTermGoals.split("\n").filter((g) => g.trim()),
                longTermGoals: longTermGoals.split("\n").filter((g) => g.trim()),
                recommendedActivities: recommendedActivities.split("\n").filter((a) => a.trim()),
                homePracticeInstructions,
                parentGuidance,
                sessionFrequency,
                sessionDuration: Number(sessionDuration),
                targetReviewDate: targetReviewDate || null,
            };

            const res = await therapistService.createTherapyPlan(payload);
            if (res.success) {
                setMessage("Therapy plan created successfully and shared with child's parent!");
                setTimeout(() => setMessage(""), 4000);
                setShowCreateModal(false);
                // Reset form
                setTitle("");
                setBaselineObservations("");
                setShortTermGoals("");
                setLongTermGoals("");
                setRecommendedActivities("");
                setHomePracticeInstructions("");
                await loadData();
            }
        } catch (err) {
            console.error("Create plan error:", err);
            alert(err.response?.data?.message || "Failed to create therapy plan.");
        } finally {
            setSubmitting(false);
        }
    };

    const handleUpdateStatus = async (planId, status) => {
        try {
            const res = await therapistService.updateTherapyPlan(planId, { status });
            if (res.success) {
                setMessage(`Plan status updated to ${status}.`);
                setTimeout(() => setMessage(""), 3000);
                await loadData();
            }
        } catch (err) {
            console.error("Update plan status error:", err);
        }
    };

    return (
        <div className="therapist-plans-container">
            <div className="section-header">
                <div>
                    <h2>Clinical Therapy Plans</h2>
                    <p>
                        Design individualized therapeutic roadmaps with milestone goals, parent home exercises, and frequency schedules.
                    </p>
                </div>
                <button
                    className="btn-primary-action"
                    onClick={() => setShowCreateModal(true)}
                >
                    <FaPlus /> Create New Plan
                </button>
            </div>

            {message && (
                <div className="alert-message alert-success">
                    <FaCheckCircle />
                    <span>{message}</span>
                </div>
            )}

            {loading ? (
                <div className="therapist-card card-loading">
                    <FaSpinner className="spin" />
                    <p>Loading therapy plans...</p>
                </div>
            ) : plans.length === 0 ? (
                <div className="therapist-card empty-card">
                    <FaClipboardList className="empty-icon" />
                    <h3>No Therapy Plans Created Yet</h3>
                    <p>
                        Create structured therapy plans for your client children to monitor developmental growth.
                    </p>
                    <button
                        className="btn-primary-action"
                        style={{ marginTop: "1rem" }}
                        onClick={() => setShowCreateModal(true)}
                    >
                        <FaPlus /> Create Your First Plan
                    </button>
                </div>
            ) : (
                <div className="plans-grid">
                    {plans.map((plan) => (
                        <div key={plan._id} className="plan-card">
                            <div className="plan-card-header">
                                <div>
                                    <span className="plan-domain-pill">{plan.domain}</span>
                                    <h3>{plan.title}</h3>
                                    <div className="plan-child-link">
                                        <FaChild /> Client: <strong>{plan.child?.name || "Child"}</strong>
                                    </div>
                                </div>
                                <span className={`status-pill pill-${plan.status}`}>
                                    {plan.status}
                                </span>
                            </div>

                            <div className="plan-card-body">
                                <div className="plan-meta-row">
                                    <span><FaClock /> {plan.sessionFrequency}</span>
                                    <span>Duration: {plan.sessionDuration} mins</span>
                                    {plan.targetReviewDate && (
                                        <span>
                                            <FaCalendarAlt /> Review: {new Date(plan.targetReviewDate).toLocaleDateString()}
                                        </span>
                                    )}
                                </div>

                                {plan.baselineObservations && (
                                    <div className="plan-section-box">
                                        <strong>Baseline Observations:</strong>
                                        <p>{plan.baselineObservations}</p>
                                    </div>
                                )}

                                {plan.shortTermGoals && plan.shortTermGoals.length > 0 && (
                                    <div className="plan-section-box">
                                        <strong><FaBullseye /> Short-Term Goals:</strong>
                                        <ul>
                                            {plan.shortTermGoals.map((g, idx) => (
                                                <li key={idx}>{g}</li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                {plan.homePracticeInstructions && (
                                    <div className="plan-section-box home-box">
                                        <strong><FaHome /> Home Practice for Parents:</strong>
                                        <p>{plan.homePracticeInstructions}</p>
                                    </div>
                                )}
                            </div>

                            <div className="plan-card-footer">
                                <div className="status-toggle-group">
                                    <label>Status: </label>
                                    <select
                                        value={plan.status}
                                        onChange={(e) => handleUpdateStatus(plan._id, e.target.value)}
                                    >
                                        <option value="active">Active</option>
                                        <option value="completed">Completed</option>
                                        <option value="paused">Paused</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Create Plan Modal */}
            {showCreateModal && (
                <div className="modal-overlay">
                    <div className="modal-content modal-large">
                        <div className="modal-header">
                            <h3>Create Individualized Therapy Plan</h3>
                            <button className="modal-close" onClick={() => setShowCreateModal(false)}>
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleCreatePlan} className="modal-form">
                            <div className="modal-body">
                                <div className="form-grid-2">
                                    <div className="form-group">
                                        <label>Select Child Client <span className="req">*</span></label>
                                        <select
                                            value={selectedChildId}
                                            onChange={(e) => setSelectedChildId(e.target.value)}
                                            required
                                        >
                                            <option value="">-- Choose a child --</option>
                                            {children.map((c) => (
                                                <option key={c._id} value={c._id}>
                                                    {c.name} ({c.gender}, parent: {c.parent?.name})
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Plan Title <span className="req">*</span></label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Speech Articulation & Verbal Expression Plan"
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="form-grid-2">
                                    <div className="form-group">
                                        <label>Therapy Specialization</label>
                                        <select
                                            value={therapyType}
                                            onChange={(e) => setTherapyType(e.target.value)}
                                        >
                                            <option value="Speech & Language Therapy">Speech & Language Therapy</option>
                                            <option value="Occupational Therapy">Occupational Therapy</option>
                                            <option value="Behavioral Therapy (ABA)">Behavioral Therapy (ABA)</option>
                                            <option value="Sensory Integration Therapy">Sensory Integration Therapy</option>
                                            <option value="Physical Therapy">Physical Therapy</option>
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label>Developmental Domain</label>
                                        <select
                                            value={domain}
                                            onChange={(e) => setDomain(e.target.value)}
                                        >
                                            <option value="Communication & Language">Communication & Language</option>
                                            <option value="Fine & Gross Motor Skills">Fine & Gross Motor Skills</option>
                                            <option value="Sensory Processing">Sensory Processing</option>
                                            <option value="Social & Emotional Growth">Social & Emotional Growth</option>
                                            <option value="Cognitive & Learning Skills">Cognitive & Learning Skills</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Baseline Clinical Observations</label>
                                    <textarea
                                        rows="2"
                                        placeholder="Current developmental assessment notes, challenges identified..."
                                        value={baselineObservations}
                                        onChange={(e) => setBaselineObservations(e.target.value)}
                                    />
                                </div>

                                <div className="form-grid-2">
                                    <div className="form-group">
                                        <label>Short-Term Goals (One per line)</label>
                                        <textarea
                                            rows="3"
                                            placeholder="Improve eye contact during speech by 50%&#10;Pronounce /r/ and /s/ syllables accurately"
                                            value={shortTermGoals}
                                            onChange={(e) => setShortTermGoals(e.target.value)}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Long-Term Goals (One per line)</label>
                                        <textarea
                                            rows="3"
                                            placeholder="Achieve conversational fluency in everyday phrases&#10;Independently initiate social requests"
                                            value={longTermGoals}
                                            onChange={(e) => setLongTermGoals(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>Home Practice Instructions for Parents</label>
                                    <textarea
                                        rows="2"
                                        placeholder="Exercises parents should practice daily for 15 minutes at home..."
                                        value={homePracticeInstructions}
                                        onChange={(e) => setHomePracticeInstructions(e.target.value)}
                                    />
                                </div>

                                <div className="form-grid-3">
                                    <div className="form-group">
                                        <label>Session Frequency</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. 2 sessions / week"
                                            value={sessionFrequency}
                                            onChange={(e) => setSessionFrequency(e.target.value)}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Duration (Minutes)</label>
                                        <input
                                            type="number"
                                            value={sessionDuration}
                                            onChange={(e) => setSessionDuration(e.target.value)}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Target Review Date</label>
                                        <input
                                            type="date"
                                            value={targetReviewDate}
                                            onChange={(e) => setTargetReviewDate(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={() => setShowCreateModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary-action"
                                    disabled={submitting}
                                >
                                    {submitting ? <><FaSpinner className="spin" /> Creating Plan...</> : "Publish Therapy Plan"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TherapistTherapyPlans;
