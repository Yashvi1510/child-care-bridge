import React, { useEffect, useState } from "react";

import {
    FaChild,
    FaCalendarAlt,
    FaClock,
    FaCheck,
    FaTimes,
    FaUser,
    FaEnvelope,
} from "react-icons/fa";

import api from "../../services/api";

import "./TherapyRequests.css";

const TherapyRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const fetchRequests = async () => {
        try {
            setLoading(true);

            const response = await api.get(
                "/therapy-requests/therapist"
            );

            setRequests(response.data.requests || []);
        } catch (error) {
            console.error(error);

            setMessage(
                error.response?.data?.message ||
                "Unable to load therapy requests"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const acceptRequest = async (id) => {
        try {
            await api.put(
                `/therapy-requests/${id}/accept`,
                {
                    therapistMessage:
                        "Your therapy request has been accepted. We look forward to supporting your child.",
                }
            );

            setMessage("Therapy request accepted.");

            fetchRequests();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to accept request"
            );
        }
    };

    const rejectRequest = async (id) => {
        const reason = window.prompt(
            "Enter reason for rejecting this request:"
        );

        if (reason === null) return;

        try {
            await api.put(
                `/therapy-requests/${id}/reject`,
                {
                    therapistMessage:
                        reason ||
                        "Therapy request could not be accepted.",
                }
            );

            setMessage("Therapy request rejected.");

            fetchRequests();
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to reject request"
            );
        }
    };

    return (
        <div className="therapy-requests-page">

            <div className="requests-header">

                <div>
                    <span>THERAPIST MANAGEMENT</span>

                    <h1>Therapy Requests</h1>

                    <p>
                        Parents who have requested therapy
                        services from you.
                    </p>
                </div>

            </div>

            {message && (
                <div className="request-message">
                    {message}
                </div>
            )}

            {loading ? (
                <div className="requests-empty">
                    Loading requests...
                </div>
            ) : requests.length === 0 ? (
                <div className="requests-empty">
                    <FaChild />

                    <h2>
                        No therapy requests yet
                    </h2>

                    <p>
                        New requests from parents will
                        appear here.
                    </p>
                </div>
            ) : (
                <div className="requests-list">

                    {requests.map((request) => (
                        <div
                            className="request-card"
                            key={request._id}
                        >

                            <div className="request-card-header">

                                <div>
                                    <span className="request-therapy">
                                        {request.therapy?.name}
                                    </span>

                                    <h2>
                                        {request.child?.name ||
                                            "Child"}
                                    </h2>
                                </div>

                                <span
                                    className={`request-status ${request.status}`}
                                >
                                    {request.status}
                                </span>

                            </div>

                            <div className="request-grid">

                                <div className="request-detail">
                                    <FaUser />

                                    <div>
                                        <span>
                                            Parent
                                        </span>

                                        <strong>
                                            {
                                                request.parent
                                                    ?.name
                                            }
                                        </strong>
                                    </div>
                                </div>

                                <div className="request-detail">
                                    <FaEnvelope />

                                    <div>
                                        <span>
                                            Parent Email
                                        </span>

                                        <strong>
                                            {
                                                request.parent
                                                    ?.email
                                            }
                                        </strong>
                                    </div>
                                </div>

                                <div className="request-detail">
                                    <FaCalendarAlt />

                                    <div>
                                        <span>
                                            Preferred Date
                                        </span>

                                        <strong>
                                            {new Date(
                                                request.preferredDate
                                            ).toLocaleDateString()}
                                        </strong>
                                    </div>
                                </div>

                                <div className="request-detail">
                                    <FaClock />

                                    <div>
                                        <span>
                                            Preferred Time
                                        </span>

                                        <strong>
                                            {
                                                request.preferredTime
                                            }
                                        </strong>
                                    </div>
                                </div>

                            </div>

                            <div className="parent-message">

                                <strong>
                                    Parent's Message
                                </strong>

                                <p>
                                    {request.parentMessage ||
                                        "No message provided."}
                                </p>

                            </div>

                            {request.status === "pending" && (
                                <div className="request-actions">

                                    <button
                                        className="accept"
                                        onClick={() =>
                                            acceptRequest(
                                                request._id
                                            )
                                        }
                                    >
                                        <FaCheck />
                                        Accept Request
                                    </button>

                                    <button
                                        className="reject"
                                        onClick={() =>
                                            rejectRequest(
                                                request._id
                                            )
                                        }
                                    >
                                        <FaTimes />
                                        Reject Request
                                    </button>

                                </div>
                            )}

                            {request.status !== "pending" &&
                                request.therapistMessage && (
                                    <div className="therapist-response">
                                        <strong>
                                            Your Response
                                        </strong>

                                        <p>
                                            {
                                                request.therapistMessage
                                            }
                                        </p>
                                    </div>
                                )}

                        </div>
                    ))}

                </div>
            )}

        </div>
    );
};

export default TherapyRequests;