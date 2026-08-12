import React from "react";
import { Link } from "react-router-dom";

import {
    FaUsers,
    FaHeart,
    FaComments,
    FaArrowRight,
    FaUserCircle,
    FaCheckCircle,
    FaHandsHelping,
} from "react-icons/fa";

import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";

import "./Community.css";

const Community = ({ embedded = false }) => {
    return (
        <>
            {/* SAME NAVBAR */}
            {!embedded && <Navbar />}

            <main className="community-page">

                {/* =========================
                    YOUR COMMUNITY CONTENT
                ========================= */}

                <section className="community-hero">

                    <div className="community-hero-content">

                        <span className="community-label">
                            CAREBRIDGE COMMUNITY
                        </span>

                        <h1>
                            You Don't Have To
                            <br />
                            <span>Navigate It Alone.</span>
                        </h1>

                        <p>
                            Connect with parents, caregivers and
                            professionals, share experiences, ask
                            questions and find support from a caring
                            community.
                        </p>

                        <div className="community-hero-buttons">

                            <a
                                href="#discussions"
                                className="community-primary-btn"
                            >
                                Join the Community
                                <FaArrowRight />
                            </a>

                            <a
                                href="#groups"
                                className="community-secondary-btn"
                            >
                                Explore Groups
                            </a>

                        </div>

                    </div>

                    <div className="community-hero-art">

                        <div className="community-art-circle"></div>

                        <div className="community-person person-one">
                            👩🏻
                        </div>

                        <div className="community-person person-two">
                            👨🏻
                        </div>

                        <div className="community-person person-three">
                            👩🏽
                        </div>

                        <div className="community-person person-four">
                            👨🏽
                        </div>

                        <div className="community-chat-bubble bubble-one">
                            💬
                        </div>

                        <div className="community-chat-bubble bubble-two">
                            ❤️
                        </div>

                    </div>

                </section>


                {/* =========================
                    COMMUNITY STATS
                ========================= */}

                <section className="community-stats">

                    <div className="community-stat">

                        <div className="stat-icon">
                            <FaUsers />
                        </div>

                        <div>
                            <strong>5K+</strong>
                            <span>Community Members</span>
                        </div>

                    </div>

                    <div className="community-stat">

                        <div className="stat-icon">
                            <FaComments />
                        </div>

                        <div>
                            <strong>1.2K+</strong>
                            <span>Helpful Discussions</span>
                        </div>

                    </div>

                    <div className="community-stat">

                        <div className="stat-icon">
                            <FaHeart />
                        </div>

                        <div>
                            <strong>8K+</strong>
                            <span>Supportive Responses</span>
                        </div>

                    </div>

                    <div className="community-stat">

                        <div className="stat-icon">
                            <FaHandsHelping />
                        </div>

                        <div>
                            <strong>100+</strong>
                            <span>Professionals</span>
                        </div>

                    </div>

                </section>


                {/* =========================
                    GROUPS
                ========================= */}

                <section
                    className="community-groups"
                    id="groups"
                >

                    <div className="community-section-heading">

                        <span>
                            FIND YOUR PEOPLE
                        </span>

                        <h2>
                            Join A Community
                            <br />
                            That Understands
                        </h2>

                        <p>
                            Find a group that matches your interests,
                            questions and journey.
                        </p>

                    </div>

                    <div className="groups-grid">

                        <div className="group-card">

                            <div className="group-icon">
                                👨‍👩‍👧
                            </div>

                            <h3>
                                Parents Community
                            </h3>

                            <p>
                                Connect with parents, share experiences
                                and learn from each other.
                            </p>

                            <div className="group-bottom">

                                <span>
                                    <FaUsers />
                                    2.4K members
                                </span>

                                <button>
                                    Join
                                    <FaArrowRight />
                                </button>

                            </div>

                        </div>


                        <div className="group-card">

                            <div className="group-icon">
                                🧠
                            </div>

                            <h3>
                                Development & Learning
                            </h3>

                            <p>
                                Discuss learning, communication,
                                behaviour and development.
                            </p>

                            <div className="group-bottom">

                                <span>
                                    <FaUsers />
                                    1.8K members
                                </span>

                                <button>
                                    Join
                                    <FaArrowRight />
                                </button>

                            </div>

                        </div>


                        <div className="group-card">

                            <div className="group-icon">
                                💚
                            </div>

                            <h3>
                                Wellbeing & Support
                            </h3>

                            <p>
                                A safe space to talk about challenges,
                                progress and wellbeing.
                            </p>

                            <div className="group-bottom">

                                <span>
                                    <FaUsers />
                                    1.2K members
                                </span>

                                <button>
                                    Join
                                    <FaArrowRight />
                                </button>

                            </div>

                        </div>

                    </div>

                </section>


                {/* =========================
                    DISCUSSIONS
                ========================= */}

                <section
                    className="discussions-section"
                    id="discussions"
                >

                    <div className="discussions-container">

                        <div className="discussions-header">

                            <div className="community-section-heading">

                                <span>
                                    COMMUNITY DISCUSSIONS
                                </span>

                                <h2>
                                    What's On
                                    <br />
                                    Everyone's Mind?
                                </h2>

                            </div>

                            <button className="start-discussion-btn">
                                Start a Discussion
                                <FaArrowRight />
                            </button>

                        </div>


                        <div className="discussion-list">

                            <article className="discussion-card">

                                <div className="discussion-avatar purple">
                                    <FaUserCircle />
                                </div>

                                <div className="discussion-content">

                                    <div className="discussion-meta">

                                        <span className="discussion-category purple">
                                            Parents
                                        </span>

                                        <span>
                                            2 hours ago
                                        </span>

                                    </div>

                                    <h3>
                                        How can I help my child improve
                                        communication?
                                    </h3>

                                    <p>
                                        Looking for ideas and activities
                                        that can help encourage
                                        communication at home.
                                    </p>

                                    <div className="discussion-bottom">

                                        <span>
                                            By Priya M.
                                        </span>

                                        <div className="discussion-actions">

                                            <span>
                                                <FaComments />
                                                24
                                            </span>

                                            <span>
                                                <FaHeart />
                                                42
                                            </span>

                                        </div>

                                    </div>

                                </div>

                                <button className="discussion-arrow">
                                    <FaArrowRight />
                                </button>

                            </article>


                            <article className="discussion-card">

                                <div className="discussion-avatar green">
                                    <FaUserCircle />
                                </div>

                                <div className="discussion-content">

                                    <div className="discussion-meta">

                                        <span className="discussion-category green">
                                            Sensory Support
                                        </span>

                                        <span>
                                            5 hours ago
                                        </span>

                                    </div>

                                    <h3>
                                        What sensory activities work well
                                        at home?
                                    </h3>

                                    <p>
                                        Sharing some activities that have
                                        helped my child stay calm and
                                        focused.
                                    </p>

                                    <div className="discussion-bottom">

                                        <span>
                                            By Rahul K.
                                        </span>

                                        <div className="discussion-actions">

                                            <span>
                                                <FaComments />
                                                18
                                            </span>

                                            <span>
                                                <FaHeart />
                                                35
                                            </span>

                                        </div>

                                    </div>

                                </div>

                                <button className="discussion-arrow">
                                    <FaArrowRight />
                                </button>

                            </article>


                            <article className="discussion-card">

                                <div className="discussion-avatar orange">
                                    <FaUserCircle />
                                </div>

                                <div className="discussion-content">

                                    <div className="discussion-meta">

                                        <span className="discussion-category orange">
                                            Therapy
                                        </span>

                                        <span>
                                            Yesterday
                                        </span>

                                    </div>

                                    <h3>
                                        Tips for preparing for your first
                                        therapy session
                                    </h3>

                                    <p>
                                        What should parents take with them
                                        and what questions should we ask?
                                    </p>

                                    <div className="discussion-bottom">

                                        <span>
                                            By Anita S.
                                        </span>

                                        <div className="discussion-actions">

                                            <span>
                                                <FaComments />
                                                31
                                            </span>

                                            <span>
                                                <FaHeart />
                                                56
                                            </span>

                                        </div>

                                    </div>

                                </div>

                                <button className="discussion-arrow">
                                    <FaArrowRight />
                                </button>

                            </article>

                        </div>

                    </div>

                </section>


                {/* =========================
                    COMMUNITY PROMISE
                ========================= */}

                <section className="guidelines-section">

                    <div className="guidelines-content">

                        <div className="guidelines-icon">
                            💚
                        </div>

                        <div>

                            <span>
                                OUR COMMUNITY PROMISE
                            </span>

                            <h2>
                                A Safe Space For Everyone
                            </h2>

                            <p>
                                We believe every family deserves to feel
                                heard, respected and supported. Our
                                community is built around kindness,
                                privacy and meaningful support.
                            </p>

                            <div className="guideline-list">

                                <div>
                                    <FaCheckCircle />
                                    Respect every family's journey
                                </div>

                                <div>
                                    <FaCheckCircle />
                                    Share helpful and supportive
                                    information
                                </div>

                                <div>
                                    <FaCheckCircle />
                                    Protect everyone's privacy
                                </div>

                            </div>

                        </div>

                    </div>

                </section>


                {/* =========================
                    CTA
                ========================= */}

                <section className="community-cta">

                    <div className="community-cta-content">

                        <span>
                            YOUR VOICE MATTERS
                        </span>

                        <h2>
                            Ready To Be Part
                            <br />
                            Of The Community?
                        </h2>

                        <p>
                            Ask a question, share your experience or
                            simply connect with people who understand
                            your journey.
                        </p>

                        <button>
                            Join CareBridge Community
                            <FaArrowRight />
                        </button>

                    </div>

                </section>

            </main>

            {/* SAME FOOTER */}
            {!embedded && <Footer />}
        </>
    );
};

export default Community;