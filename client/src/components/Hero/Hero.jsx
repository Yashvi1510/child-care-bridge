import React from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    FaArrowRight,
    FaBookOpen,
    FaRobot,
    FaShieldAlt,
    FaHeart,
    FaStar,
} from "react-icons/fa";

import "./Hero.css";

const Hero = () => {
    const navigate = useNavigate();

    const handleAIAction = () => {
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
        <section className="hero">
            <div className="hero-container">

                {/* =========================
                    LEFT CONTENT
                ========================== */}
                <div className="hero-content">

                    <div className="hero-badge">
                        <FaHeart />
                        <span>
                            Supporting Every Child's Journey
                        </span>
                    </div>

                    <h1>
                        Better Care.
                        <br />

                        <span>
                            Better Growth.
                        </span>

                        Brighter Futures.
                    </h1>

                    <p className="hero-description">
                        CareBridge AI connects parents with child
                        development guidance, therapy support,
                        learning resources, trusted professionals,
                        and affordable therapy products — all in
                        one place.
                    </p>

                    {/* =========================
                        BUTTONS
                    ========================== */}
                    <div className="hero-buttons">

                        {/* LOGIN REQUIRED */}
                        <button
                            type="button"
                            className="hero-primary-btn"
                            onClick={handleAIAction}
                        >
                            <FaRobot />

                            <span>
                                AI Child Support
                            </span>

                            <FaArrowRight />
                        </button>

                        {/* PUBLIC */}
                        <Link
                            to="/learning"
                            className="hero-secondary-btn"
                        >
                            <FaBookOpen />

                            <span>
                                Explore Learning
                            </span>
                        </Link>

                    </div>

                    {/* =========================
                        TRUST
                    ========================== */}
                    <div className="hero-trust">

                        <div className="trust-item">

                            <div className="trust-icon">
                                <FaShieldAlt />
                            </div>

                            <div>
                                <strong>
                                    Safe & Secure
                                </strong>

                                <span>
                                    Your information is protected
                                </span>
                            </div>

                        </div>

                        <div className="trust-item">

                            <div className="trust-icon">
                                <FaHeart />
                            </div>

                            <div>
                                <strong>
                                    Child-Centered
                                </strong>

                                <span>
                                    Designed for every child's needs
                                </span>
                            </div>

                        </div>

                    </div>
                </div>

                {/* =========================
                    RIGHT VISUAL
                ========================== */}
                <div className="hero-visual">

                    <div className="hero-circle"></div>

                    <div className="hero-image-wrapper">

                        <div className="hero-child-placeholder">

                            <span className="child-face">
                                🧒
                            </span>

                            <div className="floating-heart">
                                ❤️
                            </div>

                            <div className="floating-star">
                                <FaStar />
                            </div>

                        </div>

                    </div>

                    {/* =========================
                        AI FLOATING CARD
                    ========================== */}
                    <div className="hero-floating-card card-ai">

                        <div className="floating-card-icon">
                            <FaRobot />
                        </div>

                        <div>
                            <strong>
                                AI Support
                            </strong>

                            <span>
                                Personalized guidance
                            </span>
                        </div>

                    </div>

                    {/* =========================
                        CARE FLOATING CARD
                    ========================== */}
                    <div className="hero-floating-card card-care">

                        <div className="floating-card-icon">
                            <FaHeart />
                        </div>

                        <div>
                            <strong>
                                Child Care
                            </strong>

                            <span>
                                Support for every journey
                            </span>
                        </div>

                    </div>

                </div>

            </div>
        </section>
    );
};

export default Hero;