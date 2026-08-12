import React, {
    useEffect,
    useState,
} from "react";

import {
    Link,
    useSearchParams,
} from "react-router-dom";

import {
    FaUserMd,
    FaStar,
    FaMapMarkerAlt,
    FaLanguage,
    FaClock,
    FaSearch,
    FaArrowRight,
    FaSpinner,
    FaCalendarCheck,
} from "react-icons/fa";

import api from "../../services/api";

import "./ParentTherapists.css";

const ParentTherapists = () => {
    const [
        searchParams,
        setSearchParams,
    ] = useSearchParams();

    const [therapists, setTherapists] =
        useState([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [search, setSearch] =
        useState(
            searchParams.get("search") ||
            ""
        );

    const loadTherapists =
        async () => {
            try {
                setLoading(true);
                setError("");

                const response =
                    await api.get(
                        "/therapists",
                        {
                            params: {
                                search:
                                    search ||
                                    undefined,
                            },
                        }
                    );

                if (
                    response.data.success
                ) {
                    setTherapists(
                        response.data
                            .therapists || []
                    );
                }
            } catch (error) {
                console.error(
                    error
                );

                setError(
                    error.response?.data
                        ?.message ||
                    "Unable to load therapists."
                );
            } finally {
                setLoading(false);
            }
        };

    useEffect(() => {
        loadTherapists();
    }, []);

    const handleSearch = (
        event
    ) => {
        event.preventDefault();

        setSearchParams({
            search,
        });

        loadTherapists();
    };

    return (
        <section className="parent-professionals-page">

            <div className="professionals-hero">

                <div>
                    <span>
                        CAREBRIDGE PROFESSIONALS
                    </span>

                    <h1>
                        Find a Trusted Therapist
                    </h1>

                    <p>
                        Connect with admin-verified
                        therapists who can support
                        your child's developmental
                        journey.
                    </p>
                </div>

                <div className="professionals-hero-icon">
                    <FaUserMd />
                </div>

            </div>

            <form
                className="professional-search"
                onSubmit={
                    handleSearch
                }
            >
                <FaSearch />

                <input
                    value={search}
                    onChange={(event) =>
                        setSearch(
                            event.target.value
                        )
                    }
                    placeholder="Search speech, occupational, physiotherapy..."
                />

                <button type="submit">
                    Search
                </button>
            </form>

            {error && (
                <div className="professional-error">
                    {error}
                </div>
            )}

            {loading ? (
                <div className="professional-loading">
                    <FaSpinner className="spin" />
                    Loading therapists...
                </div>
            ) : therapists.length === 0 ? (
                <div className="professional-empty">
                    <FaUserMd />

                    <h3>
                        No therapists found
                    </h3>

                    <p>
                        Try another search.
                    </p>
                </div>
            ) : (
                <div className="professional-grid">

                    {therapists.map(
                        (therapist) => (
                            <article
                                className="professional-card"
                                key={
                                    therapist._id
                                }
                            >

                                <div className="professional-image">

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

                                    <span>
                                        Verified
                                    </span>

                                </div>

                                <div className="professional-card-content">

                                    <div className="rating-row">
                                        <FaStar />

                                        <strong>
                                            {therapist.rating ||
                                                "New"}
                                        </strong>

                                        <span>
                                            (
                                            {
                                                therapist.totalReviews
                                            }{" "}
                                            reviews)
                                        </span>
                                    </div>

                                    <h2>
                                        {therapist.name}
                                    </h2>

                                    <h3>
                                        {
                                            therapist.specialization
                                        }
                                    </h3>

                                    <p>
                                        {
                                            therapist.qualification
                                        }
                                    </p>

                                    <div className="professional-info">
                                        <span>
                                            <FaClock />
                                            {
                                                therapist.experience
                                            }{" "}
                                            years
                                            experience
                                        </span>

                                        <span>
                                            ₹
                                            {
                                                therapist.consultationFee
                                            }{" "}
                                            consultation
                                        </span>

                                        <span>
                                            <FaMapMarkerAlt />
                                            {
                                                therapist.location
                                                    ?.city ||
                                                "Location available"
                                            }
                                        </span>

                                        <span>
                                            <FaLanguage />
                                            {
                                                therapist.languages
                                                    ?.join(
                                                        ", "
                                                    ) ||
                                                "English"
                                            }
                                        </span>
                                    </div>

                                    <div className="professional-modes">

                                        {therapist.consultationModes?.map(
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
                                        )}

                                    </div>

                                    <div className="professional-actions">

                                        <Link
                                            to={`/parent-dashboard/professional/therapist/${therapist._id}`}
                                            className="btn-view-profile"
                                        >
                                            View Profile
                                            <FaArrowRight />
                                        </Link>

                                        <Link
                                            to={`/parent-dashboard/book-appointment/therapist/${therapist._id}`}
                                            className="btn-book-appointment"
                                        >
                                            <FaCalendarCheck />
                                            Book Appointment
                                        </Link>

                                    </div>

                                </div>

                            </article>
                        )
                    )}

                </div>
            )}

        </section>
    );
};

export default ParentTherapists;