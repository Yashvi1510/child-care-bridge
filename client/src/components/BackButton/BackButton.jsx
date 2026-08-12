import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { FaArrowLeft } from "react-icons/fa";
import "./BackButton.css";

const BackButton = ({
    fallbackPath = "/parent-dashboard",
    label = "Back",
    className = "",
    style = {},
}) => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleClick = (e) => {
        e.preventDefault();
        e.stopPropagation();

        // Check if browser history has a sensible previous state
        if (window.history.state && window.history.state.idx > 0) {
            navigate(-1);
        } else {
            navigate(fallbackPath);
        }
    };

    return (
        <button
            type="button"
            className={`carebridge-back-btn ${className}`}
            onClick={handleClick}
            style={style}
            aria-label={label}
        >
            <FaArrowLeft className="back-btn-icon" />
            <span>{label}</span>
        </button>
    );
};

export default BackButton;
