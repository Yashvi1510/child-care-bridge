
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  FaArrowLeft,
  FaMapMarkerAlt,
  FaUserMd,
  FaGraduationCap,
  FaBriefcase,
  FaMoneyBillWave,
  FaPhone,
  FaEnvelope,
  FaCalendarCheck,
  FaCheckCircle,
  FaStar,
  FaSpinner,
} from "react-icons/fa";

import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import BackButton from "../../components/BackButton/BackButton";
import api from "../../services/api";

import "./ProfessionalDetails.css";

const getUser = (doctor) => doctor?.user || doctor?.userId || {};

const getDoctorName = (doctor) => {
  const user = getUser(doctor);

  return (
    doctor?.name ||
    user?.name ||
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
    "Doctor"
  );
};

const getLocation = (doctor) => {
  const location = doctor?.location;

  if (typeof location === "string") return location;

  return [
    location?.address,
    location?.city,
    location?.state,
  ]
    .filter(Boolean)
    .join(", ") ||
    [
      doctor?.address?.address,
      doctor?.city,
      doctor?.state,
    ]
      .filter(Boolean)
      .join(", ") ||
    "Location not provided";
};

const getPhoto = (doctor) => {
  const user = getUser(doctor);

  return (
    doctor?.profileImage ||
    doctor?.photo ||
    doctor?.image ||
    user?.profileImage ||
    user?.avatar ||
    ""
  );
};

const getDoctorId = (doctor) =>
  doctor?._id || doctor?.id || doctor?.doctorId?._id || doctor?.doctorId;

const ProfessionalDetails = () => {
  const { type, id } = useParams();
  const navigate = useNavigate();

  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchDoctor = async () => {
      setLoading(true);
      setError("");

      try {
        // First try the individual doctor's public profile endpoint.
        let response;

        try {
          response = await api.get(`/doctors/${id}`);
        } catch {
          // Fallback: retrieve the public directory and find this doctor.
          response = await api.get("/doctors");

          const data = response?.data;
          const doctors = Array.isArray(data)
            ? data
            : data?.doctors || data?.data || [];

          const found = doctors.find(
            (item) => String(getDoctorId(item)) === String(id)
          );

          if (!found) {
            throw new Error("Doctor profile could not be found.");
          }

          if (active) setDoctor(found);
          return;
        }

        const data = response?.data;
        const result = data?.doctor || data?.data || data;

        if (!result || typeof result !== "object") {
          throw new Error("Doctor profile could not be found.");
        }

        if (active) setDoctor(result);
      } catch (err) {
        if (active) {
          setError(
            err?.response?.status === 404
              ? "This doctor's profile could not be found."
              : err?.message ||
                  "Unable to load the doctor's profile. Please try again."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    if (type !== "doctor" || !id) {
      setError("Invalid doctor profile link.");
      setLoading(false);
    } else {
      fetchDoctor();
    }

    return () => {
      active = false;
    };
  }, [id, type]);

  const handleBookAppointment = () => {
    const token =
      localStorage.getItem("ccb_token") ||
      localStorage.getItem("token");

    const appointmentPath =
      `/parent-dashboard/book-appointment/doctor/${id}`;

    if (!token) {
      navigate("/login", {
        state: { from: appointmentPath },
      });
      return;
    }

    navigate(appointmentPath);
  };

  const handleRetry = () => {
    window.location.reload();
  };

  const user = getUser(doctor);
  const name = doctor ? getDoctorName(doctor) : "Doctor";

  const specialization =
    doctor?.specialization ||
    doctor?.speciality ||
    doctor?.specialty ||
    "Medical Specialist";

  const qualification =
    doctor?.qualification ||
    doctor?.qualifications ||
    doctor?.education ||
    "";

  const experience =
    doctor?.experience ??
    doctor?.yearsOfExperience ??
    doctor?.experienceYears;

  const fee =
    doctor?.consultationFee ??
    doctor?.consultationFees ??
    doctor?.fee ??
    doctor?.fees;

  const email = doctor?.email || user?.email || "";
  const phone = doctor?.phone || user?.phone || "";
  const location = doctor ? getLocation(doctor) : "";

  const about =
    doctor?.about ||
    doctor?.bio ||
    doctor?.description ||
    doctor?.professionalSummary ||
    "";

  const verified =
    doctor?.verificationStatus === "verified" ||
    doctor?.isVerified === true ||
    doctor?.verified === true;

  const photo = doctor ? getPhoto(doctor) : "";

  return (
    <>
      <Navbar />

      <main className="professional-details-page">
        <div className="professional-details-container">
          <div style={{ marginBottom: "16px" }}>
            <BackButton fallbackPath="/Doctor" label="Back to Doctors" />
          </div>

          {loading ? (
            <div className="professional-state">
              <FaSpinner className="professional-spinner" />
              <h2>Loading doctor profile...</h2>
              <p>Please wait while we fetch the details.</p>
            </div>
          ) : error ? (
            <div className="professional-state professional-error">
              <FaUserMd />
              <h2>Profile unavailable</h2>
              <p>{error}</p>
              <button type="button" onClick={handleRetry}>
                Try Again
              </button>
            </div>
          ) : doctor ? (
            <>
              <section className="professional-profile-hero">
                <div className="professional-profile-photo">
                  {photo ? (
                    <img
                      src={photo}
                      alt={name}
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  ) : (
                    <FaUserMd />
                  )}
                </div>

                <div className="professional-profile-intro">
                  <div className="professional-profile-badges">
                    {verified && (
                      <span className="professional-verified">
                        <FaCheckCircle />
                        Verified Doctor
                      </span>
                    )}
                    <span className="professional-role-badge">
                      Doctor Profile
                    </span>
                  </div>

                  <h1>{name}</h1>
                  <p className="professional-specialization">
                    {specialization}
                  </p>

                  {qualification && (
                    <p className="professional-qualification">
                      <FaGraduationCap />
                      {Array.isArray(qualification)
                        ? qualification.join(", ")
                        : typeof qualification === "string"
                          ? qualification
                          : qualification?.name || "Qualification available"}
                    </p>
                  )}

                  <p className="professional-location">
                    <FaMapMarkerAlt />
                    {location}
                  </p>

                  <button
                    type="button"
                    className="professional-book-button"
                    onClick={handleBookAppointment}
                  >
                    <FaCalendarCheck />
                    Book Appointment
                  </button>
                </div>
              </section>

              <section className="professional-info-grid">
                <article className="professional-info-card">
                  <span className="professional-info-icon">
                    <FaBriefcase />
                  </span>
                  <div>
                    <p>Experience</p>
                    <h3>
                      {experience !== undefined &&
                      experience !== null &&
                      experience !== ""
                        ? `${experience} years`
                        : "Not provided"}
                    </h3>
                  </div>
                </article>

                <article className="professional-info-card">
                  <span className="professional-info-icon">
                    <FaMoneyBillWave />
                  </span>
                  <div>
                    <p>Consultation Fee</p>
                    <h3>
                      {fee !== undefined && fee !== null && fee !== ""
                        ? `₹${fee}`
                        : "Contact for fee"}
                    </h3>
                  </div>
                </article>

                <article className="professional-info-card">
                  <span className="professional-info-icon">
                    <FaMapMarkerAlt />
                  </span>
                  <div>
                    <p>Practice Location</p>
                    <h3>{location}</h3>
                  </div>
                </article>

                <article className="professional-info-card">
                  <span className="professional-info-icon">
                    <FaStar />
                  </span>
                  <div>
                    <p>Rating</p>
                    <h3>
                      {doctor?.ratingAvg ??
                        doctor?.rating ??
                        "Not rated yet"}
                    </h3>
                  </div>
                </article>
              </section>

              <section className="professional-content-card">
                <h2>About the Doctor</h2>
                <p>
                  {about ||
                    "A detailed professional biography has not been added yet."}
                </p>
              </section>

              <section className="professional-content-card">
                <h2>Professional Information</h2>

                <div className="professional-contact-list">
                  {qualification && (
                    <div>
                      <FaGraduationCap />
                      <span>
                        <strong>Qualifications</strong>
                        {Array.isArray(qualification)
                          ? qualification.join(", ")
                          : typeof qualification === "string"
                            ? qualification
                            : qualification?.name || "Not provided"}
                      </span>
                    </div>
                  )}

                  <div>
                    <FaBriefcase />
                    <span>
                      <strong>Specialization</strong>
                      {specialization}
                    </span>
                  </div>

                  {email && (
                    <div>
                      <FaEnvelope />
                      <span>
                        <strong>Email</strong>
                        {email}
                      </span>
                    </div>
                  )}

                  {phone && (
                    <div>
                      <FaPhone />
                      <span>
                        <strong>Contact Number</strong>
                        {phone}
                      </span>
                    </div>
                  )}

                  <div>
                    <FaMapMarkerAlt />
                    <span>
                      <strong>Clinic / Practice Address</strong>
                      {location}
                    </span>
                  </div>
                </div>
              </section>

              <section className="professional-cta">
                <div>
                  <h2>Ready to connect with {name}?</h2>
                  <p>
                    Book an appointment to discuss your child's care needs.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleBookAppointment}
                >
                  <FaCalendarCheck />
                  Book Appointment
                </button>
              </section>
            </>
          ) : null}
        </div>
      </main>

      <Footer />
    </>
  );
};

export default ProfessionalDetails;
