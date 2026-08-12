import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";

import api from "../../services/api";

import "./Login.css";
import loginImage from "../../assets/images/login_img.jpg";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    setError("");

    // ============================================
    // BASIC VALIDATION
    // ============================================

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);

    try {
      // ============================================
      // LOGIN API
      // ============================================

      const response = await api.post("/auth/login", {
        email: email.trim().toLowerCase(),
        password: password,
      });

      console.log("=================================");
      console.log("LOGIN RESPONSE");
      console.log(response.data);
      console.log("=================================");

      const data = response.data;

      // ============================================
      // CHECK LOGIN SUCCESS
      // ============================================

if (data.success === false) {
  setError(
    data.message ||
    "Invalid email or password."
  );
  return;
}

      // ============================================
      // SAVE JWT TOKEN
      // ============================================

      if (data.token) {
        localStorage.setItem(
          "ccb_token",
          data.token
        );
      }

      // ============================================
      // GET USER
      // ============================================

      const user = data.user;

      console.log("LOGIN USER:", user);

      if (!user) {
        setError(
          "Login successful, but user information was not returned by the server."
        );
        return;
      }

      // ============================================
      // GET ROLE
      // ============================================

      const role = String(
        user.role || ""
      )
        .trim()
        .toLowerCase();

      console.log(
        "LOGIN USER ROLE:",
        role
      );

      // ============================================
      // SAVE USER
      // ============================================

      const loggedInUser = {
        ...user,
        role: role,
      };

      localStorage.setItem(
        "ccb_user",
        JSON.stringify(loggedInUser)
      );

      // ============================================
      // ROLE-BASED REDIRECT WITH INTENDED DESTINATION SUPPORT
      // ============================================
      const intendedDestination = location.state?.from;

      switch (role) {
        case "parent":
          if (
            intendedDestination &&
            typeof intendedDestination === "string" &&
            intendedDestination.startsWith("/") &&
            intendedDestination !== "/login"
          ) {
            navigate(intendedDestination, { replace: true });
          } else {
            navigate("/", { replace: true });
          }
          break;

        case "therapist":
          navigate("/therapist-dashboard", { replace: true });
          break;

        case "doctor":
          navigate("/doctor-dashboard", { replace: true });
          break;

        case "admin":
          navigate("/admin-dashboard", { replace: true });
          break;

        default:
          console.error(
            "UNKNOWN USER ROLE:",
            role
          );

          console.error(
            "FULL USER OBJECT:",
            user
          );

          setError(
            `Login successful, but the user role "${role || "missing"}" is not configured.`
          );
      }

    } catch (error) {
      console.error(
        "LOGIN ERROR:",
        error
      );

      console.error(
        "SERVER RESPONSE:",
        error.response?.data
      );

      // ============================================
      // AXIOS ERROR
      // ============================================

      if (error.response) {
        setError(
          error.response.data?.message ||
          "Invalid email or password."
        );

      } else if (error.request) {
        setError(
          "Unable to connect to server. Please make sure your backend is running on port 5000."
        );

      } else {
        setError(
          "Something went wrong. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="login-page"
      style={{
        backgroundImage: `linear-gradient(
          90deg,
          rgba(255, 255, 255, 0.02) 0%,
          rgba(255, 255, 255, 0.04) 30%,
          rgba(255, 255, 255, 0.35) 55%,
          rgba(255, 255, 255, 0.94) 100%
        ), url(${loginImage})`,
      }}
    >
      {/* ==========================================
          LOGIN CARD
      =========================================== */}

      <div className="login-card">

        {/* HEADER */}

        <div className="login-header">

          <div className="login-logo-circle">
            +
          </div>

          <h1>
            Welcome Back
          </h1>

          <p>
            Login to CareBridge AI
          </p>

        </div>

        {/* REDIRECT INFO MESSAGE */}
        {location.state?.message && !error && (
          <div
            style={{
              color: "#0369a1",
              background: "#e0f2fe",
              border: "1px solid #bae6fd",
              padding: "10px 14px",
              borderRadius: "8px",
              marginBottom: "15px",
              textAlign: "center",
              fontSize: "13.5px",
              fontWeight: 500,
            }}
          >
            {location.state.message}
          </div>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <div
            style={{
              color: "#d32f2f",
              background: "#ffe8e8",
              padding: "10px",
              borderRadius: "8px",
              marginBottom: "15px",
              textAlign: "center",
              fontSize: "14px",
            }}
          >
            {error}
          </div>
        )}

        {/* FORM */}

        <form onSubmit={handleLogin}>

          {/* EMAIL */}

          <div className="form-group">

            <label htmlFor="email">
              Email Address
            </label>

            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                setError("");
              }}
              autoComplete="email"
              required
            />

          </div>

          {/* PASSWORD */}

          <div className="form-group">

            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError("");
              }}
              autoComplete="current-password"
              required
            />

          </div>

          {/* LOGIN OPTIONS */}

          <div className="login-options">

            <label className="remember">

              <input
                type="checkbox"
              />

              <span>
                Remember me
              </span>

            </label>

            <Link to="/forgot-password">
              Forgot Password?
            </Link>

          </div>

          {/* LOGIN BUTTON */}

          <button
            type="submit"
            className="login-btn"
            disabled={loading}
          >
            {loading
              ? "Logging in..."
              : "Login"}
          </button>

        </form>

        {/* SIGN UP */}

        <div className="signup-text">

          <span>
            Don't have an account?
          </span>

          <Link to="/register">
            Create Account
          </Link>

        </div>

        {/* BACK HOME */}

        <Link
          to="/"
          className="back-home"
        >
          ← Back to Home
        </Link>

      </div>

    </div>
  );
}

export default Login;