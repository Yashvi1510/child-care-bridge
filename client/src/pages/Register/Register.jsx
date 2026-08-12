import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import api from "../../services/api";

import {
    FaEye,
    FaEyeSlash,
    FaCheckCircle,
    FaArrowRight,
    FaHeart,
    FaUser,
    FaEnvelope,
    FaPhone,
    FaLock,
    FaUserTag,
    FaShieldAlt,
} from "react-icons/fa";

import "./Register.css";


const Register = () => {

    const navigate = useNavigate();


    // =========================================================
    // FORM STATE
    // =========================================================

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        mobile: "",
        password: "",
        confirmPassword: "",
        role: "parent",
        language: "en",
        specialization: "",
        verificationDocument: "",
    });

    // =========================================================
    // UI STATE
    // =========================================================

    const [showPassword, setShowPassword] = useState(false);

    const [showConfirmPassword, setShowConfirmPassword] =
        useState(false);

    const [agreeTerms, setAgreeTerms] =
        useState(false);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [success, setSuccess] =
        useState("");

    // Track if the email already exists
    const [emailExists, setEmailExists] =
        useState(false);

    const [emailCheckLoading, setEmailCheckLoading] =
        useState(false);


    // =========================================================
    // HANDLE INPUT CHANGE
    // =========================================================

    const handleChange = (e) => {

        const {
            name,
            value,
        } = e.target;


        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }));


        // Remove previous error
        setError("");

        // Reset email check when user types in email field
        if (name === "email") {
            setEmailExists(false);
        }

    };


    // =========================================================
    // CHECK EMAIL AVAILABILITY ON BLUR
    // =========================================================

    const handleEmailBlur = async () => {

        const email = formData.email.trim().toLowerCase();

        // Basic format check before making API call
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email || !emailRegex.test(email)) {
            return;
        }

        setEmailCheckLoading(true);

        try {

            const response = await api.get(
                `/auth/check-email?email=${encodeURIComponent(email)}`
            );

            if (!response.data.available) {
                setEmailExists(true);
                setError(
                    "An account with this email already exists. Please log in or use a different email."
                );
            } else {
                setEmailExists(false);
            }

        } catch (err) {
            // Silently ignore network errors during pre-check
            console.error("Email check error:", err);
        } finally {
            setEmailCheckLoading(false);
        }

    };



    // =========================================================
    // HANDLE TERMS CHECKBOX
    // =========================================================

    const handleTermsChange = (e) => {

        setAgreeTerms(
            e.target.checked
        );

        setError("");

    };


    // =========================================================
    // FORM VALIDATION
    // =========================================================

    const validateForm = () => {

        const {
            name,
            email,
            mobile,
            password,
            confirmPassword,
        } = formData;


        // -----------------------------------------------------
        // NAME
        // -----------------------------------------------------

        if (!name.trim()) {

            setError(
                "Please enter your full name."
            );

            return false;
        }


        if (name.trim().length < 2) {

            setError(
                "Name must contain at least 2 characters."
            );

            return false;
        }


        // -----------------------------------------------------
        // EMAIL
        // -----------------------------------------------------

        if (!email.trim()) {

            setError(
                "Please enter your email address."
            );

            return false;
        }


        const emailRegex =
            /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


        if (
            !emailRegex.test(
                email.trim()
            )
        ) {

            setError(
                "Please enter a valid email address."
            );

            return false;
        }


        // -----------------------------------------------------
        // MOBILE
        // -----------------------------------------------------

        if (!mobile.trim()) {

            setError(
                "Please enter your mobile number."
            );

            return false;
        }


        const mobileRegex =
            /^[0-9]{10}$/;


        if (
            !mobileRegex.test(
                mobile.trim()
            )
        ) {

            setError(
                "Please enter a valid 10-digit mobile number."
            );

            return false;
        }


        // -----------------------------------------------------
        // PASSWORD
        // -----------------------------------------------------

        if (!password) {

            setError(
                "Please enter a password."
            );

            return false;
        }


        // Backend requires minimum 8 characters
        if (password.length < 8) {

            setError(
                "Password must contain at least 8 characters."
            );

            return false;
        }


        // -----------------------------------------------------
        // CONFIRM PASSWORD
        // -----------------------------------------------------

        if (!confirmPassword) {

            setError(
                "Please confirm your password."
            );

            return false;
        }


        if (
            password !== confirmPassword
        ) {

            setError(
                "Passwords do not match."
            );

            return false;
        }


        // -----------------------------------------------------
        // TERMS
        // -----------------------------------------------------

        if (!agreeTerms) {

            setError(
                "Please agree to the Terms & Conditions and Privacy Policy."
            );

            return false;
        }


        return true;

    };


    // =========================================================
    // SUBMIT REGISTER FORM
    // =========================================================

    const handleSubmit = async (e) => {

        e.preventDefault();


        // Clear old messages
        setError("");
        setSuccess("");


        // Validate form
        const isValid =
            validateForm();


        if (!isValid) {
            return;
        }


        // Start loading
        setLoading(true);


        try {

            // =================================================
            // SEND DATA TO BACKEND
            // =================================================

            const response = await api.post(
                "/auth/register",
                {
                    name:
                        formData.name.trim(),

                    email:
                        formData.email
                            .trim()
                            .toLowerCase(),

                    password:
                        formData.password,

                    // Frontend uses mobile
                    // Backend expects phone
                    phone:
                        formData.mobile.trim(),

                    role:
                        formData.role,

                    language:
                        formData.language,

                    specialization:
                        formData.specialization.trim(),

                    verificationDocument:
                        formData.verificationDocument.trim(),
                }
            );

            console.log(
                "Registration response:",
                response.data
            );


            // =================================================
            // CHECK SUCCESS
            // =================================================

            if (
                response.data.success
            ) {

                // =============================================
                // SAVE JWT TOKEN
                // =============================================

                if (
                    response.data.token
                ) {

                    localStorage.setItem(
                        "ccb_token",
                        response.data.token
                    );

                }


                // =============================================
                // SAVE USER INFORMATION
                // =============================================

                if (
                    response.data.user
                ) {

                    localStorage.setItem(
                        "ccb_user",
                        JSON.stringify(
                            response.data.user
                        )
                    );

                }


                // =============================================
                // SUCCESS MESSAGE
                // =============================================

                setSuccess(
                    "Registration successful! Redirecting to login..."
                );


                // =============================================
                // CLEAR FORM
                // =============================================

                setFormData({
                    name: "",
                    email: "",
                    mobile: "",
                    password: "",
                    confirmPassword: "",
                    role: "parent",
                });


                setAgreeTerms(false);


                // =============================================
                // REDIRECT TO LOGIN
                // =============================================

                setTimeout(() => {

                    navigate("/login");

                }, 1500);

            }

        }

        catch (error) {

            console.error(
                "Registration error:",
                error
            );


            console.error(
                "Server response:",
                error.response?.data
            );


            // =================================================
            // SERVER RETURNED AN ERROR
            // =================================================

            if (
                error.response
            ) {

                setError(
                    error.response.data?.message ||
                    "Registration failed. Please try again."
                );

            }


            // =================================================
            // SERVER DID NOT RESPOND
            // =================================================

            else if (
                error.request
            ) {

                setError(
                    "Unable to connect to the server. Please make sure your Node.js backend is running."
                );

            }


            // =================================================
            // OTHER ERROR
            // =================================================

            else {

                setError(
                    "Something went wrong. Please try again."
                );

            }

        }

        finally {

            setLoading(false);

        }

    };


    // =========================================================
    // JSX
    // =========================================================

    return (

        <div className="register-page">


            {/* =================================================
                BACKGROUND
            ================================================= */}

            <div className="register-background"></div>

            <div className="register-overlay"></div>


            {/* =================================================
                MAIN CONTAINER
            ================================================= */}

            <div className="register-container">


                {/* =================================================
                    LEFT SIDE
                ================================================= */}

                <section className="register-left">

                    <div className="register-left-overlay"></div>


                    <div className="register-left-content">


                        {/* =================================================
                            BRAND
                        ================================================= */}

                        <Link
                            to="/"
                            className="register-brand"
                        >

                            <div className="brand-logo">

                                <FaHeart />

                            </div>


                            <div>

                                <h2>
                                    CareBridge
                                </h2>

                                <span>
                                    AI-Powered Child Development
                                </span>

                            </div>

                        </Link>


                        {/* =================================================
                            HERO CONTENT
                        ================================================= */}

                        <div className="register-hero-content">

                            <span className="hero-label">
                                WELCOME TO CAREBRIDGE
                            </span>


                            <h1>

                                Supporting Your

                                <br />

                                Child's

                                <span>
                                    {" "}Bright Future.
                                </span>

                            </h1>


                            <p>

                                Join CareBridge and get
                                personalized guidance,
                                trusted therapists,
                                learning resources, and
                                developmental support
                                for your child.

                            </p>


                            {/* =================================================
                                BENEFITS
                            ================================================= */}

                            <div className="register-benefits">


                                {/* BENEFIT 1 */}

                                <div className="register-benefit">

                                    <div className="benefit-icon">

                                        <FaCheckCircle />

                                    </div>


                                    <div>

                                        <h3>
                                            Personalized Support
                                        </h3>

                                        <p>
                                            Guidance designed
                                            around your child's
                                            needs.
                                        </p>

                                    </div>

                                </div>


                                {/* BENEFIT 2 */}

                                <div className="register-benefit">

                                    <div className="benefit-icon">

                                        <FaCheckCircle />

                                    </div>


                                    <div>

                                        <h3>
                                            Trusted Professionals
                                        </h3>

                                        <p>
                                            Connect with qualified
                                            child therapists.
                                        </p>

                                    </div>

                                </div>


                                {/* BENEFIT 3 */}

                                <div className="register-benefit">

                                    <div className="benefit-icon">

                                        <FaCheckCircle />

                                    </div>


                                    <div>

                                        <h3>
                                            AI-Powered Insights
                                        </h3>

                                        <p>
                                            Understand your
                                            child's development
                                            better.
                                        </p>

                                    </div>

                                </div>

                            </div>

                        </div>


                        {/* =================================================
                            LEFT FOOTER
                        ================================================= */}

                        <div className="register-left-footer">

                            <span>
                                ❤️ Built with care for
                                every child and family.
                            </span>

                        </div>


                    </div>

                </section>


                {/* =================================================
                    RIGHT SIDE
                ================================================= */}

                <section className="register-right">

                    <div className="register-card">


                        {/* =================================================
                            CARD LOGO
                        ================================================= */}

                        <div className="register-card-logo">

                            <div className="card-logo-icon">

                                <FaHeart />

                            </div>

                        </div>


                        {/* =================================================
                            HEADING
                        ================================================= */}

                        <h1>
                            Create Your Account
                        </h1>


                        <p className="register-subtitle">

                            Start your child's journey
                            with CareBridge

                        </p>


                        {/* =================================================
                            ERROR MESSAGE
                        ================================================= */}

                        {error && (

                            <div className="register-message error-message">

                                <span>{error}</span>
                                {error.toLowerCase().includes("already exists") && (
                                    <span>
                                        {" "}
                                        <Link
                                            to="/login"
                                            style={{
                                                fontWeight: 600,
                                                textDecoration: "underline",
                                                color: "inherit",
                                                marginLeft: "6px",
                                            }}
                                        >
                                            Log in here
                                        </Link>
                                    </span>
                                )}

                            </div>

                        )}


                        {/* =================================================
                            SUCCESS MESSAGE
                        ================================================= */}

                        {success && (

                            <div className="register-message success-message">

                                {success}

                            </div>

                        )}


                        {/* =================================================
                            FORM
                        ================================================= */}

                        <form
                            onSubmit={handleSubmit}
                            className="register-form"
                        >


                            {/* =================================================
                                FULL NAME
                            ================================================= */}

                            <div className="register-input-group">

                                <label htmlFor="name">
                                    Full Name
                                </label>


                                <div className="input-wrapper">

                                    <FaUser
                                        className="input-icon"
                                    />


                                    <input
                                        id="name"
                                        type="text"
                                        name="name"
                                        placeholder="Enter your full name"
                                        value={
                                            formData.name
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        autoComplete="name"
                                        required
                                    />

                                </div>

                            </div>


                            {/* =================================================
                                EMAIL
                            ================================================= */}

                            <div className="register-input-group">

                                <label htmlFor="email">
                                    Email Address
                                </label>


                                <div className="input-wrapper">

                                    <FaEnvelope
                                        className="input-icon"
                                    />


                                    <input
                                        id="email"
                                        type="email"
                                        name="email"
                                        placeholder="Enter your email"
                                        value={
                                            formData.email
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        onBlur={handleEmailBlur}
                                        autoComplete="email"
                                        required
                                        style={
                                            emailExists
                                                ? { borderColor: "#c24141" }
                                                : {}
                                        }
                                    />

                                </div>

                                {emailCheckLoading && (
                                    <small style={{ color: "#888", marginTop: "4px", display: "block" }}>
                                        Checking email...
                                    </small>
                                )}

                                {emailExists && !emailCheckLoading && (
                                    <small style={{ color: "#c24141", marginTop: "4px", display: "block" }}>
                                        This email is already registered.{" "}
                                        <Link
                                            to="/login"
                                            style={{ color: "#c24141", fontWeight: 600, textDecoration: "underline" }}
                                        >
                                            Log in here
                                        </Link>
                                    </small>
                                )}

                            </div>


                            {/* =================================================
                                MOBILE
                            ================================================= */}

                            <div className="register-input-group">

                                <label htmlFor="mobile">
                                    Mobile Number
                                </label>


                                <div className="input-wrapper">

                                    <FaPhone
                                        className="input-icon"
                                    />


                                    <input
                                        id="mobile"
                                        type="tel"
                                        name="mobile"
                                        placeholder="Enter 10-digit mobile number"
                                        value={
                                            formData.mobile
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        maxLength="10"
                                        inputMode="numeric"
                                        autoComplete="tel"
                                        required
                                    />

                                </div>

                            </div>


                            {/* =================================================
                                ROLE
                            ================================================= */}



                            <div className="register-input-group">

                                <label htmlFor="role">
                                    I am a
                                </label>

                                <div className="input-wrapper">

                                    <FaUserTag
                                        className="input-icon"
                                    />

                                    <select
                                        id="role"
                                        name="role"
                                        value={formData.role}
                                        onChange={handleChange}
                                        required
                                    >

                                        <option value="parent">
                                            Parent
                                        </option>

                                        <option value="therapist">
                                            Therapist
                                        </option>

                                        <option value="doctor">
                                            Doctor
                                        </option>

                                    </select>

                                </div>

                            </div>


                            {/* =================================================
    PREFERRED LANGUAGE
================================================= */}

                            <div className="register-input-group">

                                <label htmlFor="language">
                                    Preferred Language
                                </label>

                                <div className="input-wrapper">

                                    <FaUserTag
                                        className="input-icon"
                                    />

                                    <select
                                        id="language"
                                        name="language"
                                        value={formData.language}
                                        onChange={handleChange}
                                        required
                                    >

                                        <option value="en">
                                            English
                                        </option>

                                        <option value="hi">
                                            Hindi
                                        </option>

                                        <option value="gu">
                                            Gujarati
                                        </option>

                                    </select>

                                </div>

                            </div>


                            {/* =================================================
    THERAPIST / DOCTOR PROFESSIONAL FIELDS
================================================= */}

                            {(
                                formData.role === "therapist" ||
                                formData.role === "doctor"
                            ) && (

                                    <>

                                        {/* =============================================
            SPECIALIZATION
        ============================================= */}

                                        <div className="register-input-group">

                                            <label htmlFor="specialization">
                                                Specialization
                                            </label>

                                            <div className="input-wrapper">

                                                <FaUserTag
                                                    className="input-icon"
                                                />

                                                <input
                                                    id="specialization"
                                                    type="text"
                                                    name="specialization"
                                                    placeholder={
                                                        formData.role === "therapist"
                                                            ? "e.g. Speech Therapy"
                                                            : "e.g. Pediatrician"
                                                    }
                                                    value={
                                                        formData.specialization
                                                    }
                                                    onChange={
                                                        handleChange
                                                    }
                                                    required
                                                />

                                            </div>

                                        </div>


                                        {/* =============================================
            VERIFICATION DOCUMENT
        ============================================= */}

                                        <div className="register-input-group">

                                            <label htmlFor="verificationDocument">
                                                Verification Document
                                            </label>

                                            <div className="input-wrapper">

                                                <FaShieldAlt
                                                    className="input-icon"
                                                />

                                                <input
                                                    id="verificationDocument"
                                                    type="text"
                                                    name="verificationDocument"
                                                    placeholder="Enter document name or document reference"
                                                    value={
                                                        formData.verificationDocument
                                                    }
                                                    onChange={
                                                        handleChange
                                                    }
                                                    required
                                                />

                                            </div>

                                        </div>

                                    </>

                                )}
                            {/* =================================================
                                PASSWORD
                            ================================================= */}

                            <div className="register-input-group">

                                <label htmlFor="password">
                                    Password
                                </label>


                                <div className="password-wrapper">

                                    <FaLock
                                        className="input-icon"
                                    />


                                    <input
                                        id="password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        name="password"
                                        placeholder="Create a password"
                                        value={
                                            formData.password
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        autoComplete="new-password"
                                        required
                                    />


                                    <button
                                        type="button"
                                        className="show-password"
                                        onClick={() =>
                                            setShowPassword(
                                                !showPassword
                                            )
                                        }
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >

                                        {showPassword ? (

                                            <FaEyeSlash />

                                        ) : (

                                            <FaEye />

                                        )}

                                    </button>

                                </div>


                                <small className="password-hint">

                                    Password must contain
                                    at least 8 characters.

                                </small>

                            </div>


                            {/* =================================================
                                CONFIRM PASSWORD
                            ================================================= */}

                            <div className="register-input-group">

                                <label htmlFor="confirmPassword">
                                    Confirm Password
                                </label>


                                <div className="password-wrapper">

                                    <FaLock
                                        className="input-icon"
                                    />


                                    <input
                                        id="confirmPassword"
                                        type={
                                            showConfirmPassword
                                                ? "text"
                                                : "password"
                                        }
                                        name="confirmPassword"
                                        placeholder="Confirm your password"
                                        value={
                                            formData.confirmPassword
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        autoComplete="new-password"
                                        required
                                    />


                                    <button
                                        type="button"
                                        className="show-password"
                                        onClick={() =>
                                            setShowConfirmPassword(
                                                !showConfirmPassword
                                            )
                                        }
                                        aria-label={
                                            showConfirmPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                    >

                                        {showConfirmPassword ? (

                                            <FaEyeSlash />

                                        ) : (

                                            <FaEye />

                                        )}

                                    </button>

                                </div>

                            </div>


                            {/* =================================================
                                TERMS
                            ================================================= */}

                            <div className="register-terms">

                                <label>

                                    <input
                                        type="checkbox"
                                        checked={
                                            agreeTerms
                                        }
                                        onChange={
                                            handleTermsChange
                                        }
                                    />


                                    <span>

                                        I agree to the{" "}

                                        <Link to="/terms">
                                            Terms & Conditions
                                        </Link>

                                        {" "}and{" "}

                                        <Link to="/privacy">
                                            Privacy Policy
                                        </Link>

                                        .

                                    </span>

                                </label>

                            </div>


                            {/* =================================================
                                REGISTER BUTTON
                            ================================================= */}

                            <button
                                type="submit"
                                className="register-button"
                                disabled={loading || emailExists || emailCheckLoading}
                            >

                                {loading ? (

                                    <>

                                        <span className="button-spinner"></span>

                                        Creating Account...

                                    </>

                                ) : (

                                    <>

                                        <span>
                                            Create Account
                                        </span>

                                        <FaArrowRight />

                                    </>

                                )}

                            </button>


                        </form>


                        {/* =================================================
                            LOGIN LINK
                        ================================================= */}

                        <p className="register-login-text">

                            Already have an account?

                            {" "}

                            <Link to="/login">
                                Login
                            </Link>

                        </p>


                        {/* =================================================
                            SECURITY
                        ================================================= */}

                        <div className="register-security">

                            <FaShieldAlt />

                            <span>

                                Your information is securely
                                protected.

                            </span>

                        </div>


                        {/* =================================================
                            BACK HOME
                        ================================================= */}

                        <Link
                            to="/"
                            className="register-back-home"
                        >

                            ← Back to Home

                        </Link>


                    </div>

                </section>


            </div>

        </div>

    );

};


export default Register;