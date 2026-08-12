import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaSearch,
    FaUserMd,
    FaMapMarkerAlt,
    FaBriefcaseMedical,
    FaGraduationCap,
    FaCalendarCheck,
    FaCheckCircle,
    FaArrowRight,
    FaStar,
    FaFilter,
    FaRedo,
    FaHandsHelping,
    FaClock,
    FaMoneyBillWave,
    FaLanguage,
} from "react-icons/fa";

import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUrl";

import "./Therapists.css";

/* =========================================
   THERAPIST DATA HELPERS
========================================= */

const getTherapistUser = (therapist) =>
    therapist?.user || therapist?.userId || {};

const getTherapistId = (therapist) => {
    return (
        therapist?._id ||
        therapist?.id ||
        therapist?.therapistId ||
        therapist?.user?._id ||
        ""
    );
};

const getTherapistName = (therapist) => {
    const user = getTherapistUser(therapist);
    return (
        therapist?.name ||
        therapist?.fullName ||
        user?.name ||
        user?.fullName ||
        [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
        "Care Therapist"
    );
};

const getSpecialization = (therapist) => {
    const user = getTherapistUser(therapist);
    return (
        therapist?.specialization ||
        therapist?.speciality ||
        (Array.isArray(therapist?.specializations) && therapist.specializations[0]) ||
        user?.specialization ||
        "Child Development & Speech"
    );
};

const getQualification = (therapist) => {
    return (
        therapist?.qualification ||
        therapist?.education ||
        therapist?.degree ||
        "Qualified Pediatric Therapist"
    );
};

const getExperience = (therapist) => {
    const experience =
        therapist?.experience ??
        therapist?.experienceYears ??
        therapist?.yearsOfExperience;

    if (experience !== undefined && experience !== null && experience !== "") {
        const yrs = Number(experience);
        return Number.isFinite(yrs) ? `${yrs} ${yrs === 1 ? "year" : "years"} experience` : `${experience} experience`;
    }
    return "Experienced Professional";
};

const getLocation = (therapist) => {
    if (typeof therapist?.location === "string" && therapist.location.trim()) {
        return therapist.location;
    }
    if (therapist?.location && typeof therapist.location === "object") {
        const parts = [
            therapist.location.city,
            therapist.location.state,
        ].filter(Boolean);
        if (parts.length > 0) return parts.join(", ");
    }
    const fallback = [therapist?.city, therapist?.state].filter(Boolean).join(", ");
    return fallback || "Center & Home Visits";
};

const getPhoto = (therapist) => {
    const user = getTherapistUser(therapist);
    const raw =
        therapist?.profileImage ||
        therapist?.profilePicture ||
        therapist?.image ||
        therapist?.photo ||
        user?.profileImage ||
        user?.profilePicture;

    return getImageUrl(raw);
};

const getRating = (therapist) => {
    const rating = Number(
        therapist?.ratingAvg ??
        therapist?.averageRating ??
        therapist?.rating
    );

    return Number.isFinite(rating) && rating > 0
        ? rating.toFixed(1)
        : "5.0";
};

const getTherapistFee = (therapist) => {
    const fee =
        therapist?.consultationFee ??
        therapist?.consultationFees ??
        therapist?.fee ??
        therapist?.price;

    if (fee === undefined || fee === null || fee === "") {
        return null;
    }

    const amount = Number(fee);
    return Number.isFinite(amount)
        ? `₹${amount.toLocaleString("en-IN")}`
        : String(fee);
};

const getLanguages = (therapist) => {
    if (Array.isArray(therapist?.languages) && therapist.languages.length > 0) {
        return therapist.languages.join(", ");
    }
    return "English, Hindi";
};

/* =========================================
   THERAPISTS COMPONENT
========================================= */

const Therapists = () => {
    const navigate = useNavigate();
    const [therapists, setTherapists] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [specialization, setSpecialization] = useState("All");

    const token =
        localStorage.getItem("ccb_token") ||
        localStorage.getItem("token");

    const getCurrentUser = () => {
        try {
            return JSON.parse(
                localStorage.getItem("ccb_user") ||
                localStorage.getItem("user") ||
                "null"
            );
        } catch {
            return null;
        }
    };

    const user = getCurrentUser();
    const isLoggedIn = Boolean(token && user);

    const checkLogin = (destination, message) => {
        if (!isLoggedIn) {
            navigate("/login", {
                state: {
                    from: destination,
                    message: message || "Please log in to continue.",
                },
            });
            return false;
        }
        return true;
    };

    const fetchTherapists = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/therapists");
            const data = response.data;

            const list = Array.isArray(data)
                ? data
                : data.therapists ||
                  data.data?.therapists ||
                  data.data ||
                  [];

            if (!Array.isArray(list)) {
                throw new Error("Invalid therapist list returned by server.");
            }

            // Only display verified and active therapists
            const verifiedTherapists = list.filter((therapist) => {
                const u = getTherapistUser(therapist);
                const verificationStatus = String(
                    therapist.verificationStatus || u.verificationStatus || ""
                ).toLowerCase().trim();

                const isApproved =
                    therapist.isApproved === true ||
                    u.isApproved === true ||
                    verificationStatus === "verified";

                const isActive =
                    therapist.isActive !== false &&
                    u.isActive !== false;

                return isApproved && isActive;
            });

            setTherapists(verifiedTherapists);
        } catch (err) {
            console.error("Fetch therapists error:", err);
            setError(
                err?.response?.data?.message ||
                err.message ||
                "Unable to connect to the server. Please verify your backend is running."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTherapists();
    }, [fetchTherapists]);

    /* =========================================
       SPECIALIZATION OPTIONS
    ========================================= */

    const specializations = useMemo(() => {
        const values = therapists
            .map(getSpecialization)
            .filter(Boolean);
        return ["All", ...new Set(values)];
    }, [therapists]);

    /* =========================================
       FILTERED THERAPISTS
    ========================================= */

    const filteredTherapists = useMemo(() => {
        const query = search.trim().toLowerCase();

        return therapists.filter((therapist) => {
            const name = getTherapistName(therapist).toLowerCase();
            const spec = getSpecialization(therapist).toLowerCase();
            const qual = String(getQualification(therapist)).toLowerCase();
            const loc = getLocation(therapist).toLowerCase();
            const bio = String(therapist?.bio || therapist?.description || "").toLowerCase();

            const matchesSearch =
                !query ||
                name.includes(query) ||
                spec.includes(query) ||
                qual.includes(query) ||
                loc.includes(query) ||
                bio.includes(query);

            const matchesSpec =
                specialization === "All" ||
                getSpecialization(therapist) === specialization;

            return matchesSearch && matchesSpec;
        });
    }, [therapists, search, specialization]);

    /* =========================================
       NAVIGATION TO PARENT DASHBOARD
    ========================================= */

    const handleViewProfile = (therapist) => {
        const therapistId = getTherapistId(therapist);
        if (!therapistId) {
            window.alert("Therapist profile ID is missing.");
            return;
        }

        const target = `/parent-dashboard/professional/therapist/${encodeURIComponent(therapistId)}`;
        if (checkLogin(target, "Please log in to view the therapist's full profile.")) {
            navigate(target);
        }
    };

    const handleBookAppointment = (therapist) => {
        const therapistId = getTherapistId(therapist);
        if (!therapistId) {
            window.alert("Therapist details are missing. Please try again.");
            return;
        }

        const target = `/parent-dashboard/book-appointment/THERAPIST/${encodeURIComponent(therapistId)}`;
        if (checkLogin(target, "Please log in to book a therapy session.")) {
            navigate(target);
        }
    };

    const clearFilters = () => {
        setSearch("");
        setSpecialization("All");
    };

    return (
        <>
            <Navbar />

            <main className="therapists-page">
                {/* HERO SECTION */}
                <section className="therapists-hero">
                    <div className="therapists-hero-content">
                        <div className="hero-text">
                            <span className="hero-badge">
                                <FaHandsHelping />
                                CAREBRIDGE AI THERAPY NETWORK
                            </span>

                            <h1>
                                Find the Right Therapist
                                <span> for Your Child's Journey</span>
                            </h1>

                            <p>
                                Connect with verified pediatric therapists, speech pathologists,
                                occupational therapists, and behavioral specialists dedicated to
                                supporting your child's personalized growth and milestones.
                            </p>

                            <div className="therapists-hero-cta-wrap">
                                <a href="#therapist-list" className="therapists-hero-button">
                                    Explore Therapists
                                    <FaArrowRight />
                                </a>
                            </div>

                            <div className="hero-features">
                                <div>
                                    <FaCheckCircle className="feat-check" />
                                    Admin Verified Professionals
                                </div>
                                <div>
                                    <FaCheckCircle className="feat-check" />
                                    Child-Friendly Therapy Plans
                                </div>
                                <div>
                                    <FaCheckCircle className="feat-check" />
                                    Online & Clinic Appointments
                                </div>
                            </div>
                        </div>

                        <div className="hero-card">
                            <div className="hero-card-icon">
                                <FaHandsHelping />
                            </div>

                            <h3>
                                Every Child Deserves
                                <br />
                                Tailored Support
                            </h3>

                            <p>
                                Get personalized guidance, early intervention therapies,
                                and direct parent collaboration from certified experts.
                            </p>
                        </div>
                    </div>
                </section>

                {/* DIRECTORY SECTION */}
                <section className="therapists-list-section" id="therapist-list">
                    <div className="therapists-container">
                        <div className="section-heading">
                            <div className="heading-text">
                                <span className="section-badge-label">CAREBRIDGE THERAPISTS</span>
                                <h2>Our Verified Therapists</h2>
                                <p>
                                    Discover experienced therapists evaluated and approved by
                                    our clinical care team.
                                </p>
                            </div>

                            <div className="therapist-total-pill">
                                <FaHandsHelping />
                                <div>
                                    <strong>{therapists.length}</strong>
                                    <span>{therapists.length === 1 ? "Verified Therapist" : "Verified Therapists"}</span>
                                </div>
                            </div>
                        </div>

                        {/* SEARCH & FILTERS */}
                        <div className="therapists-filter-panel">
                            <div className="therapist-search-box">
                                <FaSearch className="search-icon" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by therapist name, speech, OT, location..."
                                    aria-label="Search therapists"
                                />
                            </div>

                            <div className="therapist-specialty-filter">
                                <FaFilter className="filter-icon" />
                                <select
                                    value={specialization}
                                    onChange={(e) => setSpecialization(e.target.value)}
                                    aria-label="Filter by specialization"
                                >
                                    {specializations.map((item) => (
                                        <option key={item} value={item}>
                                            {item}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {(search || specialization !== "All") && (
                                <button
                                    type="button"
                                    className="therapist-clear-btn"
                                    onClick={clearFilters}
                                >
                                    Clear Filters
                                </button>
                            )}
                        </div>

                        {/* Results Count Meta */}
                        {!loading && !error && (
                            <div className="therapists-count-meta">
                                Showing <strong>{filteredTherapists.length}</strong> of {therapists.length} verified therapists
                            </div>
                        )}

                        {/* ERROR STATE */}
                        {error && (
                            <div className="therapists-error" role="alert">
                                <h3>Unable to load therapists</h3>
                                <p>{error}</p>
                                <button
                                    type="button"
                                    className="btn-retry-therapists"
                                    onClick={fetchTherapists}
                                >
                                    <FaRedo /> Try Again
                                </button>
                            </div>
                        )}

                        {/* LOADING STATE */}
                        {loading && (
                            <div className="therapists-loading">
                                <div className="therapists-spinner" />
                                <h3>Loading verified therapists...</h3>
                                <p>Connecting to CareBridge clinical directory.</p>
                            </div>
                        )}

                        {/* EMPTY STATE */}
                        {!loading && !error && filteredTherapists.length === 0 && (
                            <div className="therapists-empty">
                                <FaSearch className="empty-icon" />
                                <h3>
                                    {therapists.length === 0
                                        ? "No verified therapists available yet"
                                        : "No matching therapists found"}
                                </h3>
                                <p>
                                    {therapists.length === 0
                                        ? "Please check again soon as new verified therapists are activated regularly."
                                        : "Try adjusting your search criteria or resetting filters to see all therapists."}
                                </p>
                                {therapists.length > 0 ? (
                                    <button
                                        type="button"
                                        className="btn-retry-therapists"
                                        onClick={clearFilters}
                                    >
                                        Clear Filters
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        className="btn-retry-therapists"
                                        onClick={fetchTherapists}
                                    >
                                        <FaRedo /> Refresh Directory
                                    </button>
                                )}
                            </div>
                        )}

                        {/* GRID OF THERAPIST CARDS */}
                        {!loading && !error && filteredTherapists.length > 0 && (
                            <div className="therapists-grid">
                                {filteredTherapists.map((therapist, index) => {
                                    const id = getTherapistId(therapist);
                                    const name = getTherapistName(therapist);
                                    const spec = getSpecialization(therapist);
                                    const photo = getPhoto(therapist);
                                    const qual = getQualification(therapist);
                                    const exp = getExperience(therapist);
                                    const loc = getLocation(therapist);
                                    const rating = getRating(therapist);
                                    const fee = getTherapistFee(therapist);
                                    const langs = getLanguages(therapist);

                                    return (
                                        <article
                                            className="therapist-card"
                                            key={id || `${name}-${index}`}
                                        >
                                            <div className="therapist-card-top-media">
                                                <div className="therapist-avatar-wrap">
                                                    {photo ? (
                                                        <img
                                                            src={photo}
                                                            alt={name}
                                                            loading="lazy"
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = "none";
                                                                e.currentTarget.nextElementSibling?.classList.remove("hidden");
                                                            }}
                                                        />
                                                    ) : null}
                                                    <div className={`avatar-fallback-icon ${photo ? "hidden" : ""}`}>
                                                        <FaHandsHelping />
                                                    </div>
                                                </div>

                                                <span className="therapist-verified-badge">
                                                    <FaCheckCircle />
                                                    Verified Therapist
                                                </span>
                                            </div>

                                            <div className="therapist-card-content">
                                                <span className="specialization-tag">
                                                    {spec}
                                                </span>

                                                <h3 className="therapist-name">{name}</h3>

                                                <div className="therapist-details-list">
                                                    <div className="detail-item">
                                                        <FaGraduationCap className="detail-icon" />
                                                        <span>{qual}</span>
                                                    </div>

                                                    <div className="detail-item">
                                                        <FaBriefcaseMedical className="detail-icon" />
                                                        <span>{exp}</span>
                                                    </div>

                                                    <div className="detail-item">
                                                        <FaMapMarkerAlt className="detail-icon" />
                                                        <span>{loc}</span>
                                                    </div>

                                                    <div className="detail-item">
                                                        <FaLanguage className="detail-icon" />
                                                        <span>{langs}</span>
                                                    </div>
                                                </div>

                                                <div className="therapist-card-footer">
                                                    <div className="therapist-fee-box">
                                                        <span className="fee-label">Consultation</span>
                                                        <strong className="fee-amount">{fee || "Contact for fee"}</strong>
                                                    </div>

                                                    <div className="therapist-rating-badge">
                                                        <FaStar className="star-icon" />
                                                        <span>{rating}</span>
                                                    </div>
                                                </div>

                                                <div className="therapist-actions">
                                                    <button
                                                        type="button"
                                                        className="btn-view-profile"
                                                        onClick={() => handleViewProfile(therapist)}
                                                    >
                                                        View Profile
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="btn-book-appointment"
                                                        onClick={() => handleBookAppointment(therapist)}
                                                    >
                                                        <FaCalendarCheck />
                                                        Book
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
};

export default Therapists;