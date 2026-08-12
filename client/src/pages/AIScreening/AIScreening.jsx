import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    FaBrain,
    FaChild,
    FaCamera,
    FaCheckCircle,
    FaArrowRight,
    FaArrowLeft,
    FaStethoscope,
    FaUserMd,
    FaShoppingBag,
    FaLightbulb,
    FaExclamationTriangle,
} from "react-icons/fa";

import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";

import api from "../../services/api";

import "./AIScreening.css";

const questions = [
    {
        key: "speech",
        title: "Speech & Communication",
        question:
            "How would you describe your child's speech and communication?",
        options: [
            "Age appropriate",
            "Sometimes difficult",
            "Often difficult",
            "Very limited",
        ],
    },

    {
        key: "walking",
        title: "Walking & Movement",
        question:
            "How would you describe your child's walking or movement?",
        options: [
            "Age appropriate",
            "Sometimes difficult",
            "Often difficult",
            "Needs support",
        ],
    },

    {
        key: "socialInteraction",
        title: "Social Interaction",
        question:
            "How does your child interact with people?",
        options: [
            "Comfortable",
            "Sometimes difficult",
            "Often avoids interaction",
            "Very limited interaction",
        ],
    },

    {
        key: "eyeContact",
        title: "Eye Contact",
        question:
            "How would you describe your child's eye contact?",
        options: [
            "Usually comfortable",
            "Sometimes limited",
            "Often limited",
            "Very limited",
        ],
    },

    {
        key: "learning",
        title: "Learning",
        question:
            "How does your child respond to learning activities?",
        options: [
            "Learns comfortably",
            "Needs some help",
            "Needs frequent help",
            "Finds many activities difficult",
        ],
    },

    {
        key: "behavior",
        title: "Behavior",
        question:
            "How would you describe your child's behavior?",
        options: [
            "Generally comfortable",
            "Sometimes challenging",
            "Frequently challenging",
            "Needs significant support",
        ],
    },

    {
        key: "fineMotor",
        title: "Fine Motor Skills",
        question:
            "How does your child handle small objects?",
        options: [
            "Comfortable",
            "Sometimes difficult",
            "Often difficult",
            "Needs support",
        ],
    },

    {
        key: "grossMotor",
        title: "Gross Motor Skills",
        question:
            "How does your child perform larger body movements?",
        options: [
            "Comfortable",
            "Sometimes difficult",
            "Often difficult",
            "Needs support",
        ],
    },

    {
        key: "sensory",
        title: "Sensory",
        question:
            "Does your child seem unusually sensitive to sounds, touch, movement or textures?",
        options: [
            "No major concern",
            "Sometimes",
            "Frequently",
            "Significant concern",
        ],
    },
];

const initialAnswers = {
    speech: "",
    walking: "",
    socialInteraction: "",
    eyeContact: "",
    learning: "",
    behavior: "",
    fineMotor: "",
    grossMotor: "",
    sensory: "",
};

const AIScreening = () => {
    const navigate = useNavigate();

    const [children, setChildren] = useState([]);
    const [selectedChild, setSelectedChild] =
        useState("");

    const [answers, setAnswers] =
        useState(initialAnswers);

    const [currentQuestion, setCurrentQuestion] =
        useState(0);

    const [imageData, setImageData] =
        useState(null);

    const [imageName, setImageName] =
        useState("");

    const [screening, setScreening] =
        useState(null);

    const [recommendations, setRecommendations] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    const [submitting, setSubmitting] =
        useState(false);

    const [error, setError] =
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

            const response =
                await api.get("/children");

            if (response.data.success) {
                setChildren(
                    response.data.children || []
                );
            }
        } catch (error) {
            console.error(error);

            setError(
                "Unable to load your children."
            );
        } finally {
            setLoading(false);
        }
    };

    // ==================================================
    // IMAGE
    // ==================================================

    const handleImageChange = (event) => {
        const file =
            event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError(
                "Please select a valid image."
            );

            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError(
                "Image must be smaller than 5 MB."
            );

            return;
        }

        const reader =
            new FileReader();

        reader.onload = () => {
            setImageData(reader.result);
            setImageName(file.name);
        };

        reader.readAsDataURL(file);
    };

    // ==================================================
    // ANSWER
    // ==================================================

    const selectAnswer = (value) => {
        const key =
            questions[currentQuestion].key;

        setAnswers((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    // ==================================================
    // SUBMIT SCREENING
    // ==================================================

    const submitScreening = async () => {
        if (!selectedChild) {
            setError(
                "Please select a child first."
            );

            return;
        }

        const unanswered =
            questions.filter(
                (question) =>
                    !answers[question.key]
            );

        if (unanswered.length > 0) {
            setError(
                "Please answer all screening questions."
            );

            return;
        }

        try {
            setSubmitting(true);
            setError("");

            const response =
                await api.post(
                    "/screenings",
                    {
                        childId: selectedChild,

                        questionnaire:
                            answers,

                        imageData,

                        imageName,
                    }
                );

            if (!response.data.success) {
                throw new Error(
                    response.data.message
                );
            }

            const newScreening =
                response.data.screening;

            setScreening(newScreening);

            // ------------------------------------------
            // GET RECOMMENDATIONS
            // ------------------------------------------

            try {
                const recommendationResponse =
                    await api.get(
                        `/screenings/${newScreening._id}/recommendations`
                    );

                if (
                    recommendationResponse.data
                        .success
                ) {
                    setRecommendations(
                        recommendationResponse
                            .data
                            .recommendations
                    );
                }
            } catch (recommendationError) {
                console.error(
                    "Recommendation error:",
                    recommendationError
                );
            }
        } catch (error) {
            console.error(
                "Screening error:",
                error
            );

            setError(
                error?.response?.data?.message ||
                "AI screening failed. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // ==================================================
    // RESULT PAGE
    // ==================================================

    if (screening) {
        const result =
            screening.aiResult;

        return (
            <>
                <Navbar />

                <main className="ai-result-page">

                    <section className="ai-result-header">

                        <div className="result-success-icon">
                            <FaCheckCircle />
                        </div>

                        <span>
                            CAREBRIDGE AI SCREENING
                        </span>

                        <h1>
                            Your Child's
                            Educational Screening
                        </h1>

                        <p>
                            The AI has analyzed the
                            questionnaire and provided
                            educational guidance.
                        </p>

                    </section>

                    {/* DISCLAIMER */}

                    <div className="screening-disclaimer">
                        <FaExclamationTriangle />

                        <div>
                            <strong>
                                Important
                            </strong>

                            <p>
                                {result.disclaimer}
                            </p>
                        </div>
                    </div>

                    {/* SUMMARY */}

                    <section className="result-card">

                        <div className="result-card-header">
                            <FaBrain />

                            <h2>
                                AI Summary
                            </h2>
                        </div>

                        <p className="result-summary">
                            {result.summary}
                        </p>

                        <div
                            className={`overall-level ${result.overallLevel}`}
                        >
                            {result.overallLevel ===
                            "LOW_CONCERN"
                                ? "General Developmental Support"
                                : result.overallLevel ===
                                  "AREAS_TO_MONITOR"
                                ? "Areas Worth Monitoring"
                                : "Further Professional Support May Help"}
                        </div>

                    </section>

                    {/* CONCERNS */}

                    {result.concerns?.length >
                        0 && (
                        <section className="result-card">

                            <div className="result-card-header">
                                <FaExclamationTriangle />

                                <h2>
                                    Areas to Monitor
                                </h2>
                            </div>

                            <div className="concern-grid">

                                {result.concerns.map(
                                    (
                                        concern,
                                        index
                                    ) => (
                                        <div
                                            className="concern-card"
                                            key={index}
                                        >
                                            <h3>
                                                {
                                                    concern.area
                                                }
                                            </h3>

                                            <span>
                                                {
                                                    concern.level
                                                }
                                            </span>

                                            <p>
                                                {
                                                    concern.explanation
                                                }
                                            </p>
                                        </div>
                                    )
                                )}

                            </div>

                        </section>
                    )}

                    {/* STRENGTHS */}

                    {result.strengths?.length >
                        0 && (
                        <section className="result-card">

                            <div className="result-card-header">
                                <FaCheckCircle />

                                <h2>
                                    Strengths
                                </h2>
                            </div>

                            <ul className="result-list">

                                {result.strengths.map(
                                    (
                                        strength,
                                        index
                                    ) => (
                                        <li key={index}>
                                            <FaCheckCircle />
                                            {strength}
                                        </li>
                                    )
                                )}

                            </ul>

                        </section>
                    )}

                    {/* HOME ACTIVITIES */}

                    {result.homeActivities?.length >
                        0 && (
                        <section className="result-card">

                            <div className="result-card-header">
                                <FaLightbulb />

                                <h2>
                                    Recommended Home Activities
                                </h2>
                            </div>

                            <div className="activity-grid">

                                {result.homeActivities.map(
                                    (
                                        activity,
                                        index
                                    ) => (
                                        <div
                                            className="activity-card"
                                            key={index}
                                        >
                                            <span>
                                                {
                                                    activity.area
                                                }
                                            </span>

                                            <h3>
                                                {
                                                    activity.title
                                                }
                                            </h3>

                                            <p>
                                                {
                                                    activity.description
                                                }
                                            </p>
                                        </div>
                                    )
                                )}

                            </div>

                        </section>
                    )}

                    {/* PROFESSIONAL TYPES */}

                    {result.professionalTypes?.length >
                        0 && (
                        <section className="result-card">

                            <div className="result-card-header">
                                <FaUserMd />

                                <h2>
                                    Professionals That May Help
                                </h2>
                            </div>

                            <div className="tag-container">

                                {result.professionalTypes.map(
                                    (
                                        type,
                                        index
                                    ) => (
                                        <span
                                            className="recommendation-tag"
                                            key={index}
                                        >
                                            {type}
                                        </span>
                                    )
                                )}

                            </div>

                        </section>
                    )}

                    {/* REAL THERAPISTS */}

                    {recommendations?.therapists
                        ?.length > 0 && (
                        <section className="result-card">

                            <div className="result-card-header">
                                <FaUserMd />

                                <h2>
                                    Recommended Therapists
                                </h2>
                            </div>

                            <div className="recommendation-grid">

                                {recommendations.therapists.map(
                                    (
                                        therapist
                                    ) => (
                                        <div
                                            className="recommendation-card"
                                            key={
                                                therapist._id
                                            }
                                        >
                                            <div className="recommendation-avatar">
                                                <FaUserMd />
                                            </div>

                                            <h3>
                                                {
                                                    therapist.name
                                                }
                                            </h3>

                                            <p>
                                                {
                                                    therapist.specialization
                                                }
                                            </p>

                                            <Link
                                                to={`/therapists/${therapist._id}`}
                                            >
                                                View Therapist
                                                <FaArrowRight />
                                            </Link>
                                        </div>
                                    )
                                )}

                            </div>

                        </section>
                    )}

                    {/* REAL DOCTORS */}

                    {recommendations?.doctors
                        ?.length > 0 && (
                        <section className="result-card">

                            <div className="result-card-header">
                                <FaStethoscope />

                                <h2>
                                    Recommended Doctors
                                </h2>
                            </div>

                            <div className="recommendation-grid">

                                {recommendations.doctors.map(
                                    (
                                        doctor
                                    ) => (
                                        <div
                                            className="recommendation-card"
                                            key={
                                                doctor._id
                                            }
                                        >
                                            <div className="recommendation-avatar doctor">
                                                <FaStethoscope />
                                            </div>

                                            <h3>
                                                {
                                                    doctor.name
                                                }
                                            </h3>

                                            <p>
                                                {
                                                    doctor.specialization ||
                                                    doctor.specialty
                                                }
                                            </p>

                                            <Link
                                                to={`/doctors/${doctor._id}`}
                                            >
                                                View Doctor
                                                <FaArrowRight />
                                            </Link>
                                        </div>
                                    )
                                )}

                            </div>

                        </section>
                    )}

                    {/* PRODUCTS */}

                    {recommendations?.products
                        ?.length > 0 && (
                        <section className="result-card">

                            <div className="result-card-header">
                                <FaShoppingBag />

                                <h2>
                                    Recommended Therapy Products
                                </h2>
                            </div>

                            <div className="product-grid">

                                {recommendations.products.map(
                                    (
                                        product
                                    ) => (
                                        <div
                                            className="ai-product-card"
                                            key={
                                                product._id
                                            }
                                        >
                                            <div className="product-image">
                                                {product.image ? (
                                                    <img
                                                        src={
                                                            product.image
                                                        }
                                                        alt={
                                                            product.name
                                                        }
                                                    />
                                                ) : (
                                                    <FaShoppingBag />
                                                )}
                                            </div>

                                            <h3>
                                                {
                                                    product.name
                                                }
                                            </h3>

                                            <p>
                                                {
                                                    product.category
                                                }
                                            </p>

                                            <Link
                                                to={`/products/${product._id}`}
                                            >
                                                View Product
                                                <FaArrowRight />
                                            </Link>
                                        </div>
                                    )
                                )}

                            </div>

                        </section>
                    )}

                    {/* PARENT GUIDANCE */}

                    {result.parentGuidance?.length >
                        0 && (
                        <section className="result-card">

                            <div className="result-card-header">
                                <FaChild />

                                <h2>
                                    Guidance for Parents
                                </h2>
                            </div>

                            <ul className="result-list">

                                {result.parentGuidance.map(
                                    (
                                        guidance,
                                        index
                                    ) => (
                                        <li key={index}>
                                            <FaCheckCircle />
                                            {guidance}
                                        </li>
                                    )
                                )}

                            </ul>

                        </section>
                    )}

                    {/* ACTIONS */}

                    <div className="result-actions">

                        <button
                            onClick={() =>
                                navigate(
                                    "/ai-screening"
                                )
                            }
                            className="secondary-result-btn"
                        >
                            Start New Screening
                        </button>

                        <Link
                            to="/parent-dashboard"
                            className="primary-result-btn"
                        >
                            Back to Dashboard
                            <FaArrowRight />
                        </Link>

                    </div>

                </main>

                <Footer />
            </>
        );
    }

    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {
        return (
            <div className="ai-loading">
                Loading your children...
            </div>
        );
    }

    // ==================================================
    // SCREENING FORM
    // ==================================================

    const question =
        questions[currentQuestion];

    return (
        <>
            <Navbar />

            <main className="ai-screening-page">

                <section className="ai-hero">

                    <div>
                        <span className="hero-badge">
                            🤖 CAREBRIDGE AI
                        </span>

                        <h1>
                            Understand.
                            <br />
                            Learn.
                            <br />
                            Support.
                        </h1>

                        <p>
                            An AI-assisted educational
                            screening designed to help
                            parents understand areas of
                            child development that may
                            deserve attention.
                        </p>
                    </div>

                    <div className="ai-hero-icon">
                        <FaBrain />
                    </div>

                </section>

                {error && (
                    <div className="ai-error">
                        <FaExclamationTriangle />
                        {error}
                    </div>
                )}

                {/* CHILD */}

                <section className="screening-card">

                    <div className="screening-card-title">
                        <FaChild />

                        <div>
                            <h2>
                                Select Your Child
                            </h2>

                            <p>
                                Who would you like
                                to screen?
                            </p>
                        </div>
                    </div>

                    <select
                        value={selectedChild}
                        onChange={(event) =>
                            setSelectedChild(
                                event.target.value
                            )
                        }
                    >
                        <option value="">
                            Select child
                        </option>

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

                {/* IMAGE */}

                <section className="screening-card">

                    <div className="screening-card-title">
                        <FaCamera />

                        <div>
                            <h2>
                                Optional Photo
                            </h2>

                            <p>
                                Upload a clear photo
                                if you want the AI
                                to consider visible,
                                observable features.
                            </p>
                        </div>
                    </div>

                    <label className="upload-box">

                        <FaCamera />

                        <span>
                            {imageName ||
                                "Choose Child Photo"}
                        </span>

                        <input
                            type="file"
                            accept="image/png,image/jpeg,image/webp"
                            onChange={
                                handleImageChange
                            }
                        />

                    </label>

                    <small>
                        Photo analysis is limited to
                        observable visual information.
                        It does not diagnose medical
                        conditions.
                    </small>

                </section>

                {/* QUESTION */}

                <section className="question-card">

                    <div className="question-progress">

                        <span>
                            Question{" "}
                            {currentQuestion + 1}{" "}
                            of {questions.length}
                        </span>

                        <div>
                            <span
                                style={{
                                    width: `${
                                        ((currentQuestion +
                                            1) /
                                            questions.length) *
                                        100
                                    }%`,
                                }}
                            />
                        </div>

                    </div>

                    <span className="question-category">
                        {question.title}
                    </span>

                    <h2>
                        {question.question}
                    </h2>

                    <div className="answer-grid">

                        {question.options.map(
                            (option) => (
                                <button
                                    key={option}
                                    className={
                                        answers[
                                            question.key
                                        ] === option
                                            ? "selected"
                                            : ""
                                    }
                                    onClick={() =>
                                        selectAnswer(
                                            option
                                        )
                                    }
                                >
                                    {answers[
                                        question.key
                                    ] === option && (
                                        <FaCheckCircle />
                                    )}

                                    {option}
                                </button>
                            )
                        )}

                    </div>

                    <div className="question-actions">

                        {currentQuestion > 0 && (
                            <button
                                onClick={() =>
                                    setCurrentQuestion(
                                        (previous) =>
                                            previous - 1
                                    )
                                }
                                className="previous-btn"
                            >
                                <FaArrowLeft />
                                Previous
                            </button>
                        )}

                        {currentQuestion <
                        questions.length - 1 ? (
                            <button
                                onClick={() =>
                                    setCurrentQuestion(
                                        (previous) =>
                                            previous + 1
                                    )
                                }
                                disabled={
                                    !answers[
                                        question.key
                                    ]
                                }
                                className="next-btn"
                            >
                                Next
                                <FaArrowRight />
                            </button>
                        ) : (
                            <button
                                onClick={
                                    submitScreening
                                }
                                disabled={
                                    submitting ||
                                    !answers[
                                        question.key
                                    ]
                                }
                                className="submit-ai-btn"
                            >
                                {submitting
                                    ? "AI is analyzing..."
                                    : "Analyze with CareBridge AI"}

                                {!submitting && (
                                    <FaBrain />
                                )}
                            </button>
                        )}

                    </div>

                </section>

                <div className="screening-note">
                    <FaExclamationTriangle />

                    <p>
                        CareBridge AI screening is
                        educational guidance only.
                        It cannot diagnose medical
                        conditions. Please consult
                        a qualified healthcare
                        professional for concerns
                        about your child's development.
                    </p>
                </div>

            </main>

            <Footer />
        </>
    );
};

export default AIScreening;