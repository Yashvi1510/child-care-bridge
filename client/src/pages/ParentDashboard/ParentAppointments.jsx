import React, {
    useEffect,
    useState,
} from "react";

import {
    Link,
} from "react-router-dom";

import {
    FaCalendarCheck,
    FaUserMd,
    FaStethoscope,
    FaChild,
    FaClock,
    FaTimes,
    FaSpinner,
} from "react-icons/fa";

import api from "../../services/api";

import "./ParentAppointments.css";

const ParentAppointments =
    () => {
        const [
            appointments,
            setAppointments,
        ] = useState([]);

        const [loading, setLoading] =
            useState(true);

        const [error, setError] =
            useState("");

        const loadAppointments =
            async () => {
                try {
                    setLoading(true);

                    const response =
                        await api.get(
                            "/appointments/my"
                        );

                    if (
                        response.data
                            .success
                    ) {
                        setAppointments(
                            response.data
                                .appointments ||
                            []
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
                        "Unable to load appointments."
                    );
                } finally {
                    setLoading(
                        false
                    );
                }
            };

        useEffect(() => {
            loadAppointments();
        }, []);

        const cancelAppointment =
            async (id) => {
                const confirmed =
                    window.confirm(
                        "Are you sure you want to cancel this appointment?"
                    );

                if (!confirmed) {
                    return;
                }

                try {
                    await api.put(
                        `/appointments/${id}/cancel`
                    );

                    loadAppointments();
                } catch (error) {
                    alert(
                        error.response
                            ?.data
                            ?.message ||
                        "Unable to cancel appointment."
                    );
                }
            };

        if (loading) {
            return (
                <div className="appointments-loading">
                    <FaSpinner className="spin" />
                    Loading appointments...
                </div>
            );
        }

        return (
            <section className="parent-appointments-page">

                <div className="appointments-header">

                    <div>
                        <span>
                            CAREBRIDGE SCHEDULE
                        </span>

                        <h1>
                            My Appointments
                        </h1>

                        <p>
                            Manage your child's
                            therapist and doctor
                            appointments.
                        </p>
                    </div>

                    <FaCalendarCheck />

                </div>

                {error && (
                    <div className="appointments-error">
                        {error}
                    </div>
                )}

                {appointments.length ===
                0 ? (
                    <div className="appointments-empty">

                        <FaCalendarCheck />

                        <h2>
                            No appointments yet
                        </h2>

                        <p>
                            Book a therapist or
                            doctor consultation
                            for your child.
                        </p>

                        <div>

                            <Link
                                to="/parent-dashboard/therapists"
                            >
                                Find Therapist
                            </Link>

                            <Link
                                to="/parent-dashboard/doctors"
                            >
                                Find Doctor
                            </Link>

                        </div>

                    </div>
                ) : (
                    <div className="appointments-list">

                        {appointments.map(
                            (
                                appointment
                            ) => {

                                const professional =
                                    appointment
                                        .professionalType ===
                                    "THERAPIST"
                                        ? appointment.therapist
                                        : appointment.doctor;

                                return (
                                    <article
                                        className="appointment-card"
                                        key={
                                            appointment._id
                                        }
                                    >

                                        <div className="appointment-icon">
                                            {
                                                appointment.professionalType ===
                                                "THERAPIST"
                                                    ? <FaUserMd />
                                                    : <FaStethoscope />
                                            }
                                        </div>

                                        <div className="appointment-main">

                                            <div className="appointment-top">

                                                <div>
                                                    <span>
                                                        {
                                                            appointment.professionalType
                                                        }
                                                    </span>

                                                    <h2>
                                                        {
                                                            professional
                                                                ?.name
                                                        }
                                                    </h2>

                                                    <p>
                                                        {
                                                            professional
                                                                ?.specialization
                                                        }
                                                    </p>
                                                </div>

                                                <strong
                                                    className={`appointment-status ${appointment.status.toLowerCase()}`}
                                                >
                                                    {
                                                        appointment.status
                                                    }
                                                </strong>

                                            </div>

                                            <div className="appointment-meta">

                                                <span>
                                                    <FaChild />
                                                    Child:{" "}
                                                    {
                                                        appointment
                                                            .child
                                                            ?.name
                                                    }
                                                </span>

                                                <span>
                                                    <FaCalendarCheck />
                                                    {
                                                        new Date(
                                                            appointment.appointmentDate
                                                        ).toLocaleDateString()
                                                    }
                                                </span>

                                                <span>
                                                    <FaClock />
                                                    {
                                                        appointment.startTime
                                                    }{" "}
                                                    -
                                                    {
                                                        appointment.endTime
                                                    }
                                                </span>

                                                <span>
                                                    {
                                                        appointment.consultationMode
                                                    }
                                                </span>

                                            </div>

                                            {[
                                                "PENDING",
                                                "CONFIRMED",
                                            ].includes(
                                                appointment.status
                                            ) && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        cancelAppointment(
                                                            appointment._id
                                                        )
                                                    }
                                                >
                                                    <FaTimes />
                                                    Cancel Appointment
                                                </button>
                                            )}

                                            {appointment.notes && (
                                                <div style={{
                                                    marginTop: "12px",
                                                    padding: "10px 14px",
                                                    backgroundColor: "#f0fdf4",
                                                    borderLeft: "4px solid #16a34a",
                                                    borderRadius: "6px",
                                                    fontSize: "0.88rem",
                                                    color: "#166534"
                                                }}>
                                                    <strong>Consultation & Care Notes:</strong>
                                                    <p style={{ margin: "4px 0 0 0", color: "#374151", whiteSpace: "pre-wrap" }}>
                                                        {appointment.notes}
                                                    </p>
                                                </div>
                                            )}

                                        </div>

                                    </article>
                                );
                            }
                        )}

                    </div>
                )}

            </section>
        );
    };

export default ParentAppointments;