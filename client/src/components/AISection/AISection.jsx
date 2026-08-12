
import React from "react";
import { useNavigate } from "react-router-dom";

import {
    FaRobot,
    FaArrowRight,
    FaShieldAlt,
    FaLightbulb,
    FaChild,
} from "react-icons/fa";

import "./AISection.css";

const AISection = () => {
    const navigate = useNavigate();

    const handleStartAI = () => {
        const token =
            localStorage.getItem("ccb_token") ||
            localStorage.getItem("token");

        if (!token) {
            navigate("/login", {
                state: {
                    from: "/parent-dashboard/ai-screening",
                    message: "Please login to continue.",
                },
            });

            return;
        }

        navigate("/parent-dashboard/ai-screening");
    };

    return (
        <section className="ai-section">
            <div className="ai-container">

                {/* LEFT CONTENT */}
                <div className="ai-content">

                    <div className="ai-badge">
                        <FaRobot />
                        <span>
                            Powered by CareBridge AI
                        </span>
                    </div>

                    <h2>
                        Understand Your Child's
                        <span> Development Better</span>
                    </h2>

                    <p className="ai-description">
                        CareBridge AI provides educational guidance
                        based on your child's information, development
                        areas, and questionnaire responses.
                    </p>

                    <div className="ai-features">

                        <div className="ai-feature">
                            <div className="ai-feature-icon">
                                <FaChild />
                            </div>

                            <div>
                                <strong>
                                    Child-Centered Guidance
                                </strong>

                                <span>
                                    Suggestions based on your child's
                                    developmental needs.
                                </span>
                            </div>
                        </div>

                        <div className="ai-feature">
                            <div className="ai-feature-icon">
                                <FaLightbulb />
                            </div>

                            <div>
                                <strong>
                                    Practical Activities
                                </strong>

                                <span>
                                    Get simple educational activities
                                    for home practice.
                                </span>
                            </div>
                        </div>

                        <div className="ai-feature">
                            <div className="ai-feature-icon">
                                <FaShieldAlt />
                            </div>

                            <div>
                                <strong>
                                    Educational Only
                                </strong>

                                <span>
                                    AI guidance does not provide a
                                    medical diagnosis.
                                </span>
                            </div>
                        </div>

                    </div>

                    <button
                        type="button"
                        className="ai-primary-btn"
                        onClick={handleStartAI}
                    >
                        <span>
                            Try CareBridge AI
                        </span>

                        <FaArrowRight />
                    </button>

                </div>

                {/* RIGHT VISUAL */}
                <div className="ai-visual">

                    <div className="ai-glow"></div>

                    <div className="ai-main-card">

                        <div className="ai-robot-icon">
                            <FaRobot />
                        </div>

                        <div className="ai-card-title">
                            CareBridge AI
                        </div>

                        <div className="ai-card-subtitle">
                            Child Development Support
                        </div>

                        <div className="ai-progress">

                            <div className="ai-progress-header">
                                <span>
                                    Development Areas
                                </span>

                                <span>
                                    AI Guidance
                                </span>
                            </div>

                            <div className="ai-progress-bar">
                                <span></span>
                            </div>

                        </div>

                        <div className="ai-suggestion">

                            <div className="ai-suggestion-icon">
                                <FaLightbulb />
                            </div>

                            <div>
                                <strong>
                                    Personalized Activity
                                </strong>

                                <p>
                                    Practice communication through
                                    simple daily activities.
                                </p>
                            </div>

                        </div>

                    </div>

                    <div className="ai-floating-card ai-card-one">
                        <FaChild />
                        <span>
                            Child Profile
                        </span>
                    </div>

                    <div className="ai-floating-card ai-card-two">
                        <FaLightbulb />
                        <span>
                            Smart Suggestions
                        </span>
                    </div>

                </div>

            </div>
        </section>
    );
};

export default AISection;
