import React, {
    useEffect,
    useState,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    FaRobot,
    FaUserMd,
    FaStethoscope,
    FaChild,
    FaArrowRight,
    FaSpinner,
    FaLightbulb,
    FaStar,
} from "react-icons/fa";

import api from "../../services/api";

import "./AIProfessionalRecommendations.css";

const AIProfessionalRecommendations =
    () => {
        const [children, setChildren] =
            useState([]);

        const [selectedChild, setSelectedChild] =
            useState("");

        const [result, setResult] =
            useState(null);

        const [loading, setLoading] =
            useState(false);

        const [initialLoading, setInitialLoading] =
            useState(true);

        const [error, setError] =
            useState("");

        useEffect(() => {
            const loadChildren =
                async () => {
                    try {
                        const response =
                            await api.get(
                                "/children"
                            );

                        setChildren(
                            response.data
                                .children ||
                            []
                        );
                    } catch (error) {
                        setError(
                            "Unable to load child profiles."
                        );
                    } finally {
                        setInitialLoading(
                            false
                        );
                    }
                };

            loadChildren();
        }, []);

        const handleRecommend =
            async () => {
                if (!selectedChild) {
                    setError(
                        "Please select a child first."
                    );
                    return;
                }

                try {
                    setLoading(true);
                    setError("");

                    const response =
                        await api.post(
                            "/recommendations/professionals",
                            {
                                childId:
                                    selectedChild,
                            }
                        );

                    if (
                        response.data
                            .success
                    ) {
                        setResult(
                            response.data
                        );
                    }
                } catch (error) {
                    console.error(
                        error
                    );

                    setError(
                        error.response
                            ?.data
                            ?.message ||
                        "Unable to generate AI recommendations."
                    );
                } finally {
                    setLoading(
                        false
                    );
                }
            };

        if (initialLoading) {
            return (
                <div className="ai-professional-loading">
                    <FaSpinner className="spin" />
                    Loading...
                </div>
            );
        }

        return (
            <section className="ai-professional-page">

                <div className="ai-professional-hero">

                    <div>

                        <span>
                            CAREBRIDGE AI
                        </span>

                        <h1>
                            Find the Right Professional
                            for Your Child
                        </h1>

                        <p>
                            CareBridge AI uses the
                            information you provide to
                            suggest professional types
                            that may be relevant to your
                            child's recorded developmental
                            needs.
                        </p>

                        <small>
                            Educational guidance only.
                            This does not diagnose a
                            medical condition.
                        </small>

                    </div>

                    <div className="ai-professional-icon">
                        <FaRobot />
                    </div>

                </div>

                <div className="ai-child-selector">

                    <div>
                        <FaChild />

                        <div>
                            <span>
                                CHILD PROFILE
                            </span>

                            <h2>
                                Select Your Child
                            </h2>
                        </div>
                    </div>

                    <select
                        value={
                            selectedChild
                        }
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
                                    {
                                        child.name
                                    }
                                </option>
                            )
                        )}
                    </select>

                    <button
                        type="button"
                        onClick={
                            handleRecommend
                        }
                        disabled={
                            loading ||
                            !selectedChild
                        }
                    >
                        {loading ? (
                            <>
                                <FaSpinner className="spin" />
                                Analyzing...
                            </>
                        ) : (
                            <>
                                <FaRobot />
                                Get AI Recommendations
                            </>
                        )}
                    </button>

                </div>

                {error && (
                    <div className="ai-professional-error">
                        {error}
                    </div>
                )}

                {result && (
                    <>
                        <div className="ai-explanation-card">

                            <div>
                                <FaLightbulb />
                            </div>

                            <div>

                                <span>
                                    AI GUIDANCE
                                </span>

                                <h2>
                                    What CareBridge AI Found
                                </h2>

                                <p>
                                    {
                                        result.ai
                                            ?.explanation
                                    }
                                </p>

                                <small>
                                    {
                                        result.ai
                                            ?.parentNote
                                    }
                                </small>

                            </div>

                        </div>

                        <div className="ai-recommendation-columns">

                            <div className="recommendation-column">

                                <div className="recommendation-title">
                                    <FaUserMd />

                                    <div>
                                        <span>
                                            THERAPY
                                        </span>

                                        <h2>
                                            Recommended Therapist Types
                                        </h2>
                                    </div>
                                </div>

                                <div className="recommendation-tags">
                                    {result.ai
                                        ?.recommendedTherapistTypes
                                        ?.map(
                                            (
                                                type
                                            ) => (
                                                <span
                                                    key={
                                                        type
                                                    }
                                                >
                                                    {type}
                                                </span>
                                            )
                                        )}
                                </div>

                                <div className="recommendation-professionals">

                                    {result.therapists
                                        ?.map(
                                            (
                                                therapist
                                            ) => (
                                                <article
                                                    key={
                                                        therapist._id
                                                    }
                                                    className="recommended-professional"
                                                >

                                                    <div className="recommended-avatar">
                                                        {therapist.profileImage ? (
                                                            <img
                                                                src={
                                                                    therapist.profileImage
                                                                }
                                                                alt={
                                                                    therapist.name
                                                                }
                                                            />
                                                        ) : (
                                                            <FaUserMd />
                                                        )}
                                                    </div>

                                                    <div className="recommended-content">

                                                        <h3>
                                                            {
                                                                therapist.name
                                                            }
                                                        </h3>

                                                        <span>
                                                            {
                                                                therapist.specialization
                                                            }
                                                        </span>

                                                        <div>
                                                            <FaStar />
                                                            {
                                                                therapist.rating ||
                                                                "New"
                                                            }
                                                        </div>

                                                        <Link
                                                            to={`/parent-dashboard/professional/therapist/${therapist._id}`}
                                                        >
                                                            View & Book
                                                            <FaArrowRight />
                                                        </Link>

                                                    </div>

                                                </article>
                                            )
                                        )}

                                </div>

                                <Link
                                    to="/parent-dashboard/therapists"
                                    className="view-all-professionals"
                                >
                                    View All Therapists
                                    <FaArrowRight />
                                </Link>

                            </div>

                            <div className="recommendation-column">

                                <div className="recommendation-title">
                                    <FaStethoscope />

                                    <div>
                                        <span>
                                            HEALTHCARE
                                        </span>

                                        <h2>
                                            Recommended Doctor Types
                                        </h2>
                                    </div>
                                </div>

                                <div className="recommendation-tags">
                                    {result.ai
                                        ?.recommendedDoctorTypes
                                        ?.map(
                                            (
                                                type
                                            ) => (
                                                <span
                                                    key={
                                                        type
                                                    }
                                                >
                                                    {type}
                                                </span>
                                            )
                                        )}
                                </div>

                                <div className="recommendation-professionals">

                                    {result.doctors
                                        ?.map(
                                            (
                                                doctor
                                            ) => (
                                                <article
                                                    key={
                                                        doctor._id
                                                    }
                                                    className="recommended-professional"
                                                >

                                                    <div className="recommended-avatar">
                                                        {doctor.profileImage ? (
                                                            <img
                                                                src={
                                                                    doctor.profileImage
                                                                }
                                                                alt={
                                                                    doctor.name
                                                                }
                                                            />
                                                        ) : (
                                                            <FaStethoscope />
                                                        )}
                                                    </div>

                                                    <div className="recommended-content">

                                                        <h3>
                                                            {
                                                                doctor.name
                                                            }
                                                        </h3>

                                                        <span>
                                                            {
                                                                doctor.specialization
                                                            }
                                                        </span>

                                                        <div>
                                                            <FaStar />
                                                            {
                                                                doctor.rating ||
                                                                "New"
                                                            }
                                                        </div>

                                                        <Link
                                                            to={`/parent-dashboard/professional/doctor/${doctor._id}`}
                                                        >
                                                            View & Book
                                                            <FaArrowRight />
                                                        </Link>

                                                    </div>

                                                </article>
                                            )
                                        )}

                                </div>

                                <Link
                                    to="/parent-dashboard/doctors"
                                    className="view-all-professionals"
                                >
                                    View All Doctors
                                    <FaArrowRight />
                                </Link>

                            </div>

                        </div>
                    </>
                )}

            </section>
        );
    };

export default AIProfessionalRecommendations;