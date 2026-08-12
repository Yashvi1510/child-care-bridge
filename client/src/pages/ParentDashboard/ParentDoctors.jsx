import React, {
    useEffect,
    useState,
} from "react";

import {
    Link,
    useSearchParams,
} from "react-router-dom";

import {
    FaStethoscope,
    FaStar,
    FaMapMarkerAlt,
    FaLanguage,
    FaClock,
    FaSearch,
    FaArrowRight,
    FaSpinner,
    FaHospital,
    FaCalendarCheck,
} from "react-icons/fa";

import api from "../../services/api";

import "./ParentDoctors.css";

const ParentDoctors = () => {
    const [
        searchParams,
        setSearchParams,
    ] = useSearchParams();

    const [doctors, setDoctors] =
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

    const loadDoctors =
        async () => {
            try {
                setLoading(true);
                setError("");

                const response =
                    await api.get(
                        "/doctors",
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
                    setDoctors(
                        response.data.doctors ||
                        []
                    );
                }
            } catch (error) {
                console.error(
                    error
                );

                setError(
                    error.response?.data
                        ?.message ||
                    "Unable to load doctors."
                );
            } finally {
                setLoading(false);
            }
        };

    useEffect(() => {
        loadDoctors();
    }, []);

    const handleSearch = (
        event
    ) => {
        event.preventDefault();

        setSearchParams({
            search,
        });

        loadDoctors();
    };

    return (
        <section className="parent-professionals-page">

            <div className="doctors-hero">

                <div>
                    <span>
                        CAREBRIDGE HEALTHCARE
                    </span>

                    <h1>
                        Find a Child Healthcare Specialist
                    </h1>

                    <p>
                        Explore admin-verified doctors
                        and specialists for your child's
                        healthcare needs.
                    </p>
                </div>

                <div className="doctors-hero-icon">
                    <FaStethoscope />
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
                    placeholder="Search pediatrician, neurologist, ENT..."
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
                    Loading doctors...
                </div>
            ) : doctors.length === 0 ? (
                <div className="professional-empty">
                    <FaStethoscope />

                    <h3>
                        No doctors found
                    </h3>

                    <p>
                        Try another search.
                    </p>
                </div>
            ) : (
                <div className="professional-grid">

                    {doctors.map(
                        (doctor) => (
                            <article
                                className="professional-card"
                                key={
                                    doctor._id
                                }
                            >

                                <div className="professional-image">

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

                                    <span>
                                        Verified
                                    </span>

                                </div>

                                <div className="professional-card-content">

                                    <div className="rating-row">
                                        <FaStar />

                                        <strong>
                                            {doctor.rating ||
                                                "New"}
                                        </strong>

                                        <span>
                                            (
                                            {
                                                doctor.totalReviews
                                            }{" "}
                                            reviews)
                                        </span>
                                    </div>

                                    <h2>
                                        {doctor.name}
                                    </h2>

                                    <h3>
                                        {
                                            doctor.specialization
                                        }
                                    </h3>

                                    <p>
                                        {
                                            doctor.qualification
                                        }
                                    </p>

                                    <div className="professional-info">

                                        <span>
                                            <FaClock />
                                            {
                                                doctor.experience
                                            }{" "}
                                            years
                                            experience
                                        </span>

                                        <span>
                                            ₹
                                            {
                                                doctor.consultationFee
                                            }{" "}
                                            consultation
                                        </span>

                                        <span>
                                            <FaMapMarkerAlt />
                                            {
                                                doctor.location
                                                    ?.city ||
                                                "Location available"
                                            }
                                        </span>

                                        <span>
                                            <FaHospital />
                                            {
                                                doctor.hospital ||
                                                doctor.clinic ||
                                                "Clinic"
                                            }
                                        </span>

                                        <span>
                                            <FaLanguage />
                                            {
                                                doctor.languages
                                                    ?.join(
                                                        ", "
                                                    ) ||
                                                "English"
                                            }
                                        </span>

                                    </div>

                                    <div className="professional-modes">

                                        {doctor.consultationModes?.map(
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
                                            to={`/parent-dashboard/professional/doctor/${doctor._id}`}
                                            className="btn-view-profile"
                                        >
                                            View Profile
                                            <FaArrowRight />
                                        </Link>

                                        <Link
                                            to={`/parent-dashboard/book-appointment/doctor/${doctor._id}`}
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

export default ParentDoctors;