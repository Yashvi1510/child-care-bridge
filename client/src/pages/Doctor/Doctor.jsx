import React, { useEffect, useMemo, useState } from "react";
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
    FaStethoscope,
    FaStar,
    FaFilter,
    FaRedo,
} from "react-icons/fa";

import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import api from "../../services/api";

import "./Doctor.css";

/* =========================================
   DOCTOR DATA HELPERS
========================================= */

const getDoctorUser = (doctor) =>
    doctor?.user || doctor?.userId || {};

const getDoctorName = (doctor) => {
    const user = getDoctorUser(doctor);

    return (
        doctor?.name ||
        doctor?.fullName ||
        user?.name ||
        user?.fullName ||
        [user?.firstName, user?.lastName]
            .filter(Boolean)
            .join(" ") ||
        "Doctor"
    );
};

const getDoctorSpecialization = (doctor) => {
    const specialization =
        doctor?.specialization ||
        doctor?.speciality ||
        doctor?.specialty ||
        "General Physician";

    return typeof specialization === "string"
        ? specialization
        : specialization?.name || "General Physician";
};

const getDoctorId = (doctor) => {
    const id =
        doctor?._id ||
        doctor?.id ||
        doctor?.doctorId?._id ||
        doctor?.doctorId ||
        doctor?.user?._id ||
        doctor?.userId?._id;

    return id ? String(id) : "";
};

const getDoctorImage = (doctor) => {
    const user = getDoctorUser(doctor);

    return (
        doctor?.profileImage ||
        doctor?.profilePicture ||
        doctor?.photo ||
        doctor?.image ||
        user?.profileImage ||
        user?.profilePicture ||
        user?.avatar ||
        ""
    );
};

/*
 * Admin approval is determined by verificationStatus.
 * A doctor is not considered verified merely because
 * isVerified or verified is true.
 */

const isDoctorVerified = (doctor) => {
    const user = getDoctorUser(doctor);

    const userStatus = String(user?.verificationStatus || "").toLowerCase().trim();
    const docStatus = String(doctor?.verificationStatus || "").toLowerCase().trim();

    return (
        userStatus === "verified" ||
        docStatus === "verified" ||
        doctor?.isApproved === true ||
        user?.isApproved === true
    );
};

/*
 * Only active doctors should be shown.
 */

const isDoctorActive = (doctor) => {
    const user = getDoctorUser(doctor);

    return (
        doctor?.isActive !== false &&
        user?.isActive !== false
    );
};

const getQualification = (doctor) => {
    const qualification =
        doctor?.qualification ||
        doctor?.qualifications ||
        doctor?.education ||
        "";

    if (Array.isArray(qualification)) {
        return qualification
            .map((item) =>
                typeof item === "string"
                    ? item
                    : item?.name || item?.title || ""
            )
            .filter(Boolean)
            .join(", ");
    }

    if (
        typeof qualification === "object" &&
        qualification !== null
    ) {
        return (
            qualification.name ||
            qualification.title ||
            qualification.degree ||
            ""
        );
    }

    return qualification;
};

const getDoctorLocation = (doctor) => {
    const location = doctor?.location;

    if (typeof location === "string") {
        return location;
    }

    if (location && typeof location === "object") {
        const formatted = [
            location.address,
            location.city,
            location.state,
        ]
            .filter(
                (value) =>
                    typeof value === "string" && value.trim()
            )
            .join(", ");

        if (formatted) return formatted;
    }

    const address = doctor?.address;

    if (typeof address === "string" && address.trim()) {
        return [
            address,
            typeof doctor?.city === "string"
                ? doctor.city
                : "",
            typeof doctor?.state === "string"
                ? doctor.state
                : "",
        ]
            .filter(Boolean)
            .join(", ");
    }

    if (address && typeof address === "object") {
        const formatted = [
            address.address,
            address.city,
            address.state,
        ]
            .filter(
                (value) =>
                    typeof value === "string" && value.trim()
            )
            .join(", ");

        if (formatted) return formatted;
    }

    return [
        typeof doctor?.city === "string" ? doctor.city : "",
        typeof doctor?.state === "string" ? doctor.state : "",
    ]
        .filter(Boolean)
        .join(", ");
};

const getDoctorExperience = (doctor) =>
    doctor?.experience ??
    doctor?.experienceYears ??
    doctor?.yearsOfExperience ??
    null;

const getDoctorFee = (doctor) => {
    const fee =
        doctor?.consultationFee ??
        doctor?.consultationFees ??
        doctor?.fees ??
        doctor?.price;

    if (fee === undefined || fee === null || fee === "") {
        return null;
    }

    const amount = Number(fee);

    return Number.isFinite(amount)
        ? `₹${amount.toLocaleString("en-IN")}`
        : String(fee);
};

const getDoctorAbout = (doctor) => {
    const about =
        doctor?.bio ||
        doctor?.about ||
        doctor?.description ||
        "";

    return typeof about === "string" ? about : "";
};

/* =========================================
   DOCTOR DIRECTORY PAGE
========================================= */

const Doctor = () => {
    const navigate = useNavigate();

    const [doctors, setDoctors] = useState([]);
    const [search, setSearch] = useState("");
    const [specialization, setSpecialization] = useState("All");
    const [verifiedOnly, setVerifiedOnly] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    /* =========================================
       LOGIN CHECK
       Authentication handled in this file.
    ========================================= */

    const checkLogin = (destination, message) => {
        const token =
            localStorage.getItem("ccb_token") ||
            localStorage.getItem("token");

        const userValue =
            localStorage.getItem("ccb_user") ||
            localStorage.getItem("user");

        let user = null;

        try {
            user = userValue ? JSON.parse(userValue) : null;
        } catch {
            user = null;
        }

        if (!token || !user) {
            navigate("/login", {
                state: {
                    from: destination,
                    message:
                        message ||
                        "Please log in to continue.",
                },
            });

            return false;
        }

        return true;
    };

    /* =========================================
       FETCH DOCTORS
       Only admin-verified and active doctors.
    ========================================= */

    const fetchDoctors = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await api.get("/doctors");
            const payload = response?.data;

            const list = Array.isArray(payload)
                ? payload
                : Array.isArray(payload?.doctors)
                    ? payload.doctors
                    : Array.isArray(payload?.data)
                        ? payload.data
                        : Array.isArray(payload?.data?.doctors)
                            ? payload.data.doctors
                            : [];

            /*
             * Strict filter:
             * 1. verificationStatus must be "verified".
             * 2. Doctor must not be inactive.
             *
             * Supports verification stored directly on
             * Doctor or on the associated User object.
             */

            const verifiedDoctors = list.filter((doctor) => {
                return (
                    isDoctorVerified(doctor) &&
                    isDoctorActive(doctor)
                );
            });

            setDoctors(verifiedDoctors);
        } catch (err) {
            console.error("Unable to load doctors:", err);

            setError(
                err?.response?.data?.message ||
                "We couldn't load verified doctors right now. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    /* =========================================
       SPECIALIZATION FILTER OPTIONS
    ========================================= */

    const specializations = useMemo(() => {
        const values = doctors
            .map(getDoctorSpecialization)
            .filter(Boolean);

        return ["All", ...new Set(values)];
    }, [doctors]);

    /* =========================================
       SEARCH AND FILTER
    ========================================= */

    const filteredDoctors = useMemo(() => {
        const query = search.trim().toLowerCase();

        return doctors.filter((doctor) => {
            const name =
                getDoctorName(doctor).toLowerCase();

            const specialty =
                getDoctorSpecialization(doctor).toLowerCase();

            const qualification = String(
                getQualification(doctor)
            ).toLowerCase();

            const location =
                getDoctorLocation(doctor).toLowerCase();

            const about =
                getDoctorAbout(doctor).toLowerCase();

            const matchesSearch =
                !query ||
                name.includes(query) ||
                specialty.includes(query) ||
                qualification.includes(query) ||
                location.includes(query) ||
                about.includes(query);

            const matchesSpecialization =
                specialization === "All" ||
                getDoctorSpecialization(doctor) ===
                    specialization;

            const matchesVerification =
                !verifiedOnly ||
                isDoctorVerified(doctor);

            return (
                matchesSearch &&
                matchesSpecialization &&
                matchesVerification &&
                isDoctorActive(doctor)
            );
        });
    }, [
        doctors,
        search,
        specialization,
        verifiedOnly,
    ]);

    /* =========================================
       VIEW DOCTOR PROFILE
       LOGIN REQUIRED
    ========================================= */

    const handleViewProfile = (doctor) => {
        const doctorId = getDoctorId(doctor);

        if (!doctorId) {
            window.alert(
                "The doctor's profile ID is missing. Please check the doctor record."
            );
            return;
        }

        const target =
            `/parent-dashboard/professional/doctor/${encodeURIComponent(
                doctorId
            )}`;

        if (
            checkLogin(
                target,
                "Please log in to view the doctor's full profile."
            )
        ) {
            navigate(target);
        }
    };

    /* =========================================
       BOOK APPOINTMENT
       LOGIN REQUIRED
    ========================================= */

    const handleBookAppointment = (doctor) => {
        const doctorId = getDoctorId(doctor);

        if (!doctorId) {
            window.alert(
                "Doctor details are missing. Please try again."
            );
            return;
        }

        const target =
            `/parent-dashboard/book-appointment/doctor/${encodeURIComponent(
                doctorId
            )}`;

        if (
            checkLogin(
                target,
                "Please log in to book an appointment."
            )
        ) {
            navigate(target);
        }
    };

    /* =========================================
       CONTACT DOCTOR
       LOGIN REQUIRED
    ========================================= */

    const handleContactDoctor = (doctor) => {
        const doctorId = getDoctorId(doctor);

        if (!doctorId) {
            window.alert(
                "Doctor details are missing. Please try again."
            );
            return;
        }

        const target =
            `/parent-dashboard/professional/doctor/${encodeURIComponent(
                doctorId
            )}`;

        if (
            checkLogin(
                target,
                "Please log in to contact this doctor."
            )
        ) {
            navigate(target);
        }
    };

    /* =========================================
       RESET FILTERS
    ========================================= */

    const clearFilters = () => {
        setSearch("");
        setSpecialization("All");
        setVerifiedOnly(false);
    };

    /* =========================================
       RENDER
    ========================================= */

    return (
        <>
            <Navbar />

            <main className="doctor-directory">

                {/* HERO SECTION */}

                <section className="doctor-hero">
                    <div className="doctor-hero-content">

                        <span className="doctor-eyebrow">
                            <FaStethoscope />
                            CAREBRIDGE AI HEALTHCARE
                        </span>

                        <h1>
                            Find the Right Doctor
                            <span> for Your Child</span>
                        </h1>

                        <p>
                            Discover doctors who can support your
                            child's health, development, and
                            well-being. Explore available profiles
                            and choose the right next step for
                            your family.
                        </p>

                        <a
                            href="#doctor-list"
                            className="doctor-hero-button"
                        >
                            Explore Doctors
                            <FaArrowRight />
                        </a>

                        <div className="doctor-hero-trust">
                            <span>
                                <FaCheckCircle />
                                Admin-verified professionals
                            </span>

                            <span>
                                <FaUserMd />
                                Child-focused care discovery
                            </span>
                        </div>
                    </div>

                    <div className="doctor-hero-visual">
                        <div className="doctor-hero-icon">
                            <FaUserMd />
                        </div>

                        <div className="doctor-hero-floating doctor-float-one">
                            <FaCheckCircle />
                            Trusted care
                        </div>

                        <div className="doctor-hero-floating doctor-float-two">
                            <FaCalendarCheck />
                            Find appointments
                        </div>
                    </div>
                </section>

                {/* DOCTOR DIRECTORY */}

                <section
                    className="doctor-directory-section"
                    id="doctor-list"
                >
                    <div className="doctor-section-heading">
                        <div>
                            <span className="doctor-section-label">
                                OUR DOCTOR DIRECTORY
                            </span>

                            <h2>Meet Our Doctors</h2>

                            <p>
                                Browse doctors approved by the
                                CareBridge AI administration team.
                            </p>
                        </div>

                        <div className="doctor-total">
                            <FaUserMd />

                            <div>
                                <strong>{doctors.length}</strong>

                                <span>
                                    {doctors.length === 1
                                        ? "Verified doctor"
                                        : "Verified doctors"}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* SEARCH AND FILTERS */}

                    <div className="doctor-filter-panel">
                        <div className="doctor-search-box">
                            <FaSearch />

                            <input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search by doctor, specialty, qualification..."
                                aria-label="Search doctors"
                            />
                        </div>

                        <div className="doctor-specialty-filter">
                            <FaFilter />

                            <select
                                value={specialization}
                                onChange={(event) =>
                                    setSpecialization(
                                        event.target.value
                                    )
                                }
                                aria-label="Filter by specialization"
                            >
                                {specializations.map((item) => (
                                    <option
                                        key={item}
                                        value={item}
                                    >
                                        {item === "All"
                                            ? "All specializations"
                                            : item}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <label className="doctor-verified-filter">
                            <input
                                type="checkbox"
                                checked={verifiedOnly}
                                onChange={(event) =>
                                    setVerifiedOnly(
                                        event.target.checked
                                    )
                                }
                            />

                            <span>Verified only</span>
                        </label>
                    </div>

                    <div className="doctor-results-line">
                        Showing{" "}
                        <strong>
                            {filteredDoctors.length}
                        </strong>{" "}
                        {filteredDoctors.length === 1
                            ? "verified doctor"
                            : "verified doctors"}
                    </div>

                    {/* LOADING */}

                    {loading && (
                        <div className="doctor-state">
                            <div className="doctor-spinner" />

                            <h3>
                                Finding verified doctors...
                            </h3>

                            <p>
                                Please wait while we load
                                admin-approved doctor profiles.
                            </p>
                        </div>
                    )}

                    {/* ERROR */}

                    {!loading && error && (
                        <div className="doctor-state doctor-error-state">
                            <FaStethoscope />

                            <h3>
                                Unable to load verified doctors
                            </h3>

                            <p>{error}</p>

                            <button
                                type="button"
                                className="doctor-primary-button"
                                onClick={fetchDoctors}
                            >
                                <FaRedo />
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* EMPTY STATE */}

                    {!loading &&
                        !error &&
                        filteredDoctors.length === 0 && (
                            <div className="doctor-state">
                                <FaSearch className="doctor-empty-icon" />

                                <h3>
                                    {doctors.length === 0
                                        ? "No verified doctors available yet"
                                        : "No matching doctors found"}
                                </h3>

                                <p>
                                    {doctors.length === 0
                                        ? "Only active doctors approved by the admin appear here. Please check again later."
                                        : "Try a different search or specialization, or clear your filters."}
                                </p>

                                {doctors.length > 0 && (
                                    <button
                                        type="button"
                                        className="doctor-reset-button"
                                        onClick={clearFilters}
                                    >
                                        Clear filters
                                    </button>
                                )}

                                {doctors.length === 0 && (
                                    <button
                                        type="button"
                                        className="doctor-reset-button"
                                        onClick={fetchDoctors}
                                    >
                                        <FaRedo />
                                        Refresh doctors
                                    </button>
                                )}
                            </div>
                        )}

                    {/* VERIFIED DOCTOR CARDS */}

                    {!loading &&
                        !error &&
                        filteredDoctors.length > 0 && (
                            <div className="doctor-card-grid">
                                {filteredDoctors.map(
                                    (doctor, index) => {
                                        const id =
                                            getDoctorId(doctor);

                                        const name =
                                            getDoctorName(doctor);

                                        const specialty =
                                            getDoctorSpecialization(
                                                doctor
                                            );

                                        const image =
                                            getDoctorImage(doctor);

                                        const fee =
                                            getDoctorFee(doctor);

                                        const qualification =
                                            getQualification(doctor);

                                        const experience =
                                            getDoctorExperience(
                                                doctor
                                            );

                                        const location =
                                            getDoctorLocation(doctor);

                                        const about =
                                            getDoctorAbout(doctor);

                                        return (
                                            <article
                                                className="doctor-card"
                                                key={
                                                    id ||
                                                    `${name}-${index}`
                                                }
                                            >
                                                <div className="doctor-card-top">
                                                    <div className="doctor-avatar">
                                                        {image ? (
                                                            <img
                                                                src={image}
                                                                alt={name}
                                                                loading="lazy"
                                                                onError={(
                                                                    event
                                                                ) => {
                                                                    event.currentTarget.style.display =
                                                                        "none";
                                                                }}
                                                            />
                                                        ) : (
                                                            <FaUserMd />
                                                        )}
                                                    </div>

                                                    <span className="doctor-verified-badge">
                                                        <FaCheckCircle />
                                                        Admin Verified
                                                    </span>
                                                </div>

                                                <div className="doctor-card-body">
                                                    <span className="doctor-card-specialty">
                                                        {specialty}
                                                    </span>

                                                    <h3>{name}</h3>

                                                    <p className="doctor-card-intro">
                                                        {about ||
                                                            "Explore this doctor's profile to learn more about their professional background and care services."}
                                                    </p>

                                                    <div className="doctor-details-list">
                                                        {qualification && (
                                                            <div>
                                                                <FaGraduationCap />

                                                                <span>
                                                                    {qualification}
                                                                </span>
                                                            </div>
                                                        )}

                                                        {experience !==
                                                            null &&
                                                            experience !==
                                                                undefined &&
                                                            experience !==
                                                                "" && (
                                                                <div>
                                                                    <FaBriefcaseMedical />

                                                                    <span>
                                                                        {experience}{" "}
                                                                        {Number(
                                                                            experience
                                                                        ) === 1
                                                                            ? "year"
                                                                            : "years"}{" "}
                                                                        experience
                                                                    </span>
                                                                </div>
                                                            )}

                                                        {location && (
                                                            <div>
                                                                <FaMapMarkerAlt />

                                                                <span>
                                                                    {location}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className="doctor-card-bottom">
                                                        <div className="doctor-fee">
                                                            <span>
                                                                Consultation fee
                                                            </span>

                                                            <strong>
                                                                {fee ||
                                                                    "Contact for fee"}
                                                            </strong>
                                                        </div>

                                                        {doctor?.ratingAvg !==
                                                            undefined &&
                                                            doctor?.ratingAvg !==
                                                                null && (
                                                                <div className="doctor-rating">
                                                                    <FaStar />

                                                                    {Number(
                                                                        doctor.ratingAvg
                                                                    ).toFixed(
                                                                        1
                                                                    )}
                                                                </div>
                                                            )}
                                                    </div>

                                                    {/* ACTION BUTTONS */}

                                                    <div className="doctor-card-actions">
                                                        <button
                                                            type="button"
                                                            className="doctor-outline-button"
                                                            disabled={!id}
                                                            onClick={() =>
                                                                handleViewProfile(
                                                                    doctor
                                                                )
                                                            }
                                                        >
                                                            View Profile
                                                        </button>

                                                        <button
                                                            type="button"
                                                            className="doctor-primary-button"
                                                            disabled={!id}
                                                            onClick={() =>
                                                                handleBookAppointment(
                                                                    doctor
                                                                )
                                                            }
                                                        >
                                                            <FaCalendarCheck />
                                                            Book
                                                        </button>
                                                    </div>

                                                    {/*
                                                    Optional contact button:

                                                    <button
                                                        type="button"
                                                        className="doctor-outline-button"
                                                        disabled={!id}
                                                        onClick={() =>
                                                            handleContactDoctor(
                                                                doctor
                                                            )
                                                        }
                                                    >
                                                        Contact Doctor
                                                    </button>
                                                    */}
                                                </div>
                                            </article>
                                        );
                                    }
                                )}
                            </div>
                        )}
                </section>

                {/* HELP BANNER */}

                <section className="doctor-help-banner">
                    <div className="doctor-help-icon">
                        <FaStethoscope />
                    </div>

                    <div>
                        <h3>
                            Not sure which specialist to choose?
                        </h3>

                        <p>
                            Review each doctor's qualifications and
                            services. For urgent concerns, contact
                            an appropriate healthcare professional
                            directly.
                        </p>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
};

export default Doctor;