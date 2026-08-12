
import React from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    FaHeart,
    FaChild,
    FaUserMd,
    FaBrain,
    FaComments,
    FaChartLine,
    FaShieldAlt,
    FaUsers,
    FaArrowRight,
    FaCheckCircle,
    FaStar,
} from "react-icons/fa";

import "./About.css";

import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";

/* =====================================================
   IMAGES
===================================================== */

const aboutHero =
    "https://media.hireforcare.com/images/noida-centre/adhd/adhd-therapy-near-me.png";

const aboutStory =
    "https://sangitarehab.in/img/therapy-sensory.jpg";

const aboutMission =
    "https://ecomwel.in/img/image-2/physiotherapy/1.jpeg";

const aboutTeam =
    "https://idmfksa.org/img/Indian_doctors.png";

const About = () => {
    const navigate = useNavigate();

    /* =====================================================
       LOGIN CHECK FOR BACKEND-CONNECTED FEATURES

       Public pages remain accessible.
       Protected feature clicks redirect logged-out users
       to Login and save their intended destination.
    ===================================================== */

    const handleProtectedNavigation = (event, destination) => {
        event.preventDefault();

        const token =
            localStorage.getItem("ccb_token") ||
            localStorage.getItem("token");

        if (!token) {
            navigate("/login", {
                state: {
                    from: destination,
                    message: "Please login to continue.",
                },
            });

            return;
        }

        navigate(destination);
    };

    return (
        <div className="about-page">

            {/* =====================================================
                NAVBAR
            ===================================================== */}

            <Navbar />


            {/* =====================================================
                HERO SECTION
            ===================================================== */}

            <section
                className="about-hero"
                style={{
                    backgroundImage: `url(${aboutHero})`,
                }}
            >

                <div className="about-hero-overlay"></div>

                <div className="about-hero-content">

                    <div className="about-badge">
                        <FaHeart />

                        <span>
                            ABOUT CAREBRIDGE
                        </span>
                    </div>

                    <h1>
                        Building a Better

                        <span>
                            {" "}Future for Every Child
                        </span>
                    </h1>

                    <p>
                        CareBridge connects children, parents, therapists,
                        and learning resources in one supportive platform
                        designed to make child development easier and more
                        accessible.
                    </p>

                    <div className="about-hero-buttons">

                        {/* PUBLIC: REGISTRATION */}

                        <Link
                            to="/register"
                            className="about-primary-btn"
                        >
                            Get Started
                            <FaArrowRight />
                        </Link>

                        {/* PUBLIC: PAGE SECTION */}

                        <a
                            href="#our-story"
                            className="about-secondary-btn"
                        >
                            Discover Our Story
                        </a>

                    </div>

                </div>

                {/* HERO FLOATING CARD */}

                <div className="about-hero-card">

                    <div className="hero-card-icon">
                        <FaChild />
                    </div>

                    <div>
                        <strong>
                            Every Child Matters
                        </strong>

                        <span>
                            Supporting growth, learning & confidence
                        </span>
                    </div>

                </div>

            </section>


            {/* =====================================================
                INTRODUCTION
            ===================================================== */}

            <section className="about-intro">

                <div className="about-section-label">
                    WHO WE ARE
                </div>

                <h2>
                    A Bridge Between

                    <span>
                        {" "}Care & Possibility
                    </span>
                </h2>

                <p>
                    Every child develops in their own unique way.
                    At CareBridge, we believe parents should have
                    access to the right information, professional
                    support, and educational resources to help their
                    children grow with confidence.
                </p>

            </section>


            {/* =====================================================
                OUR STORY
            ===================================================== */}

            <section
                className="about-story"
                id="our-story"
            >

                {/* IMAGE */}

                <div className="about-image-wrapper">

                    <img
                        src={aboutStory}
                        alt="Child development and therapy"
                    />

                    <div className="about-image-card">

                        <div className="about-image-card-icon">
                            <FaHeart />
                        </div>

                        <div>
                            <strong>
                                Care With Purpose
                            </strong>

                            <span>
                                Supporting families every step
                            </span>
                        </div>

                    </div>

                </div>


                {/* CONTENT */}

                <div className="about-story-content">

                    <div className="about-section-label">
                        OUR STORY
                    </div>

                    <h2>
                        Created to Make

                        <span>
                            {" "}Support Simpler
                        </span>
                    </h2>

                    <p>
                        Finding the right support for a child's
                        development can sometimes feel confusing
                        and overwhelming. Parents may have to search
                        across different platforms for therapists,
                        educational resources, developmental guidance,
                        and suitable products.
                    </p>

                    <p>
                        CareBridge was created to bring these important
                        resources together in one simple, friendly,
                        and accessible platform.
                    </p>

                    <div className="about-check-list">

                        <div>
                            <FaCheckCircle />
                            <span>Parent-friendly resources</span>
                        </div>

                        <div>
                            <FaCheckCircle />
                            <span>Professional therapist discovery</span>
                        </div>

                        <div>
                            <FaCheckCircle />
                            <span>Child development support</span>
                        </div>

                        <div>
                            <FaCheckCircle />
                            <span>Learning and therapy products</span>
                        </div>

                    </div>

                </div>

            </section>


            {/* =====================================================
                STATISTICS
            ===================================================== */}

            <section className="about-stats">

                <div className="about-stat">

                    <div className="stat-icon">
                        <FaChild />
                    </div>

                    <strong>1000+</strong>

                    <span>
                        Children Supported
                    </span>

                </div>

                <div className="about-stat">

                    <div className="stat-icon">
                        <FaUserMd />
                    </div>

                    <strong>100+</strong>

                    <span>
                        Professional Therapists
                    </span>

                </div>

                <div className="about-stat">

                    <div className="stat-icon">
                        <FaUsers />
                    </div>

                    <strong>5000+</strong>

                    <span>
                        Caring Parents
                    </span>

                </div>

                <div className="about-stat">

                    <div className="stat-icon">
                        <FaStar />
                    </div>

                    <strong>4.9/5</strong>

                    <span>
                        Parent Satisfaction
                    </span>

                </div>

            </section>


            {/* =====================================================
                MISSION & VISION
            ===================================================== */}

            <section className="mission-section">

                <div className="mission-image">

                    <img
                        src={aboutMission}
                        alt="Child receiving professional support"
                    />

                </div>

                <div className="mission-content">

                    <div className="about-section-label">
                        OUR MISSION
                    </div>

                    <h2>
                        Empowering Families

                        <span>
                            {" "}Through Better Support
                        </span>
                    </h2>

                    <p>
                        Our mission is to make child development support
                        more understandable, accessible, and connected
                        for every family.
                    </p>

                    {/* MISSION */}

                    <div className="mission-box">

                        <div className="mission-icon">
                            <FaHeart />
                        </div>

                        <div>
                            <h3>Our Mission</h3>

                            <p>
                                To connect families with trusted
                                professionals, useful resources,
                                and personalized support that helps
                                every child reach their potential.
                            </p>
                        </div>

                    </div>

                    {/* VISION */}

                    <div className="mission-box">

                        <div className="mission-icon">
                            <FaBrain />
                        </div>

                        <div>
                            <h3>Our Vision</h3>

                            <p>
                                A world where every child receives
                                the understanding, care, and
                                opportunities they need to grow
                                confidently.
                            </p>
                        </div>

                    </div>

                </div>

            </section>


            {/* =====================================================
                SERVICES

                Protected:
                - AI Screening
                - Find Therapists
                - Expert Guidance
                - Progress Tracking

                Public:
                - Learning Resources
                - Trusted Platform information
            ===================================================== */}

            <section className="services-section">

                <div className="services-heading">

                    <div className="about-section-label">
                        WHAT WE PROVIDE
                    </div>

                    <h2>
                        Everything You Need

                        <span>
                            {" "}in One Place
                        </span>
                    </h2>

                    <p>
                        CareBridge brings essential child-development
                        resources together so parents can spend less
                        time searching and more time supporting their
                        children.
                    </p>

                </div>


                <div className="services-grid">

                    {/* AI SCREENING - LOGIN REQUIRED */}

                    <Link
                        to="/parent-dashboard/ai-screening"
                        className="service-card"
                        onClick={(event) =>
                            handleProtectedNavigation(
                                event,
                                "/parent-dashboard/ai-screening"
                            )
                        }
                    >

                        <div className="service-icon">
                            <FaBrain />
                        </div>

                        <h3>
                            AI Screening
                        </h3>

                        <p>
                            Helpful AI-powered screening that can guide
                            parents toward areas where professional
                            support may be useful.
                        </p>

                    </Link>


                    {/* FIND THERAPISTS - LOGIN REQUIRED */}

                    <Link
                        to="/parent-dashboard/therapists"
                        className="service-card"
                        onClick={(event) =>
                            handleProtectedNavigation(
                                event,
                                "/parent-dashboard/therapists"
                            )
                        }
                    >

                        <div className="service-icon">
                            <FaUserMd />
                        </div>

                        <h3>
                            Find Therapists
                        </h3>

                        <p>
                            Discover suitable therapists and
                            professionals based on your child's
                            needs and requirements.
                        </p>

                    </Link>


                    {/* EXPERT GUIDANCE - LOGIN REQUIRED */}

                    <Link
                        to="/parent-dashboard/ai-professionals"
                        className="service-card"
                        onClick={(event) =>
                            handleProtectedNavigation(
                                event,
                                "/parent-dashboard/ai-professionals"
                            )
                        }
                    >

                        <div className="service-icon">
                            <FaComments />
                        </div>

                        <h3>
                            Expert Guidance
                        </h3>

                        <p>
                            Access educational information and guidance
                            to better understand child development.
                        </p>

                    </Link>


                    {/* PROGRESS TRACKING - LOGIN REQUIRED */}

                    <Link
                        to="/progress"
                        className="service-card"
                        onClick={(event) =>
                            handleProtectedNavigation(
                                event,
                                "/progress"
                            )
                        }
                    >

                        <div className="service-icon">
                            <FaChartLine />
                        </div>

                        <h3>
                            Progress Tracking
                        </h3>

                        <p>
                            Keep track of developmental progress and
                            important milestones in one place.
                        </p>

                    </Link>


                    {/* LEARNING RESOURCES - PUBLIC */}

                    <Link
                        to="/learning"
                        className="service-card"
                    >

                        <div className="service-icon">
                            <FaChild />
                        </div>

                        <h3>
                            Learning Resources
                        </h3>

                        <p>
                            Find useful learning activities and
                            resources designed to support children's
                            development.
                        </p>

                    </Link>


                    {/* TRUSTED PLATFORM - INFORMATION ONLY */}

                    <div className="service-card">

                        <div className="service-icon">
                            <FaShieldAlt />
                        </div>

                        <h3>
                            Trusted Platform
                        </h3>

                        <p>
                            A child-friendly environment designed
                            with privacy, safety, and accessibility
                            in mind.
                        </p>

                    </div>

                </div>

            </section>


            {/* =====================================================
                TEAM / APPROACH
            ===================================================== */}

            <section className="about-team-section">

                <div className="team-image">

                    <img
                        src={aboutTeam}
                        alt="CareBridge support team"
                    />

                </div>

                <div className="team-content">

                    <div className="about-section-label">
                        OUR APPROACH
                    </div>

                    <h2>
                        Supporting Children

                        <span>
                            {" "}Together
                        </span>
                    </h2>

                    <p>
                        Child development is not a journey that
                        families should have to navigate alone.
                        CareBridge brings parents and professionals
                        closer together.
                    </p>

                    <div className="team-features">

                        <div>

                            <span className="team-feature-icon">
                                <FaHeart />
                            </span>

                            <div>
                                <h3>
                                    Child-Centered
                                </h3>

                                <p>
                                    Every feature is designed with
                                    the child's wellbeing in mind.
                                </p>
                            </div>

                        </div>

                        <div>

                            <span className="team-feature-icon">
                                <FaUsers />
                            </span>

                            <div>
                                <h3>
                                    Family-Focused
                                </h3>

                                <p>
                                    Helping parents feel informed,
                                    supported, and confident.
                                </p>
                            </div>

                        </div>

                        <div>

                            <span className="team-feature-icon">
                                <FaUserMd />
                            </span>

                            <div>
                                <h3>
                                    Professional Support
                                </h3>

                                <p>
                                    Connecting families with
                                    appropriate professional
                                    resources.
                                </p>
                            </div>

                        </div>

                    </div>

                </div>

            </section>


            {/* =====================================================
                CTA

                Registration remains public.
            ===================================================== */}

            <section className="about-cta">

                <div className="about-cta-icon">
                    <FaHeart />
                </div>

                <h2>
                    Every Child Deserves

                    <span>
                        {" "}a Chance to Shine
                    </span>
                </h2>

                <p>
                    Start your CareBridge journey today and discover
                    resources designed to support your child's growth,
                    learning, and wellbeing.
                </p>

                <Link
                    to="/register"
                    className="about-cta-button"
                >
                    Join CareBridge
                    <FaArrowRight />
                </Link>

            </section>


            {/* =====================================================
                FOOTER
            ===================================================== */}

            <Footer />

        </div>
    );
};

export default About;

