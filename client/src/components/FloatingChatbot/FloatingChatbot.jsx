import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import { FaRobot, FaTimes, FaComments } from "react-icons/fa";
import ParentChatbot from "../../pages/ParentDashboard/ParentChatbot";
import "./FloatingChatbot.css";

const FloatingChatbot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const location = useLocation();

    // Do not show floating button if user is already inside dashboard dedicated chatbot page
    if (location.pathname.startsWith("/parent-dashboard/chatbot")) {
        return null;
    }

    return (
        <aside className="carebridge-floating-widget" aria-label="CareBridge AI Assistant">
            {isOpen && (
                <div className="floating-chatbot-overlay-panel">
                    <ParentChatbot isFloating={true} onClose={() => setIsOpen(false)} />
                </div>
            )}

            <button
                type="button"
                className={`floating-chatbot-toggle-btn ${isOpen ? "active" : ""}`}
                onClick={() => setIsOpen((prev) => !prev)}
                title={isOpen ? "Close CareBridge Assistant" : "Ask CareBridge AI Assistant"}
                aria-label={isOpen ? "Close CareBridge Assistant" : "Open CareBridge AI Assistant"}
            >
                {isOpen ? (
                    <FaTimes className="toggle-icon close-icon" />
                ) : (
                    <div className="toggle-icon-wrap">
                        <FaRobot className="toggle-icon bot-icon" />
                        <span className="floating-badge-ping" />
                    </div>
                )}
                {!isOpen && <span className="floating-cta-text">Ask AI</span>}
            </button>
        </aside>
    );
};

export default FloatingChatbot;
