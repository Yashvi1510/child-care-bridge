import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import {
    FaChild,
    FaCalendarAlt,
    FaChartLine,
    FaShoppingBag,
    FaUserMd,
    FaStethoscope,
    FaBrain,
    FaBookOpen,
    FaArrowRight,
    FaPlus,
    FaBell,
    FaSignOutAlt,
    FaHeart,
    FaSearch,
    FaUserCircle,
    FaCheckCircle,
    FaRobot,
    FaImage,
    FaClipboardCheck,
    FaLightbulb,
    FaSpinner,
    FaBars,
    FaTimes,
    FaComments,
    FaShieldAlt,
    FaGlobe,
    FaExternalLinkAlt,
} from "react-icons/fa";

import api from "../../services/api";
import logo from "../../assets/images/child-care-bridge-logo.png";

import "./ParentDashboard.css";
import ParentShop from "./ParentShop";
import ParentCart from "./ParentCart";
import ParentCheckout from "./ParentCheckout";
import ParentOrders from "./ParentOrders";
import ParentOrderDetails from "./ParentOrderDetails";
import ParentProfile from "./ParentProfile";
import ParentTherapists from "./ParentTherapists";
import ParentDoctors from "./ParentDoctors";
import AIProfessionalRecommendations from "./AIProfessionalRecommendations";
import ParentAppointments from "./ParentAppointments";
import ProfessionalDetails from "./ProfessionalDetails";
import BookAppointment from "./BookAppointment";
import ChildProfile from "../ChildProfile/ChildProfile";
import CreateChild from "../ChildProfile/CreateChild";
import ParentProgress from "../ParentProgress/ParentProgress";
import ParentChatbot from "./ParentChatbot";
import Learning from "../Learning/Learning";
import Community from "../Community/Community";
import { getImageUrl } from "../../utils/imageUrl";

const ParentDashboard = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // ==================================================
    // STATE
    // ==================================================

    const [user, setUser] = useState(null);
    const [children, setChildren] = useState([]);
    const [dashboardStats, setDashboardStats] = useState({
        childrenCount: 0,
        upcomingAppointments: 0,
        completedAppointments: 0,
        ordersCount: 0,
        screeningsCount: 0,
        unreadNotifications: 0,
    });
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [floatingChatOpen, setFloatingChatOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [screeningError, setScreeningError] = useState("");

    const isChatbotPage =
        location.pathname === "/parent-dashboard/chatbot";
    const isAIScreeningPage =
        location.pathname === "/parent-dashboard/ai-screening";
    const isShopPage =
        location.pathname === "/parent-dashboard/shop";
    const isTherapistsPage =
        location.pathname ===
        "/parent-dashboard/therapists";

    const isDoctorsPage =
        location.pathname ===
        "/parent-dashboard/doctors";

    const isAIProfessionalsPage =
        location.pathname ===
        "/parent-dashboard/ai-professionals";

    const isAppointmentsPage =
        location.pathname ===
        "/parent-dashboard/appointments";
    const isCartPage =
        location.pathname === "/parent-dashboard/cart";

    const isCheckoutPage =
        location.pathname === "/parent-dashboard/checkout";

    const isOrdersPage =
        location.pathname === "/parent-dashboard/orders";

    const isOrderDetailsPage =
        location.pathname.startsWith(
            "/parent-dashboard/orders/"
        );

    const isProfilePage =
        location.pathname === "/parent-dashboard/profile";

    const isProfessionalDetailsPage =
        location.pathname.startsWith(
            "/parent-dashboard/professional/"
        );

    const isBookAppointmentPage =
        location.pathname.startsWith(
            "/parent-dashboard/book-appointment/"
        );

    const isCreateChildPage =
        location.pathname === "/children/new";

    const isChildProfilePage =
        location.pathname.startsWith("/children/") &&
        location.pathname !== "/children/new";

    const isProgressPage =
        location.pathname === "/progress" ||
        location.pathname === "/parent-dashboard/progress";

    const isLearningPage =
        location.pathname === "/parent-dashboard/learning" ||
        location.pathname === "/learning";

    const isCommunityPage =
        location.pathname === "/parent-dashboard/community" ||
        location.pathname === "/community";

    // Listen for live profile updates
    useEffect(() => {
        const handleProfileUpdate = () => {
            const savedUser =
                localStorage.getItem("ccb_user") ||
                localStorage.getItem("user");
            if (savedUser) {
                try {
                    setUser(JSON.parse(savedUser));
                } catch {}
            }
        };
        window.addEventListener("userProfileUpdated", handleProfileUpdate);
        return () =>
            window.removeEventListener("userProfileUpdated", handleProfileUpdate);
    }, []);

    // Close mobile sidebar on route transition
    useEffect(() => {
        setSidebarOpen(false);
    }, [location.pathname]);

    // ==================================================
    // LOAD DASHBOARD
    // ==================================================

    useEffect(() => {
        loadDashboard();
    }, []);

    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const savedUser =
                localStorage.getItem("ccb_user") ||
                localStorage.getItem("user");

            if (savedUser) {
                try {
                    setUser(JSON.parse(savedUser));
                } catch (parseError) {
                    console.error(
                        "User parsing error:",
                        parseError
                    );
                }
            }

            const [childrenRes, statsRes, profileRes] = await Promise.allSettled([
                api.get("/children"),
                api.get("/dashboard"),
                api.get("/profile"),
            ]);

            if (profileRes.status === "fulfilled" && profileRes.value.data.success) {
                const refreshedUser = profileRes.value.data.user;
                setUser(refreshedUser);
                localStorage.setItem("ccb_user", JSON.stringify(refreshedUser));
                localStorage.setItem("user", JSON.stringify(refreshedUser));
            }

            if (childrenRes.status === "fulfilled" && childrenRes.value.data.success) {
                setChildren(childrenRes.value.data.children || []);
            }

            if (statsRes.status === "fulfilled" && statsRes.value.data.success) {
                setDashboardStats((prev) => ({
                    ...prev,
                    ...statsRes.value.data.stats,
                }));
            }
        } catch (error) {
            console.error(
                "Dashboard error:",
                error
            );

            if (error.response?.status === 401) {
                localStorage.removeItem("ccb_token");
                localStorage.removeItem("ccb_user");
                localStorage.removeItem("token");
                localStorage.removeItem("user");

                navigate("/login");
                return;
            }

            setError(
                error.response?.data?.message ||
                "Unable to load dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    // ==================================================
    // LOGOUT
    // ==================================================

    const handleLogout = () => {
        localStorage.removeItem("ccb_token");
        localStorage.removeItem("ccb_user");
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login");
    };

    // ==================================================
    // FIRST NAME
    // ==================================================

    const getFirstName = () => {
        if (!user?.name) {
            return "Parent";
        }

        return user.name
            .trim()
            .split(" ")[0];
    };

    // ==================================================
    // AGE
    // ==================================================

    const calculateAge = (dob) => {
        if (!dob) {
            return "Age not available";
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
                today.getDate() <
                birthDate.getDate()
            )
        ) {
            age--;
        }

        if (age < 1) {
            const months = Math.max(
                0,
                (
                    today.getFullYear() -
                    birthDate.getFullYear()
                ) *
                12 +
                (
                    today.getMonth() -
                    birthDate.getMonth()
                )
            );

            return `${months} ${months === 1
                ? "month"
                : "months"
                } old`;
        }

        return `${age} ${age === 1
            ? "year"
            : "years"
            } old`;
    };

    // ==================================================
    // GREETING
    // ==================================================

    const getGreeting = () => {
        const hour = new Date().getHours();

        if (hour < 12) {
            return "Good Morning";
        }

        if (hour < 17) {
            return "Good Afternoon";
        }

        return "Good Evening";
    };

    // ==================================================
    // OPEN AI SCREENING
    // ==================================================

    const openAIScreening = () => {
        setScreeningError("");

        navigate(
            "/parent-dashboard/ai-screening"
        );
    };

    // ==================================================
    // AI SCREENING SECTION
    // ==================================================

    const AIScreeningSection = () => {
        const [selectedChild, setSelectedChild] =
            useState("");

        const [
            questionnaire,
            setQuestionnaire,
        ] = useState({
            speech: "",
            walking: "",
            socialInteraction: "",
            eyeContact: "",
            learning: "",
            behavior: "",
            fineMotor: "",
            grossMotor: "",
            sensory: "",
        });

        const [imageFile, setImageFile] =
            useState(null);

        const [imagePreview, setImagePreview] =
            useState("");

        const [submitting, setSubmitting] =
            useState(false);

        const [result, setResult] =
            useState(null);

        const [localError, setLocalError] =
            useState("");

        // ==================================================
        // QUESTIONS
        // ==================================================

        const questions = [
            {
                key: "speech",
                title: "Speech & Language",
                question:
                    "How would you describe your child's speech and communication?",
            },
            {
                key: "walking",
                title: "Walking",
                question:
                    "Does your child walk and move around comfortably for their age?",
            },
            {
                key: "socialInteraction",
                title: "Social Interaction",
                question:
                    "How does your child interact with parents, family members and other children?",
            },
            {
                key: "eyeContact",
                title: "Eye Contact",
                question:
                    "Does your child usually make eye contact during interaction?",
            },
            {
                key: "learning",
                title: "Learning",
                question:
                    "How does your child respond to learning, instructions or new activities?",
            },
            {
                key: "behavior",
                title: "Behavior",
                question:
                    "How would you describe your child's behavior and emotional responses?",
            },
            {
                key: "fineMotor",
                title: "Fine Motor Skills",
                question:
                    "Can your child use their hands and fingers for age-appropriate activities?",
            },
            {
                key: "grossMotor",
                title: "Gross Motor Skills",
                question:
                    "How does your child perform activities such as running, jumping or climbing?",
            },
            {
                key: "sensory",
                title: "Sensory Development",
                question:
                    "Does your child respond comfortably to sounds, textures, lights or other sensory experiences?",
            },
        ];

        // ==================================================
        // CHANGE ANSWER
        // ==================================================

        const handleQuestionChange = (
            key,
            value
        ) => {
            setQuestionnaire((previous) => ({
                ...previous,
                [key]: value,
            }));
        };

        // ==================================================
        // IMAGE
        // ==================================================

        const handleImageChange = (event) => {
            const file =
                event.target.files?.[0];

            if (!file) {
                return;
            }

            if (
                !file.type.startsWith("image/")
            ) {
                setLocalError(
                    "Please select a valid image file."
                );

                return;
            }

            if (
                file.size > 5 * 1024 * 1024
            ) {
                setLocalError(
                    "Image size must be less than 5 MB."
                );

                return;
            }

            setLocalError("");

            setImageFile(file);

            const reader =
                new FileReader();

            reader.onloadend = () => {
                setImagePreview(
                    reader.result
                );
            };

            reader.readAsDataURL(file);
        };

        // ==================================================
        // REMOVE IMAGE
        // ==================================================

        const removeImage = () => {
            setImageFile(null);
            setImagePreview("");
        };

        // ==================================================
        // SUBMIT SCREENING
        // ==================================================

        const handleSubmit = async (event) => {
            event.preventDefault();

            setLocalError("");
            setScreeningError("");
            setResult(null);

            if (!selectedChild) {
                setLocalError(
                    "Please select a child first."
                );

                return;
            }

            const unanswered =
                questions.filter(
                    (question) =>
                        !questionnaire[
                        question.key
                        ]
                );

            if (unanswered.length > 0) {
                setLocalError(
                    "Please answer all screening questions before starting the AI analysis."
                );

                return;
            }

            try {
                setSubmitting(true);

                const response =
                    await api.post(
                        "/screenings",
                        {
                            childId:
                                selectedChild,

                            questionnaire,

                            imageData:
                                imagePreview ||
                                null,

                            imageName:
                                imageFile?.name ||
                                null,
                        }
                    );

                if (
                    response.data.success
                ) {
                    setResult(
                        response.data.screening
                    );

                    window.scrollTo({
                        top: 0,
                        behavior: "smooth",
                    });
                } else {
                    setLocalError(
                        response.data.message ||
                        "Screening failed."
                    );
                }
            } catch (error) {
                console.error(
                    "Screening error:",
                    error
                );

                const message =
                    error.response?.data
                        ?.message ||
                    "Unable to complete AI screening. Please try again.";

                setLocalError(message);
                setScreeningError(message);
            } finally {
                setSubmitting(false);
            }
        };

        // ==================================================
        // RESET
        // ==================================================

        const resetScreening = () => {
            setSelectedChild("");

            setQuestionnaire({
                speech: "",
                walking: "",
                socialInteraction: "",
                eyeContact: "",
                learning: "",
                behavior: "",
                fineMotor: "",
                grossMotor: "",
                sensory: "",
            });

            setImageFile(null);
            setImagePreview("");
            setResult(null);
            setLocalError("");
            setScreeningError("");
        };

        // ==================================================
        // RESULT LEVEL
        // ==================================================

        const getLevelText = (level) => {
            if (
                level ===
                "LOW_CONCERN"
            ) {
                return "General Development Looks Encouraging";
            }

            if (
                level ===
                "FURTHER_SUPPORT"
            ) {
                return "Further Professional Support May Be Helpful";
            }

            return "Some Areas May Be Worth Monitoring";
        };

        // ==================================================
        // RESULT VIEW
        // ==================================================

        if (result) {
            return (
                <section
                    id="ai-screening-section"
                    className="ai-screening-page-section"
                >
                    <div className="ai-result-header">
                        <div className="ai-result-icon">
                            <FaRobot />
                        </div>

                        <div>
                            <span>
                                CAREBRIDGE AI RESULT
                            </span>

                            <h1>
                                Screening Completed
                            </h1>

                            <p>
                                Educational guidance based
                                on the information provided.
                            </p>
                        </div>
                    </div>

                    <div className="ai-disclaimer">
                        <FaLightbulb />

                        <p>
                            This screening is educational
                            only and is not a medical diagnosis.
                            It does not replace advice from a
                            qualified healthcare professional.
                        </p>
                    </div>

                    <div className="ai-result-level-card">
                        <span>
                            OVERALL SCREENING
                        </span>

                        <h2>
                            {getLevelText(
                                result.aiResult
                                    ?.overallLevel
                            )}
                        </h2>

                        <p>
                            {result.aiResult
                                ?.summary}
                        </p>
                    </div>

                    <div className="ai-results-grid">

                        {/* CONCERNS */}

                        <div className="ai-result-card">
                            <div className="result-card-title">
                                <FaBrain />

                                <h3>
                                    Areas to Monitor
                                </h3>
                            </div>

                            {result.aiResult
                                ?.concerns
                                ?.length > 0 ? (
                                <div className="concerns-list">
                                    {result.aiResult.concerns.map(
                                        (
                                            concern,
                                            index
                                        ) => (
                                            <div
                                                className="concern-item"
                                                key={
                                                    index
                                                }
                                            >
                                                <strong>
                                                    {
                                                        concern.area
                                                    }
                                                </strong>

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
                            ) : (
                                <p className="no-result-text">
                                    No specific areas were
                                    highlighted from the
                                    provided responses.
                                </p>
                            )}
                        </div>

                        {/* STRENGTHS */}

                        <div className="ai-result-card">
                            <div className="result-card-title">
                                <FaCheckCircle />

                                <h3>
                                    Strengths
                                </h3>
                            </div>

                            <ul className="result-list">
                                {result.aiResult
                                    ?.strengths
                                    ?.map(
                                        (
                                            strength,
                                            index
                                        ) => (
                                            <li
                                                key={
                                                    index
                                                }
                                            >
                                                <FaCheckCircle />
                                                {strength}
                                            </li>
                                        )
                                    )}
                            </ul>
                        </div>

                        {/* HOME ACTIVITIES */}

                        <div className="ai-result-card">
                            <div className="result-card-title">
                                <FaChild />

                                <h3>
                                    Home Activities
                                </h3>
                            </div>

                            <div className="activities-list">
                                {result.aiResult
                                    ?.homeActivities
                                    ?.map(
                                        (
                                            activity,
                                            index
                                        ) => (
                                            <div
                                                className="activity-result-item"
                                                key={
                                                    index
                                                }
                                            >
                                                <h4>
                                                    {
                                                        activity.title
                                                    }
                                                </h4>

                                                <span>
                                                    {
                                                        activity.area
                                                    }
                                                </span>

                                                <p>
                                                    {
                                                        activity.description
                                                    }
                                                </p>
                                            </div>
                                        )
                                    )}
                            </div>
                        </div>

                        {/* PROFESSIONALS */}

                        <div className="ai-result-card">
                            <div className="result-card-title">
                                <FaUserMd />

                                <h3>
                                    Professional Types
                                </h3>
                            </div>

                            <div className="recommendation-tags">
                                {result.aiResult
                                    ?.professionalTypes
                                    ?.map(
                                        (
                                            professional,
                                            index
                                        ) => (
                                            <span
                                                key={
                                                    index
                                                }
                                            >
                                                {
                                                    professional
                                                }
                                            </span>
                                        )
                                    )}
                            </div>

                            <Link
                                to="/therapists"
                                className="result-action-btn"
                            >
                                Find Professionals
                                <FaArrowRight />
                            </Link>
                        </div>

                        {/* PRODUCTS */}

                        <div className="ai-result-card">
                            <div className="result-card-title">
                                <FaShoppingBag />

                                <h3>
                                    Helpful Product Categories
                                </h3>
                            </div>

                            <div className="recommendation-tags">
                                {result.aiResult
                                    ?.productCategories
                                    ?.map(
                                        (
                                            product,
                                            index
                                        ) => (
                                            <span
                                                key={
                                                    index
                                                }
                                            >
                                                {
                                                    product
                                                }
                                            </span>
                                        )
                                    )}
                            </div>

                            <Link
                                to="/parent-dashboard/shop"
                                className="result-action-btn"
                            >
                                Explore Products
                                <FaArrowRight />
                            </Link>
                        </div>

                        {/* PARENT GUIDANCE */}

                        <div className="ai-result-card">
                            <div className="result-card-title">
                                <FaLightbulb />

                                <h3>
                                    Parent Guidance
                                </h3>
                            </div>

                            <ul className="result-list">
                                {result.aiResult
                                    ?.parentGuidance
                                    ?.map(
                                        (
                                            guidance,
                                            index
                                        ) => (
                                            <li
                                                key={
                                                    index
                                                }
                                            >
                                                <FaCheckCircle />
                                                {guidance}
                                            </li>
                                        )
                                    )}
                            </ul>
                        </div>
                    </div>

                    {result.aiResult
                        ?.urgentAdvice && (
                            <div className="urgent-advice-box">
                                <strong>
                                    Important Advice
                                </strong>

                                <p>
                                    {
                                        result.aiResult
                                            .urgentAdvice
                                    }
                                </p>
                            </div>
                        )}

                    <div className="screening-result-actions">
                        <button
                            type="button"
                            className="primary-dashboard-btn"
                            onClick={
                                resetScreening
                            }
                        >
                            <FaBrain />
                            Start New Screening
                        </button>

                        <Link
                            to="/therapists"
                            className="secondary-dashboard-btn"
                        >
                            Find Therapist
                            <FaArrowRight />
                        </Link>

                        <Link
                            to="/parent-dashboard/shop"
                            className="secondary-dashboard-btn"
                        >
                            Shop Products
                            <FaShoppingBag />
                        </Link>
                    </div>
                </section>
            );
        }

        // ==================================================
        // SCREENING FORM
        // ==================================================

        return (
            <section className="ai-screening-page-section">

                {/* HERO */}

                <div className="ai-page-hero">
                    <div className="ai-page-hero-content">

                        <span className="ai-badge">
                            <FaRobot />
                            CAREBRIDGE AI
                        </span>

                        <h1>
                            Understand Your Child's
                            Development Better
                        </h1>

                        <p>
                            Answer a few questions about
                            your child's development. Our
                            AI provides educational guidance,
                            home activities and suggestions
                            for professional types and
                            product categories.
                        </p>

                        <div className="ai-hero-warning">
                            <FaLightbulb />

                            <span>
                                Educational screening only.
                                This is not a medical diagnosis.
                            </span>
                        </div>
                    </div>

                    <div className="ai-page-hero-icon">
                        <FaBrain />
                    </div>
                </div>

                {/* CHILD */}

                <div className="ai-screening-card">

                    <div className="ai-card-heading">

                        <div className="ai-card-number">
                            01
                        </div>

                        <div>
                            <span>
                                CHILD PROFILE
                            </span>

                            <h2>
                                Select Your Child
                            </h2>

                            <p>
                                Choose the child you want
                                to screen.
                            </p>
                        </div>
                    </div>

                    {children.length === 0 ? (
                        <div className="no-children-screening">

                            <FaChild />

                            <h3>
                                No child profile found
                            </h3>

                            <p>
                                Please create a child profile
                                before starting AI screening.
                            </p>

                            <Link
                                to="/children/new"
                                className="primary-dashboard-btn"
                            >
                                <FaPlus />
                                Add Child
                            </Link>
                        </div>
                    ) : (
                        <div className="screening-child-grid">

                            {children.map(
                                (child) => (
                                    <button
                                        type="button"
                                        key={
                                            child._id
                                        }
                                        className={`screening-child-option ${selectedChild ===
                                            child._id
                                            ? "selected"
                                            : ""
                                            }`}
                                        onClick={() =>
                                            setSelectedChild(
                                                child._id
                                            )
                                        }
                                    >

                                        <div className="screening-child-avatar">

                                            {child.profileImage ? (
                                                <img
                                                    src={
                                                        getImageUrl(child.profileImage)
                                                    }
                                                    alt={
                                                        child.name
                                                    }
                                                    onError={(e) => {
                                                        e.target.style.display = "none";
                                                    }}
                                                />
                                            ) : (
                                                <FaChild />
                                            )}
                                        </div>

                                        <div>
                                            <strong>
                                                {child.name}
                                            </strong>

                                            <span>
                                                {calculateAge(
                                                    child.dob
                                                )}
                                            </span>
                                        </div>

                                        {selectedChild ===
                                            child._id && (
                                                <FaCheckCircle className="selected-check" />
                                            )}
                                    </button>
                                )
                            )}
                        </div>
                    )}
                </div>

                {/* QUESTIONNAIRE */}

                {children.length > 0 && (
                    <form
                        className="ai-screening-form"
                        onSubmit={
                            handleSubmit
                        }
                    >

                        <div className="ai-screening-card">

                            <div className="ai-card-heading">

                                <div className="ai-card-number">
                                    02
                                </div>

                                <div>
                                    <span>
                                        DEVELOPMENT QUESTIONS
                                    </span>

                                    <h2>
                                        Tell Us About Your Child
                                    </h2>

                                    <p>
                                        Choose the response that
                                        best describes your child's
                                        current situation.
                                    </p>
                                </div>
                            </div>

                            <div className="screening-questions">

                                {questions.map(
                                    (
                                        question,
                                        index
                                    ) => (
                                        <div
                                            className="screening-question"
                                            key={
                                                question.key
                                            }
                                        >

                                            <div className="question-number">
                                                {String(
                                                    index + 1
                                                ).padStart(
                                                    2,
                                                    "0"
                                                )}
                                            </div>

                                            <div className="question-content">

                                                <span>
                                                    {
                                                        question.title
                                                    }
                                                </span>

                                                <h3>
                                                    {
                                                        question.question
                                                    }
                                                </h3>

                                                <div className="question-options">

                                                    {[
                                                        "No concerns",
                                                        "Sometimes / Needs support",
                                                        "Not yet / Significant difficulty",
                                                    ].map(
                                                        (
                                                            option
                                                        ) => (
                                                            <label
                                                                key={
                                                                    option
                                                                }
                                                                className={
                                                                    questionnaire[
                                                                        question.key
                                                                    ] ===
                                                                        option
                                                                        ? "selected"
                                                                        : ""
                                                                }
                                                            >

                                                                <input
                                                                    type="radio"
                                                                    name={
                                                                        question.key
                                                                    }
                                                                    value={
                                                                        option
                                                                    }
                                                                    checked={
                                                                        questionnaire[
                                                                        question.key
                                                                        ] ===
                                                                        option
                                                                    }
                                                                    onChange={(
                                                                        event
                                                                    ) =>
                                                                        handleQuestionChange(
                                                                            question.key,
                                                                            event
                                                                                .target
                                                                                .value
                                                                        )
                                                                    }
                                                                />

                                                                <span>
                                                                    {
                                                                        option
                                                                    }
                                                                </span>

                                                            </label>
                                                        )
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    )
                                )}
                            </div>
                        </div>

                        {/* IMAGE */}

                        <div className="ai-screening-card">

                            <div className="ai-card-heading">

                                <div className="ai-card-number">
                                    03
                                </div>

                                <div>
                                    <span>
                                        OPTIONAL PHOTO
                                    </span>

                                    <h2>
                                        Add a Photo
                                    </h2>

                                    <p>
                                        You may upload a photo
                                        if you want the AI to
                                        consider clearly visible,
                                        non-diagnostic information.
                                    </p>
                                </div>
                            </div>

                            <div className="screening-upload">

                                {imagePreview ? (
                                    <div className="image-preview-box">

                                        <img
                                            src={
                                                imagePreview
                                            }
                                            alt="Screening preview"
                                        />

                                        <button
                                            type="button"
                                            onClick={
                                                removeImage
                                            }
                                        >
                                            Remove Photo
                                        </button>
                                    </div>
                                ) : (
                                    <label className="image-upload-box">

                                        <FaImage />

                                        <strong>
                                            Upload Child Photo
                                        </strong>

                                        <span>
                                            JPG, PNG or WEBP •
                                            Maximum 5 MB
                                        </span>

                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={
                                                handleImageChange
                                            }
                                        />
                                    </label>
                                )}
                            </div>
                        </div>

                        {/* ERROR */}

                        {(localError ||
                            screeningError) && (
                                <div className="ai-screening-error">

                                    <strong>
                                        Screening Error
                                    </strong>

                                    <p>
                                        {localError ||
                                            screeningError}
                                    </p>
                                </div>
                            )}

                        {/* SUBMIT */}

                        <div className="screening-submit-area">

                            <div>
                                <FaClipboardCheck />

                                <div>
                                    <strong>
                                        Ready for AI Analysis?
                                    </strong>

                                    <span>
                                        Your answers will be
                                        analyzed for educational
                                        developmental guidance.
                                    </span>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="start-ai-analysis-btn"
                                disabled={
                                    submitting ||
                                    !selectedChild
                                }
                            >
                                {submitting ? (
                                    <>
                                        <FaSpinner className="spin" />
                                        Analyzing...
                                    </>
                                ) : (
                                    <>
                                        <FaRobot />
                                        Start AI Analysis
                                        <FaArrowRight />
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                )}
            </section>
        );
    };

    // ==================================================
    // LOADING
    // ==================================================

    if (loading) {
        return (
            <div className="parent-dashboard-loading">

                <div className="dashboard-spinner"></div>

                <h3>
                    Loading your dashboard...
                </h3>

                <p>
                    Please wait a moment.
                </p>
            </div>
        );
    }

    // ==================================================
    // MAIN
    // ==================================================

    return (
        <div className="parent-dashboard">

            {/* SIDEBAR */}

            {/* MOBILE SIDEBAR BACKDROP */}
            <div
                className={`sidebar-overlay ${sidebarOpen ? "active" : ""}`}
                onClick={() => setSidebarOpen(false)}
            />

            {/* SIDEBAR */}
            <aside className={`parent-sidebar ${sidebarOpen ? "open" : ""}`}>
                <div className="sidebar-top-section">
                    <div className="parent-brand">
                        <Link to="/parent-dashboard" className="brand-logo-wrap" onClick={() => setSidebarOpen(false)}>
                            <div className="brand-logo-ring">
                                <img
                                    src={logo}
                                    alt="CareBridge AI Logo"
                                    className="parent-brand-logo"
                                />
                            </div>
                            <div className="parent-brand-text">
                                <h2>CareBridge</h2>
                                <span>Parent Portal</span>
                            </div>
                        </Link>
                        <button
                            type="button"
                            className="mobile-close-btn"
                            onClick={() => setSidebarOpen(false)}
                            aria-label="Close menu"
                        >
                            <FaTimes />
                        </button>
                    </div>

                    <Link to="/parent-dashboard/profile" className="sidebar-parent-card" onClick={() => setSidebarOpen(false)} title="Manage Profile">
                        <div className="parent-avatar-mini">
                            {user?.profileImage ? (
                                <img
                                    src={getImageUrl(user.profileImage)}
                                    alt={user.name || "Parent"}
                                    className="sidebar-avatar-img"
                                    onError={(e) => {
                                        e.currentTarget.style.display = "none";
                                        e.currentTarget.parentElement.innerHTML = '<span class="avatar-fallback-icon">👤</span>';
                                    }}
                                />
                            ) : (
                                <FaUserCircle />
                            )}
                        </div>
                        <div className="parent-meta-mini">
                            <strong>{user?.name || "Parent"}</strong>
                            <span>{user?.email || "Family Account"}</span>
                        </div>
                    </Link>
                </div>

                <div className="sidebar-nav-scroll">
                    <nav className="parent-nav">
                        <div className="nav-section-label">MAIN MENU</div>

                        <Link
                            to="/parent-dashboard"
                            className={`parent-nav-item ${
                                !isAIScreeningPage &&
                                !isShopPage &&
                                !isCartPage &&
                                !isCheckoutPage &&
                                !isOrdersPage &&
                                !isOrderDetailsPage &&
                                !isTherapistsPage &&
                                !isDoctorsPage &&
                                !isAIProfessionalsPage &&
                                !isAppointmentsPage &&
                                !isProfilePage &&
                                !isChatbotPage
                                    ? "active"
                                    : ""
                            }`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaChartLine />
                            </div>
                            <span>Dashboard Overview</span>
                        </Link>

                        <Link
                            to="/parent-dashboard/chatbot"
                            className={`parent-nav-item ${isChatbotPage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon ai-bot-icon">
                                <FaRobot />
                            </div>
                            <span>CareBridge AI Assistant</span>
                            <span className="nav-ai-pill">24/7 AI</span>
                        </Link>

                        <Link
                            to="/children/new"
                            className={`parent-nav-item ${isCreateChildPage || isChildProfilePage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaChild />
                            </div>
                            <span>My Children</span>
                            {children.length > 0 && (
                                <span className="nav-counter-pill">{children.length}</span>
                            )}
                        </Link>

                        <Link
                            to="/parent-dashboard/ai-screening"
                            className={`parent-nav-item ${isAIScreeningPage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaBrain />
                            </div>
                            <span>AI Screening</span>
                        </Link>

                        <div className="nav-section-label">CLINICAL CARE</div>

                        <Link
                            to="/parent-dashboard/appointments"
                            className={`parent-nav-item ${isAppointmentsPage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaCalendarAlt />
                            </div>
                            <span>Appointments</span>
                            {dashboardStats.upcomingAppointments > 0 && (
                                <span className="nav-counter-pill">{dashboardStats.upcomingAppointments}</span>
                            )}
                        </Link>

                        <Link
                            to="/parent-dashboard/therapists"
                            className={`parent-nav-item ${isTherapistsPage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaUserMd />
                            </div>
                            <span>Therapists</span>
                        </Link>

                        <Link
                            to="/parent-dashboard/doctors"
                            className={`parent-nav-item ${isDoctorsPage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaStethoscope />
                            </div>
                            <span>Doctors</span>
                        </Link>

                        <Link
                            to="/parent-dashboard/ai-professionals"
                            className={`parent-nav-item ${isAIProfessionalsPage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaRobot />
                            </div>
                            <span>AI Professional Match</span>
                        </Link>

                        <div className="nav-section-label">MARKETPLACE & ORDERS</div>

                        <Link
                            to="/parent-dashboard/shop"
                            className={`parent-nav-item ${isShopPage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaShoppingBag />
                            </div>
                            <span>Shop Products</span>
                        </Link>

                        <Link
                            to="/parent-dashboard/cart"
                            className={`parent-nav-item ${isCartPage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaShoppingBag />
                            </div>
                            <span>My Cart</span>
                        </Link>

                        <Link
                            to="/parent-dashboard/orders"
                            className={`parent-nav-item ${isOrdersPage || isOrderDetailsPage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaClipboardCheck />
                            </div>
                            <span>My Orders</span>
                            {dashboardStats.ordersCount > 0 && (
                                <span className="nav-counter-pill">{dashboardStats.ordersCount}</span>
                            )}
                        </Link>

                        <div className="nav-section-label">GROWTH & COMMUNITY</div>

                        <Link
                            to="/progress"
                            className={`parent-nav-item ${isProgressPage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaChartLine />
                            </div>
                            <span>Progress Tracker</span>
                        </Link>

                        <Link
                            to="/parent-dashboard/learning"
                            className={`parent-nav-item ${isLearningPage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaBookOpen />
                            </div>
                            <span>Learning Center</span>
                        </Link>

                        <Link
                            to="/parent-dashboard/community"
                            className={`parent-nav-item ${isCommunityPage ? "active" : ""}`}
                            onClick={() => setSidebarOpen(false)}
                        >
                            <div className="nav-item-icon">
                                <FaHeart />
                            </div>
                            <span>Community</span>
                        </Link>

                        <div className="nav-section-label">PLATFORM</div>

                        <Link
                            to="/"
                            className="parent-nav-item main-website-nav-item"
                            onClick={() => setSidebarOpen(false)}
                            title="Go to CareBridge Public Website"
                        >
                            <div className="nav-item-icon website-nav-icon">
                                <FaGlobe />
                            </div>
                            <span>Main Website</span>
                            <span className="nav-external-pill">
                                Home <FaExternalLinkAlt className="pill-ext-icon" />
                            </span>
                        </Link>
                    </nav>
                </div>

                <div className="sidebar-bottom-actions">
                    <Link
                        to="/parent-dashboard/profile"
                        className={`parent-nav-item ${isProfilePage ? "active" : ""}`}
                        onClick={() => setSidebarOpen(false)}
                    >
                        <div className="nav-item-icon">
                            <FaUserCircle />
                        </div>
                        <span>My Profile</span>
                    </Link>

                    <button
                        type="button"
                        className="parent-logout-btn"
                        onClick={handleLogout}
                    >
                        <FaSignOutAlt />
                        <span>Logout</span>
                    </button>

                    <div className="sidebar-security-badge">
                        <FaShieldAlt />
                        <span>CareBridge Secure Child Care</span>
                    </div>
                </div>
            </aside>

            {/* MAIN */}

            <main className="parent-dashboard-main">

                {/* TOPBAR */}

                <header className="dashboard-topbar">

                    <button
                        type="button"
                        className="mobile-hamburger-btn"
                        onClick={() => setSidebarOpen(true)}
                        aria-label="Open sidebar menu"
                    >
                        <FaBars />
                    </button>

                    <div className="dashboard-search">

                        <FaSearch />

                        <input
                            type="text"
                            placeholder="Search CareBridge..."
                        />

                    </div>

                    <div className="dashboard-top-actions">

                        <Link
                            to="/"
                            className="topbar-main-website-btn"
                            title="Visit CareBridge Main Website"
                        >
                            <FaGlobe />
                            <span>Main Website</span>
                        </Link>

                        <Link
                            to="/parent-dashboard/chatbot"
                            className="chat-toggle-pill-btn"
                            title="Open CareBridge AI Assistant"
                        >
                            <FaComments />
                            <span>AI Assistant</span>
                        </Link>

                        <button
                            type="button"
                            className="notification-button"
                            title="Notifications"
                        >
                            <FaBell />

                            {dashboardStats.unreadNotifications > 0 && (
                                <span className="notification-dot"></span>
                            )}
                        </button>

                        <Link
                            to="/parent-dashboard/profile"
                            className="dashboard-user"
                            title="View / Edit Profile"
                        >

                            <div className="user-avatar">
                                {user?.profileImage ? (
                                    <img
                                        src={getImageUrl(user.profileImage)}
                                        alt={user.name || "User"}
                                        className="header-avatar-img"
                                    />
                                ) : (
                                    <FaUserCircle />
                                )}
                            </div>

                            <div>
                                <strong>
                                    {getFirstName()}
                                </strong>

                                <span>
                                    Parent / Guardian
                                </span>
                            </div>

                        </Link>

                    </div>

                </header>

                <div className="dashboard-content">

                    {/* ==================================================
                        PAGES ROUTING
                    ================================================== */}

                    {isChatbotPage ? (
                        <ParentChatbot />
                    ) : isAIScreeningPage ? (
                        <AIScreeningSection />
                    ) : isTherapistsPage ? (
                        <ParentTherapists />
                    ) : isDoctorsPage ? (
                        <ParentDoctors />
                    ) : isAIProfessionalsPage ? (
                        <AIProfessionalRecommendations />
                    ) : isAppointmentsPage ? (
                        <ParentAppointments />
                    ) : isShopPage ? (
                        <ParentShop />
                    ) : isCartPage ? (
                        <ParentCart />
                    ) : isCheckoutPage ? (
                        <ParentCheckout />
                    ) : isOrderDetailsPage ? (
                        <ParentOrderDetails />
                    ) : isOrdersPage ? (
                        <ParentOrders />
                    ) : isProfilePage ? (
                        <ParentProfile user={user} />
                    ) : isProfessionalDetailsPage ? (
                        <ProfessionalDetails />
                    ) : isBookAppointmentPage ? (
                        <BookAppointment />
                    ) : isCreateChildPage ? (
                        <CreateChild />
                    ) : isChildProfilePage ? (
                        <ChildProfile />
                    ) : isProgressPage ? (
                        <ParentProgress />
                    ) : isLearningPage ? (
                        <Learning embedded={true} />
                    ) : isCommunityPage ? (
                        <Community embedded={true} />
                    ) : (

                        <>

                            {/* WELCOME */}

                            <section className="welcome-section">

                                <div className="welcome-content">

                                    <span className="welcome-small">
                                        {getGreeting()} 👋
                                    </span>

                                    <h1>
                                        Welcome back,{" "}
                                        {getFirstName()}!
                                    </h1>

                                    <p>
                                        Let's continue supporting
                                        your child's growth and
                                        development together.
                                    </p>

                                    <div className="welcome-buttons">

                                        <Link
                                            to="/children/new"
                                            className="primary-dashboard-btn"
                                        >
                                            <FaPlus />
                                            Add Child
                                        </Link>

                                        <Link
                                            to="/learning"
                                            className="secondary-dashboard-btn"
                                        >
                                            Explore Learning
                                            <FaArrowRight />
                                        </Link>

                                    </div>

                                </div>

                                <div className="welcome-illustration">

                                    <div className="illustration-circle">
                                        <FaChild />
                                    </div>

                                    <div className="floating-heart">
                                        <FaHeart />
                                    </div>

                                    <div className="floating-star">
                                        ✦
                                    </div>

                                </div>

                            </section>

                            {/* ERROR */}

                            {error && (
                                <div className="dashboard-error">

                                    {error}

                                    <button
                                        type="button"
                                        onClick={
                                            loadDashboard
                                        }
                                    >
                                        Try Again
                                    </button>

                                </div>
                            )}

                            {/* STATS */}

                            <section className="dashboard-stats">

                                <div className="stat-card">

                                    <div className="stat-icon children">
                                        <FaChild />
                                    </div>

                                    <div>
                                        <span>
                                            My Children
                                        </span>

                                        <strong>
                                            {dashboardStats.childrenCount || children.length}
                                        </strong>
                                    </div>

                                </div>

                                <div className="stat-card">

                                    <div className="stat-icon appointments">
                                        <FaCalendarAlt />
                                    </div>

                                    <div>
                                        <span>
                                            Upcoming Visits
                                        </span>

                                        <strong>
                                            {dashboardStats.upcomingAppointments || 0}
                                        </strong>
                                    </div>

                                </div>

                                <div className="stat-card">

                                    <div className="stat-icon progress">
                                        <FaBrain />
                                    </div>

                                    <div>
                                        <span>
                                            AI Screenings
                                        </span>

                                        <strong>
                                            {dashboardStats.screeningsCount || 0}
                                        </strong>
                                    </div>

                                </div>

                                <div className="stat-card">

                                    <div className="stat-icon products">
                                        <FaShoppingBag />
                                    </div>

                                    <div>
                                        <span>
                                            Orders
                                        </span>

                                        <strong>
                                            {dashboardStats.ordersCount || 0}
                                        </strong>
                                    </div>

                                </div>

                            </section>

                            {/* CHILDREN */}

                            <section className="dashboard-section">

                                <div className="section-header">

                                    <div>
                                        <span>
                                            FAMILY
                                        </span>

                                        <h2>
                                            My Children
                                        </h2>
                                    </div>

                                    <Link
                                        to="/children/new"
                                        className="view-all-link"
                                    >
                                        Add Child
                                        <FaPlus />
                                    </Link>

                                </div>

                                {children.length === 0 ? (

                                    <div className="empty-children">

                                        <div className="empty-child-icon">
                                            <FaChild />
                                        </div>

                                        <h3>
                                            Add your first child
                                        </h3>

                                        <p>
                                            Create a child profile
                                            to start tracking
                                            development, finding
                                            professionals, and
                                            getting personalized
                                            support.
                                        </p>

                                        <Link
                                            to="/children/new"
                                            className="primary-dashboard-btn"
                                        >
                                            <FaPlus />
                                            Add Child Profile
                                        </Link>

                                    </div>

                                ) : (

                                    <div className="children-grid">

                                        {children.map(
                                            (child) => (

                                                <div
                                                    className="child-dashboard-card"
                                                    key={
                                                        child._id
                                                    }
                                                >

                                                    <div className="child-card-top">

                                                        <div className="child-dashboard-avatar">

                                                            {child.profileImage ? (
                                                                <img
                                                                    src={
                                                                        getImageUrl(
                                                                            child.profileImage
                                                                        )
                                                                    }
                                                                    alt={
                                                                        child.name
                                                                    }
                                                                />
                                                            ) : (
                                                                <FaChild />
                                                            )}

                                                        </div>

                                                        <div className="child-card-info">

                                                            <h3>
                                                                {
                                                                    child.name
                                                                }
                                                            </h3>

                                                            <span>
                                                                {calculateAge(
                                                                    child.dob
                                                                )}
                                                            </span>

                                                        </div>

                                                    </div>

                                                    <div className="child-card-details">

                                                        <div>
                                                            <span>
                                                                Gender
                                                            </span>

                                                            <strong>
                                                                {child.gender ||
                                                                    "Not added"}
                                                            </strong>
                                                        </div>

                                                        <div>
                                                            <span>
                                                                Blood Group
                                                            </span>

                                                            <strong>
                                                                {child.bloodGroup ||
                                                                    "Not added"}
                                                            </strong>
                                                        </div>

                                                    </div>

                                                    <Link
                                                        to={`/children/${child._id}`}
                                                        className="child-profile-btn"
                                                    >
                                                        View Profile
                                                        <FaArrowRight />
                                                    </Link>

                                                </div>

                                            )
                                        )}

                                    </div>
                                )}

                            </section>

                            {/* QUICK ACTIONS */}

                            <section className="dashboard-section">

                                <div className="section-header">

                                    <div>
                                        <span>
                                            CAREBRIDGE SERVICES
                                        </span>

                                        <h2>
                                            How Can We Help?
                                        </h2>
                                    </div>

                                </div>

                                <div className="quick-actions-grid">

                                    <button
                                        type="button"
                                        onClick={
                                            openAIScreening
                                        }
                                        className="quick-action-card"
                                    >

                                        <div className="quick-action-icon ai">
                                            <FaBrain />
                                        </div>

                                        <div>
                                            <h3>
                                                AI Screening
                                            </h3>

                                            <p>
                                                Get educational
                                                developmental
                                                insights
                                            </p>
                                        </div>

                                        <FaArrowRight />

                                    </button>

                                    <Link
                                        to="/parent-dashboard/therapists"
                                        className="quick-action-card"
                                    >

                                        <div className="quick-action-icon therapist">
                                            <FaUserMd />
                                        </div>

                                        <div>
                                            <h3>
                                                Find Therapist
                                            </h3>

                                            <p>
                                                Connect with
                                                trusted
                                                professionals
                                            </p>
                                        </div>

                                        <FaArrowRight />

                                    </Link>

                                    <Link
                                        to="/parent-dashboard/doctors"
                                        className="quick-action-card"
                                    >

                                        <div className="quick-action-icon doctor">
                                            <FaStethoscope />
                                        </div>

                                        <div>
                                            <h3>
                                                Find Doctor
                                            </h3>

                                            <p>
                                                Find healthcare
                                                professionals
                                            </p>
                                        </div>

                                        <FaArrowRight />

                                    </Link>

                                    <Link
                                        to="/learning"
                                        className="quick-action-card"
                                    >

                                        <div className="quick-action-icon learning">
                                            <FaBookOpen />
                                        </div>

                                        <div>
                                            <h3>
                                                Learning Center
                                            </h3>

                                            <p>
                                                Activities and
                                                parent resources
                                            </p>
                                        </div>

                                        <FaArrowRight />

                                    </Link>

                                    <Link
                                        to="/parent-dashboard/shop"
                                        className="quick-action-card"
                                    >

                                        <div className="quick-action-icon shopping">
                                            <FaShoppingBag />
                                        </div>

                                        <div>
                                            <h3>
                                                Shop Products
                                            </h3>

                                            <p>
                                                Find helpful
                                                therapy products
                                            </p>
                                        </div>

                                        <FaArrowRight />

                                    </Link>

                                    <Link
                                        to="/parent-dashboard/ai-professionals"
                                        className="quick-action-card"
                                    >
                                        <div className="quick-action-icon ai">
                                            <FaRobot />
                                        </div>

                                        <div>
                                            <h3>
                                                AI Professional Finder
                                            </h3>

                                            <p>
                                                Get personalized therapist
                                                and doctor suggestions
                                            </p>
                                        </div>

                                        <FaArrowRight />
                                    </Link>

                                    <Link
                                        to="/parent-dashboard/appointments"
                                        className="quick-action-card"
                                    >
                                        <div className="quick-action-icon appointment">
                                            <FaCalendarAlt />
                                        </div>

                                        <div>
                                            <h3>
                                                Appointments
                                            </h3>

                                            <p>
                                                Manage your
                                                upcoming
                                                appointments
                                            </p>
                                        </div>

                                        <FaArrowRight />
                                    </Link>

                                </div>

                            </section>

                            {/* AI BANNER */}

                            <section className="dashboard-ai-screening">

                                <div className="ai-screening-content">

                                    <div className="ai-screening-icon">
                                        <FaBrain />
                                    </div>

                                    <div className="ai-screening-text">

                                        <span className="ai-badge">
                                            CAREBRIDGE AI
                                        </span>

                                        <h2>
                                            Understand Your Child's
                                            Development Better
                                        </h2>

                                        <p>
                                            Answer a few questions
                                            and optionally upload a
                                            photo. CareBridge AI
                                            provides educational
                                            guidance and suggests
                                            relevant professional
                                            types and therapy
                                            product categories.
                                        </p>

                                        <small>
                                            Educational screening only
                                            • Not a medical diagnosis
                                        </small>

                                    </div>

                                    <button
                                        type="button"
                                        className="start-ai-btn"
                                        onClick={
                                            openAIScreening
                                        }
                                    >
                                        Start AI Screening
                                        <FaArrowRight />
                                    </button>

                                </div>

                            </section>
                            <section className="dashboard-ai-professional-banner">

                                <div className="ai-professional-banner-icon">
                                    <FaRobot />
                                </div>

                                <div className="ai-professional-banner-content">

                                    <span>
                                        CAREBRIDGE AI
                                    </span>

                                    <h2>
                                        Not Sure Which Professional to Choose?
                                    </h2>

                                    <p>
                                        Select your child's profile and
                                        CareBridge AI will suggest relevant
                                        therapist and doctor types based on
                                        the information you have provided.
                                    </p>

                                    <small>
                                        Educational guidance only •
                                        Not a diagnosis
                                    </small>

                                </div>

                                <Link
                                    to="/parent-dashboard/ai-professionals"
                                    className="start-ai-btn"
                                >
                                    Find Professionals
                                    <FaArrowRight />
                                </Link>

                            </section>
                            {/* LOWER GRID */}

                            <div className="dashboard-lower-grid">

                                <section className="dashboard-panel">

                                    <div className="panel-header">

                                        <div>
                                            <span>
                                                SCHEDULE
                                            </span>

                                            <h2>
                                                Upcoming Appointments
                                            </h2>
                                        </div>

                                        <Link
                                            to="/appointments"
                                        >
                                            View All
                                        </Link>

                                    </div>

                                    <div className="empty-panel">

                                        <div className="panel-empty-icon">
                                            <FaCalendarAlt />
                                        </div>

                                        <h3>
                                            No upcoming
                                            appointments
                                        </h3>

                                        <p>
                                            Book a therapist
                                            or doctor
                                            appointment for
                                            your child.
                                        </p>

                                        <Link
                                            to="/therapists"
                                            className="panel-action"
                                        >
                                            Find a Professional
                                            <FaArrowRight />
                                        </Link>

                                    </div>

                                </section>

                                <section className="dashboard-panel">

                                    <div className="panel-header">

                                        <div>
                                            <span>
                                                ACTIVITY
                                            </span>

                                            <h2>
                                                Recent Activity
                                            </h2>
                                        </div>

                                    </div>

                                    <div className="activity-list">

                                        <div className="activity-item">

                                            <div className="activity-icon">
                                                <FaCheckCircle />
                                            </div>

                                            <div>

                                                <h4>
                                                    Welcome to
                                                    CareBridge
                                                </h4>

                                                <p>
                                                    Your parent
                                                    account is
                                                    ready.
                                                </p>

                                                <span>
                                                    Just now
                                                </span>

                                            </div>

                                        </div>

                                        <div className="activity-item">

                                            <div className="activity-icon">
                                                <FaChild />
                                            </div>

                                            <div>

                                                <h4>
                                                    Child profiles
                                                </h4>

                                                <p>
                                                    Add your
                                                    child's
                                                    profile to
                                                    begin.
                                                </p>

                                                <span>
                                                    Today
                                                </span>

                                            </div>

                                        </div>

                                        <div className="activity-item">

                                            <div className="activity-icon">
                                                <FaBookOpen />
                                            </div>

                                            <div>

                                                <h4>
                                                    Explore Learning
                                                </h4>

                                                <p>
                                                    Discover child
                                                    development
                                                    resources.
                                                </p>

                                                <span>
                                                    Today
                                                </span>

                                            </div>

                                        </div>

                                    </div>

                                </section>

                            </div>

                            {/* SUPPORT */}

                            <section className="support-banner">

                                <div className="support-icon">
                                    <FaHeart />
                                </div>

                                <div className="support-content">

                                    <span>
                                        CAREBRIDGE SUPPORT
                                    </span>

                                    <h2>
                                        Every Child Deserves
                                        the Right Care.
                                    </h2>

                                    <p>
                                        Explore personalized
                                        resources,
                                        professionals and
                                        activities designed
                                        to support your
                                        child's development.
                                    </p>

                                </div>

                                <Link
                                    to="/learning"
                                    className="support-button"
                                >
                                    Explore Resources
                                    <FaArrowRight />
                                </Link>

                            </section>

                        </>
                    )}

                </div>

            </main>
        </div>
    );
};

export default ParentDashboard;