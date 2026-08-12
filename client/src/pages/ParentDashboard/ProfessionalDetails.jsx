import React, {
    useEffect,
    useState,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import {
    FaUserMd,
    FaStethoscope,
    FaStar,
    FaMapMarkerAlt,
    FaLanguage,
    FaGraduationCap,
    FaClock,
    FaMoneyBillWave,
    FaCalendarCheck,
    FaArrowLeft,
    FaSpinner,
} from "react-icons/fa";

import api from "../../services/api";
import BackButton from "../../components/BackButton/BackButton";

import "./ProfessionalDetails.css";

const ProfessionalDetails =
    () => {
        const {
            type,
            id,
        } = useParams();

        const [
            professional,
            setProfessional,
        ] = useState(null);

        const [loading, setLoading] =
            useState(true);

        const [error, setError] =
            useState("");

        const normalizedType = String(type || "").toLowerCase();
        const isTherapist = normalizedType === "therapist";

        useEffect(() => {
            const loadProfessional =
                async () => {
                    try {
                        setLoading(true);

                        const response =
                            await api.get(
                                isTherapist
                                    ? `/therapists/${id}`
                                    : `/doctors/${id}`
                            );

                        if (
                            response.data
                                .success
                        ) {
                            setProfessional(
                                isTherapist
                                    ? response.data
                                        .therapist
                                    : response.data
                                        .doctor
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
                            "Unable to load profile."
                        );
                    } finally {
                        setLoading(
                            false
                        );
                    }
                };

            loadProfessional();
        }, [
            id,
            isTherapist,
        ]);

        if (loading) {
            return (
                <div className="professional-details-loading">
                    <FaSpinner className="spin" />
                    Loading professional...
                </div>
            );
        }

        if (error) {
            return (
                <div className="professional-details-error">
                    {error}
                </div>
            );
        }

        if (!professional) {
            return (
                <div className="professional-details-error">
                    Professional not found.
                </div>
            );
        }

        const professionalType =
            isTherapist
                ? "THERAPIST"
                : "DOCTOR";

        return (
            <section className="professional-details-page">

                <div style={{ marginBottom: "16px" }}>
                    <BackButton
                        fallbackPath={isTherapist ? "/parent-dashboard/therapists" : "/parent-dashboard/doctors"}
                        label={isTherapist ? "Back to Therapists" : "Back to Doctors"}
                    />
                </div>

                <div className="professional-profile-header">

                    <div className="professional-profile-image">

                        {professional.profileImage ? (
                            <img
                                src={
                                    professional.profileImage
                                }
                                alt={
                                    professional.name
                                }
                            />
                        ) : isTherapist ? (
                            <FaUserMd />
                        ) : (
                            <FaStethoscope />
                        )}

                    </div>

                    <div className="professional-profile-main">

                        <span className="verified-badge">
                            ✓ Admin Verified
                        </span>

                        <h1>
                            {
                                professional.name
                            }
                        </h1>

                        <h2>
                            {
                                professional.specialization
                            }
                        </h2>

                        <div className="profile-rating">
                            <FaStar />

                            <strong>
                                {
                                    professional.rating ||
                                    "New"
                                }
                            </strong>

                            <span>
                                (
                                {
                                    professional.totalReviews
                                }{" "}
                                reviews)
                            </span>
                        </div>

                        <p>
                            {
                                professional.bio ||
                                "Professional profile information is available through CareBridge."
                            }
                        </p>

                    </div>

                </div>

                <div className="professional-profile-grid">

                    <div className="profile-information-card">

                        <h2>
                            Professional Information
                        </h2>

                        <div className="profile-detail-row">
                            <FaGraduationCap />

                            <div>
                                <span>
                                    Qualification
                                </span>

                                <strong>
                                    {
                                        professional.qualification ||
                                        "Not specified"
                                    }
                                </strong>
                            </div>
                        </div>

                        <div className="profile-detail-row">
                            <FaClock />

                            <div>
                                <span>
                                    Experience
                                </span>

                                <strong>
                                    {
                                        professional.experience
                                    }{" "}
                                    years
                                </strong>
                            </div>
                        </div>

                        <div className="profile-detail-row">
                            <FaMoneyBillWave />

                            <div>
                                <span>
                                    Consultation Fee
                                </span>

                                <strong>
                                    ₹
                                    {
                                        professional.consultationFee
                                    }
                                </strong>
                            </div>
                        </div>

                        <div className="profile-detail-row">
                            <FaLanguage />

                            <div>
                                <span>
                                    Languages
                                </span>

                                <strong>
                                    {
                                        professional
                                            .languages
                                            ?.join(
                                                ", "
                                            )
                                    }
                                </strong>
                            </div>
                        </div>

                        <div className="profile-detail-row">
                            <FaMapMarkerAlt />

                            <div>
                                <span>
                                    Location
                                </span>

                                <strong>
                                    {
                                        professional
                                            .location
                                            ?.city
                                    }
                                    {professional.location?.state
                                        ? `, ${professional.location.state}`
                                        : ""}
                                </strong>
                            </div>
                        </div>

                    </div>

                    <div className="profile-booking-card">

                        <div className="booking-card-icon">
                            <FaCalendarCheck />
                        </div>

                        <h2>
                            Book an Appointment
                        </h2>

                        <p>
                            Choose a child and
                            appointment time to
                            request a consultation.
                        </p>

                        <Link
                            to={`/parent-dashboard/book-appointment/${professionalType}/${professional._id}`}
                            className="book-professional-btn"
                        >
                            Book Appointment
                            <FaCalendarCheck />
                        </Link>

                    </div>

                </div>

                <div className="professional-about-card">

                    <h2>
                        About
                    </h2>

                    <p>
                        {
                            professional.bio ||
                            "No additional information has been provided."
                        }
                    </p>

                    <div className="profile-specialization-list">

                        <h3>
                            Consultation Modes
                        </h3>

                        <div>
                            {
                                professional
                                    .consultationModes
                                    ?.map(
                                        (
                                            mode
                                        ) => (
                                            <span
                                                key={
                                                    mode
                                                }
                                            >
                                                {mode}
                                            </span>
                                        )
                                    )
                            }
                        </div>

                    </div>

                </div>

            </section>
        );
    };

export default ProfessionalDetails;