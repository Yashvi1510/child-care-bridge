import React, { useState, useEffect, useRef } from "react";
import {
    FaRobot,
    FaPaperPlane,
    FaSpinner,
    FaTrashAlt,
    FaLightbulb,
    FaShieldAlt,
    FaUser,
    FaInfoCircle,
    FaRedoAlt,
} from "react-icons/fa";
import api from "../../services/api";
import BackButton from "../../components/BackButton/BackButton";
import logo from "../../assets/images/child-care-bridge-logo.png";
import "./ParentChatbot.css";

const STARTER_PROMPTS = [
    "How do I add my child and record developmental milestones?",
    "How can I book an appointment with a verified therapist?",
    "What home activities support speech and communication development?",
    "How do I prepare for an AI educational screening?",
    "Where can I find suitable sensory and therapy aids?",
];

const ParentChatbot = ({ isFloating = false, onClose = null }) => {
    const [messages, setMessages] = useState([
        {
            id: "welcome-1",
            role: "assistant",
            content:
                "Hello! I am your **CareBridge AI Assistant** 👋\n\nI am here to guide you with child development questions, home activities, navigating verified doctors & therapists, understanding progress milestones, and finding inclusive resources.\n\n*How can I help you and your child today?*",
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, loading]);

    const handleSend = async (messageText) => {
        const text = (messageText || input).trim();
        if (!text || loading) return;

        const userMsg = {
            id: `user-${Date.now()}`,
            role: "user",
            content: text,
            time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };

        const updatedMessages = [...messages, userMsg];
        setMessages(updatedMessages);
        setInput("");
        setError("");
        setLoading(true);

        try {
            // Send conversation history to backend Gemini endpoint
            const history = updatedMessages
                .filter((m) => m.id !== "welcome-1")
                .map((m) => ({
                    role: m.role,
                    content: m.content,
                }));

            const response = await api.post("/chat", {
                message: text,
                conversationHistory: history,
            });

            if (response.data && response.data.success) {
                const aiMsg = {
                    id: `ai-${Date.now()}`,
                    role: "assistant",
                    content: response.data.reply,
                    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                };
                setMessages((prev) => [...prev, aiMsg]);
            } else {
                throw new Error(response.data?.message || "Failed to receive AI response.");
            }
        } catch (err) {
            console.error("Chat error:", err);
            setError(
                err.response?.data?.message ||
                err.message ||
                "CareBridge AI Assistant is temporarily unavailable. Please retry in a moment."
            );
        } finally {
            setLoading(false);
            if (!isFloating) {
                inputRef.current?.focus();
            }
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleClearChat = () => {
        if (window.confirm("Start a new conversation with CareBridge AI Assistant?")) {
            setMessages([
                {
                    id: "welcome-1",
                    role: "assistant",
                    content:
                        "Hello! I am your **CareBridge AI Assistant** 👋\n\nI am here to guide you with child development questions, home activities, navigating verified doctors & therapists, understanding progress milestones, and finding inclusive resources.\n\n*How can I help you and your child today?*",
                    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                },
            ]);
            setError("");
        }
    };

    return (
        <div className={`carebridge-chatbot-container ${isFloating ? "floating-mode" : "fullpage-mode"}`}>
            {!isFloating && (
                <div className="chatbot-top-bar">
                    <BackButton fallbackPath="/parent-dashboard" label="Back to Dashboard" />
                </div>
            )}

            {/* Chatbot Card */}
            <div className="chatbot-card">
                {/* Header */}
                <div className="chatbot-header">
                    <div className="chatbot-brand-wrap">
                        <div className="chatbot-logo-badge">
                            <img src={logo} alt="CareBridge AI" className="chatbot-logo-img" />
                        </div>
                        <div className="chatbot-brand-info">
                            <h3>CareBridge AI Assistant</h3>
                            <span className="chatbot-status-online">
                                <span className="online-pulse"></span>
                                Child Development & Inclusive Care AI Guide
                            </span>
                        </div>
                    </div>

                    <div className="chatbot-header-actions">
                        <button
                            type="button"
                            className="btn-chat-action"
                            onClick={handleClearChat}
                            title="New Conversation"
                        >
                            <FaTrashAlt />
                            {!isFloating && <span>New Chat</span>}
                        </button>
                        {isFloating && onClose && (
                            <button
                                type="button"
                                className="btn-chat-close"
                                onClick={onClose}
                                aria-label="Close Assistant"
                            >
                                ✕
                            </button>
                        )}
                    </div>
                </div>

                {/* Educational Disclaimer Banner */}
                <div className="chatbot-disclaimer-banner">
                    <FaShieldAlt className="disclaimer-shield-icon" />
                    <span>
                        <strong>Educational Guidance Only:</strong> CareBridge AI Assistant does not diagnose medical conditions or substitute professional medical advice. Always consult verified healthcare practitioners.
                    </span>
                </div>

                {/* Chat Messages Scroll Area */}
                <div className="chatbot-messages-area">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`chat-bubble-row ${msg.role === "user" ? "row-user" : "row-assistant"}`}
                        >
                            <div className="chat-avatar-ring">
                                {msg.role === "user" ? (
                                    <FaUser className="user-avatar-ico" />
                                ) : (
                                    <FaRobot className="bot-avatar-ico" />
                                )}
                            </div>

                            <div className="chat-bubble-content">
                                <div className="chat-bubble-sender">
                                    {msg.role === "user" ? "You" : "CareBridge AI"}
                                    <span className="chat-msg-time">{msg.time}</span>
                                </div>
                                <div className="chat-bubble-text">
                                    {msg.content.split("\n\n").map((para, i) => (
                                        <p key={i}>
                                            {para.split("\n").map((line, j) => (
                                                <React.Fragment key={j}>
                                                    {line}
                                                    {j < para.split("\n").length - 1 && <br />}
                                                </React.Fragment>
                                            ))}
                                        </p>
                                    ))}
                                </div>
                            </div>
                        </div>
                    ))}

                    {loading && (
                        <div className="chat-bubble-row row-assistant">
                            <div className="chat-avatar-ring">
                                <FaRobot className="bot-avatar-ico" />
                            </div>
                            <div className="chat-bubble-content">
                                <div className="chat-loading-dots">
                                    <FaSpinner className="spin" />
                                    <span>CareBridge AI is thinking...</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="chat-error-card">
                            <FaInfoCircle />
                            <span>{error}</span>
                            <button
                                type="button"
                                className="btn-retry-chat"
                                onClick={() => handleSend(messages[messages.length - 1]?.content)}
                            >
                                <FaRedoAlt /> Retry
                            </button>
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Starter Prompts (if only welcome message) */}
                {messages.length <= 1 && (
                    <div className="chatbot-starter-prompts">
                        <div className="starter-prompts-label">
                            <FaLightbulb />
                            <span>Suggested topics to get started:</span>
                        </div>
                        <div className="starter-prompts-grid">
                            {STARTER_PROMPTS.map((prompt, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    className="starter-prompt-btn"
                                    onClick={() => handleSend(prompt)}
                                >
                                    {prompt}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Input Form */}
                <div className="chatbot-input-area">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            handleSend();
                        }}
                        className="chatbot-form"
                    >
                        <textarea
                            ref={inputRef}
                            rows={1}
                            placeholder="Ask about child development, therapy, milestones, or CareBridge features..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            disabled={loading}
                            maxLength={1000}
                        />
                        <button
                            type="submit"
                            className="btn-send-message"
                            disabled={loading || !input.trim()}
                            aria-label="Send message"
                        >
                            {loading ? <FaSpinner className="spin" /> : <FaPaperPlane />}
                        </button>
                    </form>
                    <div className="chatbot-input-subtext">
                        <span>Powered by CareBridge AI • Supports English, Hindi (हिन्दी) & Gujarati (ગુજરાતી)</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ParentChatbot;
