import React, { useState } from "react";

import { Link, useLocation, useNavigate } from "react-router-dom";



import {

    FaBrain,

    FaChild,

    FaComments,

    FaRunning,

    FaHeart,

    FaBookOpen,

    FaArrowRight,

    FaCheckCircle,

    FaChevronDown,

    FaStar,

    FaLightbulb,

    FaUserMd,

    FaHandsHelping,

    FaRedo,

} from "react-icons/fa";



import Navbar from "../../components/Navbar/Navbar";

import Footer from "../../components/Footer/Footer";



import "./Learning.css";



/* =====================================================

   INDIAN CHILD & FAMILY IMAGES

\===================================================== */



const learningHero =

    "https://kalyanamkaroti.org/assets/img/projects/screening/KalyanamKarotiSpeechTherapyCenter.webp";



const aiScreening =

    "https://kalyanamkaroti.org/assets/img/projects/screening/KalyanamKarotiSpeechTherapyCenter.webp";



const speechLearning =

    "https://www.speechinourstars.com/home-icons/photos/webpage-1.webp";



const motorLearning =

    "https://sdmuphysiotherapy.edu.in/assets/images/departments/gallery/paediatrics6.jpg";



const cognitiveLearning =

    "https://vedantaresources.com/img/social-impact/aaf/nand-ghar.jpg";



const sensoryLearning =

    "https://jeevaniyam.in/storage/uploads/departments/desktop_177768854569.webp";



const parentLearning =

    "https://vedantaresources.com/img/social-impact/aaf/nand-ghar.jpg";



/* Fallback image if an external image fails */

const fallbackImage =

    "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1200&q=80";



/* =====================================================

   LEARNING COMPONENT

\===================================================== */



const Learning = ({ embedded = false }) => {

    const navigate = useNavigate();

    const location = useLocation();



    /* =====================================================

       STATES

    ===================================================== */



    const [childAge, setChildAge] = useState("");

    const [developmentArea, setDevelopmentArea] = useState("");

    const [screeningStarted, setScreeningStarted] = useState(false);

    const [currentQuestion, setCurrentQuestion] = useState(0);

    const [answers, setAnswers] = useState([]);

    const [screeningComplete, setScreeningComplete] = useState(false);

    const [openFaq, setOpenFaq] = useState(null);



    /* =====================================================

       LOGIN PROTECTION

    ===================================================== */



    const requireLogin = (destination) => {

        const token =

            localStorage.getItem("ccb_token") ||

            localStorage.getItem("token");



        if (!token) {

            navigate("/login", {

                state: {

                    from: destination || location.pathname,

                    message: "Please login to continue.",

                },

            });



            return false;

        }



        return true;

    };



    /* =====================================================

       IMAGE FALLBACK

    ===================================================== */



    const handleImageError = (event) => {

        const image = event.currentTarget;



        if (image.dataset.fallbackApplied === "true") {

            image.style.display = "none";

            return;

        }



        image.dataset.fallbackApplied = "true";

        image.src = fallbackImage;

    };



    /* =====================================================

       SCROLL TO SECTION

    ===================================================== */



    const scrollToSection = (sectionId) => {

        document.getElementById(sectionId)?.scrollIntoView({

            behavior: "smooth",

            block: "start",

        });

    };



    /* =====================================================

       PROTECTED SCREENING ENTRY

    ===================================================== */



    const openScreening = (event) => {

        event.preventDefault();



        const destination = `${location.pathname}#ai-screening`;



        if (!requireLogin(destination)) {

            return;

        }



        scrollToSection("ai-screening");

    };



    /* =====================================================

       START SCREENING

    ===================================================== */



    const startScreening = () => {

        const destination = `${location.pathname}#ai-screening`;



        if (!requireLogin(destination)) {

            return;

        }



        if (!childAge || !developmentArea) {

            return;

        }



        setScreeningStarted(true);

        setCurrentQuestion(0);

        setAnswers([]);

        setScreeningComplete(false);

    };



    /* =====================================================

       SCREENING QUESTIONS

    ===================================================== */



    const questions = [

        {

            question:

                "Does your child respond when their name is called?",

        },

        {

            question:

                "Can your child communicate their basic needs?",

        },

        {

            question:

                "Does your child enjoy playing and interacting with others?",

        },

        {

            question:

                "Can your child follow simple instructions?",

        },

        {

            question:

                "Does your child participate in age-appropriate learning activities?",

        },

    ];



    /* =====================================================

       HANDLE ANSWER

    ===================================================== */



    const handleAnswer = (answer) => {

        if (

            !requireLogin(`${location.pathname}#ai-screening`)

        ) {

            return;

        }



        const updatedAnswers = [...answers, answer];



        setAnswers(updatedAnswers);



        if (currentQuestion < questions.length - 1) {

            setCurrentQuestion((previous) => previous + 1);

        } else {

            setScreeningComplete(true);

        }

    };



    /* =====================================================

       RESET SCREENING

    ===================================================== */



    const resetScreening = () => {

        setChildAge("");

        setDevelopmentArea("");

        setScreeningStarted(false);

        setCurrentQuestion(0);

        setAnswers([]);

        setScreeningComplete(false);

    };



    /* =====================================================

       SCREENING RESULT

    ===================================================== */



    const getResult = () => {

        const positiveAnswers = answers.filter(

            (answer) => answer === "yes"

        ).length;



        if (positiveAnswers >= 4) {

            return {

                level: "Good Progress",

                className: "result-good",

                description:

                    "Your responses suggest that your child is showing positive signs across the areas explored. Continue encouraging learning through everyday activities and play.",

            };

        }



        if (positiveAnswers >= 2) {

            return {

                level: "Needs Attention",

                className: "result-medium",

                description:

                    "Some areas may benefit from additional attention. Try the recommended activities and consider discussing your observations with a qualified professional.",

            };

        }



        return {

            level: "Further Support Recommended",

            className: "result-high",

            description:

                "Your responses indicate that additional support may be helpful. Consider exploring the recommended learning resources and speaking with a qualified child-development professional.",

        };

    };



    /* =====================================================

       LEARNING CATEGORIES

    ===================================================== */



    const categories = [

        {

            title: "Speech & Language",

            description:

                "Build communication, vocabulary, listening and expressive language skills.",

            image: speechLearning,

            icon: <FaComments />,

        },

        {

            title: "Motor Skills",

            description:

                "Fun activities designed to support fine and gross motor development.",

            image: motorLearning,

            icon: <FaRunning />,

        },

        {

            title: "Cognitive Development",

            description:

                "Activities that encourage thinking, memory, attention and problem solving.",

            image: cognitiveLearning,

            icon: <FaBrain />,

        },

        {

            title: "Sensory Development",

            description:

                "Explore safe activities that encourage sensory learning and discovery.",

            image: sensoryLearning,

            icon: <FaHandsHelping />,

        },

        {

            title: "Social & Emotional",

            description:

                "Help children develop emotional awareness, confidence and social skills.",

            image: parentLearning,

            icon: <FaHeart />,

        },

        {

            title: "Early Learning",

            description:

                "Discover age-appropriate learning activities for growing minds.",

            image: learningHero,

            icon: <FaBookOpen />,

        },

    ];



    /* =====================================================

       ACTIVITIES

    ===================================================== */



    const activities = [

        {

            icon: <FaComments />,

            title: "Picture Naming",

            category: "Speech & Language",

            description:

                "Show your child simple pictures and encourage them to name objects.",

            time: "10 min",

        },

        {

            icon: <FaBrain />,

            title: "Memory Matching",

            category: "Cognitive",

            description:

                "Use matching cards to encourage memory, concentration and recognition.",

            time: "15 min",

        },

        {

            icon: <FaRunning />,

            title: "Movement Games",

            category: "Motor Skills",

            description:

                "Simple movement activities that encourage coordination and body awareness.",

            time: "15 min",

        },

        {

            icon: <FaHeart />,

            title: "Emotion Cards",

            category: "Social & Emotional",

            description:

                "Use emotion cards to help children identify and talk about feelings.",

            time: "10 min",

        },

    ];



    /* =====================================================

       FAQ

    ===================================================== */



    const faqs = [

        {

            question: "Is the AI screening a medical diagnosis?",

            answer:

                "No. CareBridge AI screening is an educational and developmental support tool. It is not a medical diagnosis and should not replace advice from a qualified healthcare or child-development professional.",

        },

        {

            question: "What age groups can use the screening?",

            answer:

                "The screening interface is designed to support different childhood age groups. The questions and recommendations can be expanded according to age as the CareBridge platform develops.",

        },

        {

            question: "What happens after the screening?",

            answer:

                "You receive a simple result with suggested learning activities and resources. If additional support may be useful, CareBridge can also guide parents toward professional resources.",

        },

        {

            question: "Can I use the learning activities at home?",

            answer:

                "Yes. The activities are designed to be simple, engaging and suitable for parent-child learning at home. Always choose activities appropriate for your child's age and abilities.",

        },

        {

            question: "Can I find a therapist through CareBridge?",

            answer:

                "Yes. The larger CareBridge platform can connect families with professional therapist discovery and other support resources.",

        },

    ];



    /* =====================================================

       RENDER

    ===================================================== */



    return (

        <div className={`learning-page ${embedded ? "embedded-mode" : ""}`}>

            {/* NAVBAR */}

            {!embedded && <Navbar />}



            {/* HERO */}

            <section

                className="learning-hero"

                style={{

                    backgroundImage: `

                        linear-gradient(

                            90deg,

                            rgba(235,250,248,0.96),

                            rgba(235,250,248,0.78),

                            rgba(235,250,248,0.18)

                        ),

                        url("${learningHero}")

                    `,

                }}

            >

                <div className="learning-hero-content">

                    <div className="learning-label">

                        <FaBookOpen />

                        <span>LEARNING & DEVELOPMENT</span>

                    </div>



                    <h1>

                        Understand.

                        <span>Learn.</span>

                        Support.

                    </h1>



                    <p>

                        Explore child-development resources and

                        use our AI-powered screening to understand

                        areas where additional learning and support

                        may be helpful.

                    </p>



                    <div className="learning-hero-buttons">

                        <a

                            href="#ai-screening"

                            onClick={openScreening}

                            className="learning-primary-button"

                        >

                            Start AI Screening

                            <FaArrowRight />

                        </a>



                        <a

                            href="#learning-categories"

                            className="learning-secondary-button"

                        >

                            Explore Learning

                        </a>

                    </div>



                    <div className="learning-trust">

                        <div>

                            <FaCheckCircle />

                            <span>Parent Friendly</span>

                        </div>



                        <div>

                            <FaCheckCircle />

                            <span>Simple Questions</span>

                        </div>



                        <div>

                            <FaCheckCircle />

                            <span>Helpful Recommendations</span>

                        </div>

                    </div>

                </div>

            </section>



            {/* AI SCREENING INTRO */}

            <section className="ai-intro" id="ai-screening">

                <div className="ai-intro-image">

                    <img

                        src={aiScreening}

                        alt="Child development screening"

                        loading="lazy"

                        onError={handleImageError}

                    />



                    <div className="ai-image-badge">

                        <FaBrain />



                        <div>

                            <strong>AI Powered</strong>

                            <span>Development Support</span>

                        </div>

                    </div>

                </div>



                <div className="ai-intro-content">

                    <div className="section-label">

                        AI DEVELOPMENT SCREENING

                    </div>



                    <h2>

                        Understand Your Child's

                        <span>Development Better</span>

                    </h2>



                    <p>

                        Answer a few simple questions about your

                        child's development. CareBridge uses your

                        responses to highlight areas that may benefit

                        from additional attention and learning.

                    </p>



                    <div className="ai-benefits">

                        <div>

                            <span>01</span>

                            <p>Simple parent-friendly questions</p>

                        </div>



                        <div>

                            <span>02</span>

                            <p>Development-focused insights</p>

                        </div>



                        <div>

                            <span>03</span>

                            <p>Learning activity recommendations</p>

                        </div>

                    </div>



                    <div className="screening-warning">

                        <FaLightbulb />



                        <span>

                            This screening is not a medical diagnosis.

                            For concerns about your child's development,

                            consult a qualified professional.

                        </span>

                    </div>

                </div>

            </section>



            {/* SCREENING CARD */}

            <section className="screening-section">

                <div className="screening-container">

                    {!screeningStarted && !screeningComplete && (

                        <div className="screening-start">

                            <div className="screening-icon">

                                <FaBrain />

                            </div>



                            <div className="section-label">

                                START SCREENING

                            </div>



                            <h2>

                                Let's Explore Your Child's Development

                            </h2>



                            <p>

                                Choose your child's age and the

                                development area you would like

                                to explore.

                            </p>



                            <div className="screening-options">

                                <div className="screening-option-group">

                                    <label>Child's Age</label>



                                    <select

                                        value={childAge}

                                        onChange={(event) =>

                                            setChildAge(event.target.value)

                                        }

                                    >

                                        <option value="">

                                            Select Age

                                        </option>

                                        <option value="2-3">

                                            2–3 Years

                                        </option>

                                        <option value="3-5">

                                            3–5 Years

                                        </option>

                                        <option value="5-7">

                                            5–7 Years

                                        </option>

                                        <option value="7-10">

                                            7–10 Years

                                        </option>

                                        <option value="10+">

                                            10+ Years

                                        </option>

                                    </select>

                                </div>



                                <div className="screening-option-group">

                                    <label>Development Area</label>



                                    <select

                                        value={developmentArea}

                                        onChange={(event) =>

                                            setDevelopmentArea(

                                                event.target.value

                                            )

                                        }

                                    >

                                        <option value="">

                                            Select Area

                                        </option>

                                        <option value="speech">

                                            Speech & Language

                                        </option>

                                        <option value="motor">

                                            Motor Skills

                                        </option>

                                        <option value="cognitive">

                                            Cognitive Development

                                        </option>

                                        <option value="social">

                                            Social & Emotional

                                        </option>

                                        <option value="sensory">

                                            Sensory Development

                                        </option>

                                    </select>

                                </div>

                            </div>



                            <button

                                className="start-screening-button"

                                disabled={!childAge || !developmentArea}

                                onClick={startScreening}

                            >

                                Start Screening

                                <FaArrowRight />

                            </button>



                            <p className="screening-login-note">

                                Login is required to begin the screening.

                            </p>

                        </div>

                    )}



                    {/* QUESTIONS */}

                    {screeningStarted && !screeningComplete && (

                        <div className="screening-question-card">

                            <div className="screening-top">

                                <div>

                                    <span>QUESTION</span>



                                    <strong>

                                        {currentQuestion + 1}

                                        {" / "}

                                        {questions.length}

                                    </strong>

                                </div>



                                <span>

                                    {Math.round(

                                        ((currentQuestion + 1) /

                                            questions.length) *

                                            100

                                    )}

                                    %

                                </span>

                            </div>



                            <div className="screening-progress">

                                <div

                                    style={{

                                        width: `${

                                            ((currentQuestion + 1) /

                                                questions.length) *

                                            100

                                        }%`,

                                    }}

                                />

                            </div>



                            <div className="question-content">

                                <div className="question-icon">

                                    <FaChild />

                                </div>



                                <h2>

                                    {questions[currentQuestion].question}

                                </h2>



                                <p>

                                    Select the answer that best describes

                                    your child.

                                </p>



                                <div className="answer-buttons">

                                    <button

                                        onClick={() => handleAnswer("yes")}

                                    >

                                        <FaCheckCircle />

                                        Yes / Usually

                                    </button>



                                    <button

                                        onClick={() =>

                                            handleAnswer("sometimes")

                                        }

                                    >

                                        <FaStar />

                                        Sometimes

                                    </button>



                                    <button

                                        onClick={() => handleAnswer("no")}

                                    >

                                        <FaChild />

                                        Not Yet

                                    </button>

                                </div>

                            </div>

                        </div>

                    )}



                    {/* RESULT */}

                    {screeningComplete && (

                        <div className="screening-result">

                            <div className="result-icon">

                                <FaBrain />

                            </div>



                            <div className="section-label">

                                SCREENING COMPLETE

                            </div>



                            <h2>

                                Your CareBridge Screening Result

                            </h2>



                            <div

                                className={`result-status ${

                                    getResult().className

                                }`}

                            >

                                {getResult().level}

                            </div>



                            <p className="result-description">

                                {getResult().description}

                            </p>



                            <div className="result-info-grid">

                                <div>

                                    <span>Child Age</span>

                                    <strong>{childAge} Years</strong>

                                </div>



                                <div>

                                    <span>Area Explored</span>

                                    <strong>{developmentArea}</strong>

                                </div>

                            </div>



                            <div className="result-recommendations">

                                <h3>Recommended Next Steps</h3>



                                <div>

                                    <FaCheckCircle />

                                    <span>

                                        Explore activities related to your

                                        child's development.

                                    </span>

                                </div>



                                <div>

                                    <FaCheckCircle />

                                    <span>

                                        Practice small activities regularly

                                        at home.

                                    </span>

                                </div>



                                <div>

                                    <FaCheckCircle />

                                    <span>

                                        Consider professional guidance if

                                        concerns continue.

                                    </span>

                                </div>

                            </div>



                            <div className="result-buttons">

                                <a

                                    href="#learning-categories"

                                    className="result-primary"

                                >

                                    Explore Activities

                                    <FaArrowRight />

                                </a>



                                <Link

                                    to="/therapists"

                                    className="result-secondary"

                                    onClick={(event) => {

                                        if (

                                            !requireLogin("/therapists")

                                        ) {

                                            event.preventDefault();

                                        }

                                    }}

                                >

                                    <FaUserMd />

                                    Find Therapist

                                </Link>



                                <button

                                    onClick={resetScreening}

                                    className="result-reset"

                                >

                                    <FaRedo />

                                    Try Again

                                </button>

                            </div>



                            <div className="result-disclaimer">

                                <strong>Important:</strong>

                                {" "}

                                This result is for educational guidance

                                only and is not a medical diagnosis.

                            </div>

                        </div>

                    )}

                </div>

            </section>



            {/* LEARNING CATEGORIES */}

            <section

                className="learning-categories"

                id="learning-categories"

            >

                <div className="learning-heading">

                    <div className="section-label">

                        EXPLORE LEARNING

                    </div>



                    <h2>

                        Learn Through

                        <span>Play & Practice</span>

                    </h2>



                    <p>

                        Discover learning resources designed to support

                        different areas of child development.

                    </p>

                </div>



                <div className="categories-grid">

                    {categories.map((category, index) => (

                        <div className="category-card" key={index}>

                            <div className="category-image">

                                <img

                                    src={category.image}

                                    alt={category.title}

                                    loading="lazy"

                                    onError={handleImageError}

                                />



                                <div className="category-icon">

                                    {category.icon}

                                </div>

                            </div>



                            <div className="category-content">

                                <h3>{category.title}</h3>

                                <p>{category.description}</p>



                                <button

                                    onClick={() => {

                                        if (

                                            !requireLogin(

                                                `${location.pathname}#learning-categories`

                                            )

                                        ) {

                                            return;

                                        }



                                        scrollToSection("activities-section");

                                    }}

                                >

                                    Explore

                                    <FaArrowRight />

                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            </section>



            {/* ACTIVITIES */}

            <section

                className="activities-section"

                id="activities-section"

            >

                <div className="activities-heading">

                    <div className="section-label">

                        RECOMMENDED ACTIVITIES

                    </div>



                    <h2>

                        Simple Activities,

                        <span>Meaningful Progress</span>

                    </h2>



                    <p>

                        Small learning moments every day can help

                        children build confidence and important

                        developmental skills.

                    </p>

                </div>



                <div className="activities-grid">

                    {activities.map((activity, index) => (

                        <div className="activity-card" key={index}>

                            <div className="activity-icon">

                                {activity.icon}

                            </div>



                            <span className="activity-category">

                                {activity.category}

                            </span>



                            <h3>{activity.title}</h3>

                            <p>{activity.description}</p>



                            <div className="activity-bottom">

                                <span>⏱ {activity.time}</span>

                                <FaArrowRight />

                            </div>

                        </div>

                    ))}

                </div>

            </section>



            {/* PARENT RESOURCES */}

            <section className="parent-resources">

                <div className="resource-image">

                    <img

                        src={parentLearning}

                        alt="Parent learning resources"

                        loading="lazy"

                        onError={handleImageError}

                    />

                </div>



                <div className="resource-content">

                    <div className="section-label">FOR PARENTS</div>



                    <h2>

                        Knowledge Gives

                        <span>Parents Confidence</span>

                    </h2>



                    <p>

                        Understanding child development can make

                        everyday parenting decisions easier. Explore

                        guides, activities and educational resources

                        created to help families learn together.

                    </p>



                    <div className="resource-list">

                        <div>

                            <FaCheckCircle />

                            <span>Child-development guides</span>

                        </div>



                        <div>

                            <FaCheckCircle />

                            <span>Home learning activities</span>

                        </div>



                        <div>

                            <FaCheckCircle />

                            <span>Parent education resources</span>

                        </div>



                        <div>

                            <FaCheckCircle />

                            <span>Professional support information</span>

                        </div>

                    </div>



                    <button

                        className="resource-button"

                        onClick={() => {

                            if (

                                !requireLogin(

                                    `${location.pathname}#learning-categories`

                                )

                            ) {

                                return;

                            }



                            scrollToSection("learning-categories");

                        }}

                    >

                        Explore Resources

                        <FaArrowRight />

                    </button>

                </div>

            </section>



            {/* FAQ */}

            <section className="learning-faq">

                <div className="faq-heading">

                    <div className="section-label">

                        FREQUENTLY ASKED QUESTIONS

                    </div>



                    <h2>

                        Questions About

                        <span>Learning & Screening?</span>

                    </h2>



                    <p>Everything parents need to know.</p>

                </div>



                <div className="faq-container">

                    {faqs.map((faq, index) => (

                        <div

                            className={`faq-item ${

                                openFaq === index ? "active" : ""

                            }`}

                            key={index}

                        >

                            <button

                                onClick={() =>

                                    setOpenFaq(

                                        openFaq === index ? null : index

                                    )

                                }

                                aria-expanded={openFaq === index}

                            >

                                <span>{faq.question}</span>

                                <FaChevronDown />

                            </button>



                            {openFaq === index && (

                                <div className="faq-answer">

                                    <p>{faq.answer}</p>

                                </div>

                            )}

                        </div>

                    ))}

                </div>

            </section>



            {/* CTA */}

            <section className="learning-cta">

                <div className="learning-cta-icon">

                    <FaHeart />

                </div>



                <h2>

                    Every Small Step

                    <span>Matters</span>

                </h2>



                <p>

                    Start exploring your child's learning journey

                    today with CareBridge.

                </p>



                <a

                    href="#ai-screening"

                    onClick={openScreening}

                    className="learning-cta-button"

                >

                    Start AI Screening

                    <FaArrowRight />

                </a>

            </section>



            {/* FOOTER */}

            {!embedded && <Footer />}

        </div>

    );

};



export default Learning;