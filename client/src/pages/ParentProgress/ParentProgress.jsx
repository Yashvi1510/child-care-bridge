import React, {
    useEffect,
    useMemo,
    useState,
} from "react";

import { useNavigate } from "react-router-dom";

import {
    FaChartLine,
    FaChild,
    FaPlus,
    FaRobot,
    FaTrophy,
    FaTasks,
    FaLightbulb,
    FaArrowUp,
    FaArrowDown,
    FaMinus,
    FaSave,
    FaTimes,
    FaSyncAlt,
} from "react-icons/fa";

import api from "../../services/api";

import "./ParentProgress.css";

const categories = [
    {
        value: "speech",
        label: "Speech",
        icon: "🗣️",
    },
    {
        value: "communication",
        label: "Communication",
        icon: "💬",
    },
    {
        value: "fineMotor",
        label: "Fine Motor",
        icon: "✋",
    },
    {
        value: "grossMotor",
        label: "Gross Motor",
        icon: "🏃",
    },
    {
        value: "social",
        label: "Social",
        icon: "🤝",
    },
    {
        value: "cognitive",
        label: "Cognitive",
        icon: "🧠",
    },
    {
        value: "dailyLiving",
        label: "Daily Living",
        icon: "🌱",
    },
    {
        value: "sensory",
        label: "Sensory",
        icon: "🌈",
    },
];

const emptyForm = {
    category: "speech",
    score: "",
    activitiesCompleted: 0,
    notes: "",
};

const calculateAge = (dob) => {
    if (!dob) {
        return "";
    }

    const birthDate = new Date(dob);
    const today = new Date();

    let age =
        today.getFullYear() -
        birthDate.getFullYear();

    const monthDifference =
        today.getMonth() -
        birthDate.getMonth();

    if (
        monthDifference < 0 ||
        (
            monthDifference === 0 &&
            today.getDate() < birthDate.getDate()
        )
    ) {
        age--;
    }

    return age;
};

const getCategoryLabel = (value) => {
    const category = categories.find(
        (item) => item.value === value
    );

    return category
        ? category.label
        : value;
};

const getCategoryIcon = (value) => {
    const category = categories.find(
        (item) => item.value === value
    );

    return category
        ? category.icon
        : "📊";
};

const getScoreStatus = (score) => {
    if (score >= 80) {
        return "Strong";
    }

    if (score >= 60) {
        return "Good";
    }

    if (score >= 40) {
        return "Developing";
    }

    return "Needs Practice";
};

const ParentProgress = () => {
    const navigate = useNavigate();
    const [children, setChildren] =
        useState([]);

    const [selectedChildId, setSelectedChildId] =
        useState("");

    const [progress, setProgress] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [progressLoading, setProgressLoading] =
        useState(false);

    const [saving, setSaving] =
        useState(false);

    const [aiLoading, setAiLoading] =
        useState(false);

    const [aiResult, setAiResult] =
        useState(null);

    const [showForm, setShowForm] =
        useState(false);

    const [form, setForm] =
        useState(emptyForm);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    // ==================================================
    // LOAD CHILDREN
    // ==================================================

    useEffect(() => {
        loadChildren();
    }, []);

    const loadChildren = async () => {
        try {
            setLoading(true);
            setError("");

            const response =
                await api.get("/children");

            const childData =
                response.data?.children ||
                response.data?.data ||
                response.data ||
                [];

            setChildren(
                Array.isArray(childData)
                    ? childData
                    : []
            );

            if (
                Array.isArray(childData) &&
                childData.length > 0
            ) {
                setSelectedChildId(
                    childData[0]._id
                );
            }
        } catch (err) {
            console.error(
                "Children loading error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Unable to load children."
            );
        } finally {
            setLoading(false);
        }
    };

    // ==================================================
    // LOAD CHILD PROGRESS
    // ==================================================

    useEffect(() => {
        if (selectedChildId) {
            loadProgress(selectedChildId);
        }
    }, [selectedChildId]);

    const loadProgress = async (
        childId
    ) => {
        try {
            setProgressLoading(true);
            setError("");
            setAiResult(null);

            const response =
                await api.get(
                    `/progress/child/${childId}`
                );

            setProgress(
                response.data?.progress || []
            );
        } catch (err) {
            console.error(
                "Progress loading error:",
                err
            );

            setError(
                err.response?.data?.message ||
                "Unable to load progress."
            );
        } finally {
            setProgressLoading(false);
        }
    };

    // ==================================================
    // SELECTED CHILD
    // ==================================================

    const selectedChild = useMemo(
        () =>
            children.find(
                (child) =>
                    child._id ===
                    selectedChildId
            ),
        [
            children,
            selectedChildId,
        ]
    );

    // ==================================================
    // LATEST CATEGORY DATA
    // ==================================================

    const latestByCategory =
        useMemo(() => {
            const result = {};

            progress.forEach((item) => {
                if (
                    !result[item.category]
                ) {
                    result[item.category] =
                        item;
                }
            });

            return result;
        }, [progress]);

    // ==================================================
    // OVERALL SCORE
    // ==================================================

    const overallScore = useMemo(() => {
        const values =
            Object.values(
                latestByCategory
            ).map(
                (item) => item.score
            );

        if (!values.length) {
            return 0;
        }

        return Math.round(
            values.reduce(
                (sum, value) =>
                    sum + value,
                0
            ) / values.length
        );
    }, [latestByCategory]);

    // ==================================================
    // TOTAL ACTIVITIES
    // ==================================================

    const totalActivities =
        useMemo(() => {
            return progress.reduce(
                (
                    total,
                    item
                ) =>
                    total +
                    Number(
                        item.activitiesCompleted ||
                        0
                    ),
                0
            );
        }, [progress]);

    // ==================================================
    // MILESTONES
    // ==================================================

    const milestones = useMemo(() => {
        const all = [];

        progress.forEach((item) => {
            if (
                Array.isArray(
                    item.milestones
                )
            ) {
                item.milestones.forEach(
                    (milestone) => {
                        all.push({
                            ...milestone,
                            category:
                                item.category,
                        });
                    }
                );
            }
        });

        return all;
    }, [progress]);

    // ==================================================
    // FORM CHANGE
    // ==================================================

    const handleFormChange = (
        event
    ) => {
        const {
            name,
            value,
        } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    // ==================================================
    // SAVE PROGRESS
    // ==================================================

    const handleSaveProgress =
        async (event) => {
            event.preventDefault();

            if (!selectedChildId) {
                setError(
                    "Please select a child."
                );
                return;
            }

            if (
                form.score === "" ||
                Number(form.score) < 0 ||
                Number(form.score) > 100
            ) {
                setError(
                    "Score must be between 0 and 100."
                );
                return;
            }

            try {
                setSaving(true);
                setError("");
                setSuccess("");

                await api.post(
                    "/progress",
                    {
                        childId:
                            selectedChildId,

                        category:
                            form.category,

                        score:
                            Number(
                                form.score
                            ),

                        activitiesCompleted:
                            Number(
                                form.activitiesCompleted ||
                                0
                            ),

                        notes:
                            form.notes,
                    }
                );

                setSuccess(
                    "Progress saved successfully."
                );

                setForm(emptyForm);
                setShowForm(false);

                await loadProgress(
                    selectedChildId
                );
            } catch (err) {
                console.error(
                    "Save progress error:",
                    err
                );

                setError(
                    err.response?.data?.message ||
                    "Unable to save progress."
                );
            } finally {
                setSaving(false);
            }
        };

    // ==================================================
    // GEMINI AI
    // ==================================================

    const handleGenerateAI =
        async () => {
            if (!selectedChildId) {
                return;
            }

            if (!progress.length) {
                setError(
                    "Add at least one progress record before using AI."
                );
                return;
            }

            try {
                setAiLoading(true);
                setError("");

                const response =
                    await api.post(
                        `/progress/ai-summary/${selectedChildId}`
                    );

                setAiResult(
                    response.data?.aiResult ||
                    null
                );
            } catch (err) {
                console.error(
                    "AI progress error:",
                    err
                );

                setError(
                    err.response?.data?.message ||
                    "Unable to generate AI summary."
                );
            } finally {
                setAiLoading(false);
            }
        };

    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {
        return (
            <div className="progress-page">
                <div className="progress-loading">
                    <FaSyncAlt className="spin" />
                    <p>
                        Loading your Progress
                        Tracker...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="progress-page">
            <button
                type="button"
                className="back-dashboard-button"
                onClick={() => navigate("/parent-dashboard")}
            >
                ← Back to Dashboard
            </button>

            {/* ==========================================
                HEADER
            ========================================== */}

            <section className="progress-header">

                <div>
                    <span className="progress-eyebrow">
                        CHILD DEVELOPMENT
                    </span>

                    <h1>
                        Progress Tracker
                    </h1>

                    <p>
                        Track your child's
                        development, celebrate
                        milestones, and get
                        AI-powered educational
                        guidance.
                    </p>
                </div>

                <div className="progress-header-icon">
                    <FaChartLine />
                </div>

            </section>

            {/* ==========================================
                CHILD SELECTOR
            ========================================== */}

            {children.length > 0 ? (
                <section className="child-selector-card">

                    <div className="child-selector-left">

                        <div className="child-avatar">
                            {selectedChild?.profileImage ? (
                                <img
                                    src={
                                        selectedChild.profileImage
                                    }
                                    alt={
                                        selectedChild.name
                                    }
                                />
                            ) : (
                                <FaChild />
                            )}
                        </div>

                        <div>
                            <span>
                                Tracking progress for
                            </span>

                            <h2>
                                {selectedChild?.name}
                            </h2>

                            {selectedChild?.dob && (
                                <p>
                                    Age{" "}
                                    {calculateAge(
                                        selectedChild.dob
                                    )}{" "}
                                    years
                                </p>
                            )}
                        </div>

                    </div>

                    <select
                        value={
                            selectedChildId
                        }
                        onChange={(event) =>
                            setSelectedChildId(
                                event.target.value
                            )
                        }
                        className="child-select"
                    >
                        {children.map(
                            (child) => (
                                <option
                                    key={
                                        child._id
                                    }
                                    value={
                                        child._id
                                    }
                                >
                                    {child.name}
                                </option>
                            )
                        )}
                    </select>

                </section>
            ) : (
                <section className="empty-child-card">
                    <FaChild />

                    <h2>
                        No child profile found
                    </h2>

                    <p>
                        Add a child profile first
                        to start tracking
                        development.
                    </p>
                </section>
            )}

            {error && (
                <div className="progress-alert error">
                    {error}
                </div>
            )}

            {success && (
                <div className="progress-alert success">
                    {success}
                </div>
            )}

            {selectedChild && (
                <>
                    {/* ======================================
                        SUMMARY STATS
                    ====================================== */}

                    <section className="progress-stats">

                        <div className="progress-stat-card overall">

                            <div className="stat-icon">
                                <FaChartLine />
                            </div>

                            <div>
                                <span>
                                    Overall Progress
                                </span>

                                <strong>
                                    {overallScore}%
                                </strong>
                            </div>

                        </div>

                        <div className="progress-stat-card">

                            <div className="stat-icon">
                                <FaTasks />
                            </div>

                            <div>
                                <span>
                                    Activities
                                </span>

                                <strong>
                                    {totalActivities}
                                </strong>
                            </div>

                        </div>

                        <div className="progress-stat-card">

                            <div className="stat-icon">
                                <FaTrophy />
                            </div>

                            <div>
                                <span>
                                    Milestones
                                </span>

                                <strong>
                                    {
                                        milestones.filter(
                                            (item) =>
                                                item.status ===
                                                "achieved"
                                        ).length
                                    }
                                </strong>
                            </div>

                        </div>

                        <div className="progress-stat-card">

                            <div className="stat-icon">
                                <FaChild />
                            </div>

                            <div>
                                <span>
                                    Areas Tracked
                                </span>

                                <strong>
                                    {
                                        Object.keys(
                                            latestByCategory
                                        ).length
                                    }
                                    /8
                                </strong>
                            </div>

                        </div>

                    </section>

                    {/* ======================================
                        ACTIONS
                    ====================================== */}

                    <section className="progress-actions">

                        <button
                            className="primary-progress-button"
                            onClick={() =>
                                setShowForm(
                                    true
                                )
                            }
                        >
                            <FaPlus />
                            Add Progress
                        </button>

                        <button
                            className="ai-progress-button"
                            onClick={
                                handleGenerateAI
                            }
                            disabled={
                                aiLoading ||
                                !progress.length
                            }
                        >
                            <FaRobot />

                            {aiLoading
                                ? "Generating..."
                                : "Ask CareBridge AI"}
                        </button>

                    </section>

                    {/* ======================================
                        CATEGORY PROGRESS
                    ====================================== */}

                    <section className="progress-section">

                        <div className="section-heading">

                            <div>
                                <span>
                                    DEVELOPMENT AREAS
                                </span>

                                <h2>
                                    Development
                                    Progress
                                </h2>
                            </div>

                            <p>
                                Your latest
                                progress in each
                                development area.
                            </p>

                        </div>

                        {progressLoading ? (
                            <div className="section-loader">
                                <FaSyncAlt className="spin" />
                                Loading progress...
                            </div>
                        ) : (
                            <div className="category-grid">

                                {categories.map(
                                    (category) => {
                                        const item =
                                            latestByCategory[
                                            category.value
                                            ];

                                        const score =
                                            item?.score ||
                                            0;

                                        const previous =
                                            item?.previousScore ||
                                            0;

                                        const difference =
                                            score -
                                            previous;

                                        return (
                                            <div
                                                className="category-card"
                                                key={
                                                    category.value
                                                }
                                            >

                                                <div className="category-card-top">

                                                    <div className="category-icon">
                                                        {
                                                            category.icon
                                                        }
                                                    </div>

                                                    <div>
                                                        <h3>
                                                            {
                                                                category.label
                                                            }
                                                        </h3>

                                                        <span>
                                                            {
                                                                item
                                                                    ? getScoreStatus(
                                                                        score
                                                                    )
                                                                    : "Not tracked yet"}
                                                        </span>
                                                    </div>

                                                </div>

                                                <div className="category-score-row">

                                                    <strong>
                                                        {score}%
                                                    </strong>

                                                    {item &&
                                                        difference !==
                                                        0 && (
                                                            <span
                                                                className={
                                                                    difference >
                                                                        0
                                                                        ? "score-up"
                                                                        : "score-down"
                                                                }
                                                            >
                                                                {difference >
                                                                    0 ? (
                                                                    <FaArrowUp />
                                                                ) : (
                                                                    <FaArrowDown />
                                                                )}

                                                                {Math.abs(
                                                                    difference
                                                                )}
                                                                %
                                                            </span>
                                                        )}

                                                    {item &&
                                                        difference ===
                                                        0 && (
                                                            <span className="score-same">
                                                                <FaMinus />
                                                                Stable
                                                            </span>
                                                        )}

                                                </div>

                                                <div className="progress-bar">
                                                    <div
                                                        className="progress-bar-fill"
                                                        style={{
                                                            width: `${score}%`,
                                                        }}
                                                    />
                                                </div>

                                                {item?.activitiesCompleted >
                                                    0 && (
                                                        <p className="category-activity">
                                                            <FaTasks />
                                                            {
                                                                item.activitiesCompleted
                                                            }{" "}
                                                            activities
                                                            completed
                                                        </p>
                                                    )}

                                            </div>
                                        );
                                    }
                                )}

                            </div>
                        )}

                    </section>

                    {/* ======================================
                        AI RESULT
                    ====================================== */}

                    {aiResult && (
                        <section className="ai-result-section">

                            <div className="ai-result-header">

                                <div className="ai-result-icon">
                                    <FaRobot />
                                </div>

                                <div>
                                    <span>
                                        CAREBRIDGE AI
                                    </span>

                                    <h2>
                                        Progress Insights
                                    </h2>
                                </div>

                            </div>

                            <div className="ai-summary-box">
                                <h3>
                                    {aiResult.summary}
                                </h3>

                                <span className="ai-overall-status">
                                    Overall trend:{" "}
                                    {
                                        aiResult.overallProgress
                                    }
                                </span>
                            </div>

                            <div className="ai-columns">

                                {/* STRENGTHS */}

                                <div className="ai-column">

                                    <h3>
                                        🌟 Strengths
                                    </h3>

                                    {(
                                        aiResult.strengths ||
                                        []
                                    ).map(
                                        (
                                            item,
                                            index
                                        ) => (
                                            <div
                                                className="ai-list-card"
                                                key={
                                                    index
                                                }
                                            >
                                                <strong>
                                                    {
                                                        item.area
                                                    }
                                                </strong>

                                                <p>
                                                    {
                                                        item.explanation
                                                    }
                                                </p>
                                            </div>
                                        )
                                    )}

                                </div>

                                {/* PRACTICE */}

                                <div className="ai-column">

                                    <h3>
                                        🎯 Areas to Practice
                                    </h3>

                                    {(
                                        aiResult.areasToPractice ||
                                        []
                                    ).map(
                                        (
                                            item,
                                            index
                                        ) => (
                                            <div
                                                className="ai-list-card"
                                                key={
                                                    index
                                                }
                                            >
                                                <strong>
                                                    {
                                                        item.area
                                                    }
                                                </strong>

                                                <p>
                                                    {
                                                        item.explanation
                                                    }
                                                </p>
                                            </div>
                                        )
                                    )}

                                </div>

                            </div>

                            {/* ACTIVITIES */}

                            <div className="ai-activities">

                                <h3>
                                    <FaLightbulb />
                                    Recommended Home
                                    Activities
                                </h3>

                                <div className="ai-activity-grid">

                                    {(
                                        aiResult.recommendedActivities ||
                                        []
                                    ).map(
                                        (
                                            activity,
                                            index
                                        ) => (
                                            <div
                                                className="ai-activity-card"
                                                key={
                                                    index
                                                }
                                            >
                                                <span>
                                                    {
                                                        activity.area
                                                    }
                                                </span>

                                                <h4>
                                                    {
                                                        activity.title
                                                    }
                                                </h4>

                                                <p>
                                                    {
                                                        activity.description
                                                    }
                                                </p>

                                                <small>
                                                    {
                                                        activity.frequency
                                                    }
                                                </small>
                                            </div>
                                        )
                                    )}

                                </div>

                            </div>

                            {/* PARENT GUIDANCE */}

                            {aiResult.parentGuidance
                                ?.length >
                                0 && (
                                    <div className="ai-guidance">

                                        <h3>
                                            💙 Parent Guidance
                                        </h3>

                                        <ul>
                                            {aiResult.parentGuidance.map(
                                                (
                                                    item,
                                                    index
                                                ) => (
                                                    <li
                                                        key={
                                                            index
                                                        }
                                                    >
                                                        {item}
                                                    </li>
                                                )
                                            )}
                                        </ul>

                                    </div>
                                )}

                            <div className="ai-disclaimer">
                                <FaRobot />

                                <span>
                                    {aiResult.disclaimer ||
                                        "AI guidance is educational only and does not provide medical diagnosis or replace professional evaluation."}
                                </span>
                            </div>

                        </section>
                    )}

                    {/* ======================================
                        MILESTONES
                    ====================================== */}

                    <section className="progress-section">

                        <div className="section-heading">

                            <div>
                                <span>
                                    ACHIEVEMENTS
                                </span>

                                <h2>
                                    Milestones
                                </h2>
                            </div>

                        </div>

                        {milestones.length > 0 ? (
                            <div className="milestones-list">

                                {milestones.map(
                                    (
                                        milestone,
                                        index
                                    ) => (
                                        <div
                                            className="milestone-item"
                                            key={
                                                milestone._id ||
                                                index
                                            }
                                        >

                                            <div
                                                className={
                                                    milestone.status ===
                                                        "achieved"
                                                        ? "milestone-check achieved"
                                                        : "milestone-check"
                                                }
                                            >
                                                <FaTrophy />
                                            </div>

                                            <div className="milestone-content">

                                                <h3>
                                                    {
                                                        milestone.title
                                                    }
                                                </h3>

                                                <span>
                                                    {
                                                        getCategoryLabel(
                                                            milestone.category
                                                        )
                                                    }
                                                </span>

                                            </div>

                                            <div
                                                className={`milestone-status ${milestone.status}`}
                                            >
                                                {
                                                    milestone.status
                                                }
                                            </div>

                                        </div>
                                    )
                                )}

                            </div>
                        ) : (
                            <div className="empty-progress">
                                <FaTrophy />

                                <h3>
                                    No milestones yet
                                </h3>

                                <p>
                                    Add progress records
                                    with milestones to
                                    celebrate your
                                    child's achievements.
                                </p>
                            </div>
                        )}

                    </section>

                    {/* ======================================
                        RECENT RECORDS
                    ====================================== */}

                    <section className="progress-section">

                        <div className="section-heading">

                            <div>
                                <span>
                                    HISTORY
                                </span>

                                <h2>
                                    Recent Progress
                                </h2>
                            </div>

                        </div>

                        {progress.length > 0 ? (
                            <div className="progress-history">

                                {progress
                                    .slice(
                                        0,
                                        10
                                    )
                                    .map(
                                        (
                                            item
                                        ) => (
                                            <div
                                                className="history-item"
                                                key={
                                                    item._id
                                                }
                                            >

                                                <div className="history-icon">
                                                    {
                                                        getCategoryIcon(
                                                            item.category
                                                        )
                                                    }
                                                </div>

                                                <div className="history-main">

                                                    <h3>
                                                        {
                                                            getCategoryLabel(
                                                                item.category
                                                            )
                                                        }
                                                    </h3>

                                                    <p>
                                                        {item.notes ||
                                                            "Progress recorded."}
                                                    </p>

                                                </div>

                                                <div className="history-score">
                                                    <strong>
                                                        {
                                                            item.score
                                                        }
                                                        %
                                                    </strong>

                                                    <span>
                                                        {new Date(
                                                            item.recordedAt
                                                        ).toLocaleDateString(
                                                            "en-IN"
                                                        )}
                                                    </span>
                                                </div>

                                            </div>
                                        )
                                    )}

                            </div>
                        ) : (
                            <div className="empty-progress">
                                <FaChartLine />

                                <h3>
                                    No progress records
                                    yet
                                </h3>

                                <p>
                                    Start by adding your
                                    child's first
                                    development
                                    progress record.
                                </p>
                            </div>
                        )}

                    </section>

                </>
            )}

            {/* ==========================================
                ADD PROGRESS MODAL
            ========================================== */}

            {showForm && (
                <div
                    className="progress-modal-overlay"
                    onClick={() =>
                        setShowForm(false)
                    }
                >
                    <div
                        className="progress-modal"
                        onClick={(event) =>
                            event.stopPropagation()
                        }
                    >

                        <div className="modal-header">

                            <div>
                                <span>
                                    PROGRESS UPDATE
                                </span>

                                <h2>
                                    Add Progress
                                </h2>
                            </div>

                            <button
                                onClick={() =>
                                    setShowForm(
                                        false
                                    )
                                }
                                className="modal-close"
                            >
                                <FaTimes />
                            </button>

                        </div>

                        <form
                            onSubmit={
                                handleSaveProgress
                            }
                        >

                            <div className="form-group">

                                <label>
                                    Development Area
                                </label>

                                <select
                                    name="category"
                                    value={
                                        form.category
                                    }
                                    onChange={
                                        handleFormChange
                                    }
                                >
                                    {categories.map(
                                        (
                                            category
                                        ) => (
                                            <option
                                                key={
                                                    category.value
                                                }
                                                value={
                                                    category.value
                                                }
                                            >
                                                {
                                                    category.label
                                                }
                                            </option>
                                        )
                                    )}
                                </select>

                            </div>

                            <div className="form-group">

                                <label>
                                    Progress Score
                                    <span>
                                        0 - 100
                                    </span>
                                </label>

                                <input
                                    type="number"
                                    name="score"
                                    min="0"
                                    max="100"
                                    value={
                                        form.score
                                    }
                                    onChange={
                                        handleFormChange
                                    }
                                    placeholder="Example: 75"
                                    required
                                />

                            </div>

                            <div className="form-group">

                                <label>
                                    Activities Completed
                                </label>

                                <input
                                    type="number"
                                    name="activitiesCompleted"
                                    min="0"
                                    value={
                                        form.activitiesCompleted
                                    }
                                    onChange={
                                        handleFormChange
                                    }
                                />

                            </div>

                            <div className="form-group">

                                <label>
                                    Parent Notes
                                </label>

                                <textarea
                                    name="notes"
                                    value={
                                        form.notes
                                    }
                                    onChange={
                                        handleFormChange
                                    }
                                    placeholder="Describe what you observed..."
                                    rows="4"
                                />

                            </div>

                            <div className="modal-actions">

                                <button
                                    type="button"
                                    className="cancel-button"
                                    onClick={() =>
                                        setShowForm(
                                            false
                                        )
                                    }
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="save-button"
                                    disabled={
                                        saving
                                    }
                                >
                                    <FaSave />

                                    {saving
                                        ? "Saving..."
                                        : "Save Progress"}
                                </button>

                            </div>

                        </form>

                    </div>
                </div>
            )}

        </div>
    );
};

export default ParentProgress;