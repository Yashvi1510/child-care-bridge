import React, {
    useEffect,
    useState,
} from "react";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

import {
    FaCalendarCheck,
    FaChild,
    FaClock,
    FaSpinner,
    FaArrowRight,
} from "react-icons/fa";

import api from "../../services/api";
import BackButton from "../../components/BackButton/BackButton";

import "./BookAppointment.css";

const BookAppointment =
    () => {
        const {
            type,
            id,
        } = useParams();

        const navigate =
            useNavigate();

        const [professional, setProfessional] =
            useState(null);

        const [children, setChildren] =
            useState([]);

        const [loading, setLoading] =
            useState(true);

        const [submitting, setSubmitting] =
            useState(false);

        const [error, setError] =
            useState("");

        const [form, setForm] =
            useState({
                childId: "",
                appointmentDate: "",
                startTime: "10:00",
                endTime: "10:30",
                consultationMode:
                    "Offline",
                reason: "",
                notes: "",
            });

        const normalizedType = String(type || "").toUpperCase();
        const isTherapist = normalizedType === "THERAPIST";

        const [resolvedType, setResolvedType] = useState(normalizedType);

        const loadData =
            async () => {
                try {
                    setLoading(true);

                    let professionalData = null;
                    let activeType = normalizedType;

                    const childrenPromise = api.get("/children");

                    try {
                        const profRes = await api.get(
                            isTherapist
                                ? `/therapists/${id}`
                                : `/doctors/${id}`
                        );
                        professionalData =
                            profRes.data.therapist ||
                            profRes.data.doctor ||
                            profRes.data.data;
                        if (profRes.data.professionalType) {
                            activeType = profRes.data.professionalType.toUpperCase();
                        }
                    } catch (primaryErr) {
                        try {
                            const fallbackRes = await api.get(
                                isTherapist
                                    ? `/doctors/${id}`
                                    : `/therapists/${id}`
                            );
                            professionalData =
                                fallbackRes.data.therapist ||
                                fallbackRes.data.doctor ||
                                fallbackRes.data.data;
                            if (fallbackRes.data.professionalType) {
                                activeType = fallbackRes.data.professionalType.toUpperCase();
                            } else {
                                activeType = isTherapist ? "DOCTOR" : "THERAPIST";
                            }
                        } catch {
                            throw primaryErr;
                        }
                    }

                    const childrenResponse = await childrenPromise;

                    setProfessional(professionalData);
                    setResolvedType(activeType);
                    setChildren(
                        childrenResponse.data?.children || []
                    );
                } catch (error) {
                    console.error(
                        error
                    );

                    setError(
                        error.response
                            ?.data
                            ?.message ||
                        "Unable to load booking information."
                    );
                } finally {
                    setLoading(
                        false
                    );
                }
            };

        useEffect(() => {
            loadData();
        }, [
            type,
            id,
        ]);

        const handleChange =
            (event) => {
                setForm({
                    ...form,
                    [event.target.name]:
                        event.target.value,
                });
            };

        const handleSubmit =
            async (event) => {
                event.preventDefault();

                setError("");

                if (
                    !form.childId
                ) {
                    setError(
                        "Please select a child."
                    );
                    return;
                }

                if (
                    !form.appointmentDate
                ) {
                    setError(
                        "Please select an appointment date."
                    );
                    return;
                }

                try {
                    setSubmitting(
                        true
                    );

                    const response =
                        await api.post(
                            "/appointments",
                            {
                                childId:
                                    form.childId,

                                professionalType:
                                    resolvedType || normalizedType,

                                professionalId:
                                    id,

                                appointmentDate:
                                    form.appointmentDate,

                                startTime:
                                    form.startTime,

                                endTime:
                                    form.endTime,

                                consultationMode:
                                    form.consultationMode,

                                reason:
                                    form.reason,

                                notes:
                                    form.notes,
                            }
                        );

                    if (
                        response.data
                            .success
                    ) {
                        alert(
                            "Appointment booked successfully."
                        );

                        navigate(
                            "/parent-dashboard/appointments"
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
                        "Unable to book appointment."
                    );
                } finally {
                    setSubmitting(
                        false
                    );
                }
            };

        if (loading) {
            return (
                <div className="booking-loading">
                    <FaSpinner className="spin" />
                    Loading...
                </div>
            );
        }

        if (!professional) {
            return (
                <div className="booking-error">
                    Professional not found.
                </div>
            );
        }

        return (
            <section className="booking-page">

                <div style={{ marginBottom: "16px" }}>
                    <BackButton fallbackPath="/parent-dashboard/appointments" label="Back to Appointments" />
                </div>

                <div className="booking-header">

                    <div>
                        <span>
                            CAREBRIDGE APPOINTMENT
                        </span>

                        <h1>
                            Book Consultation
                        </h1>

                        <p>
                            Schedule a consultation
                            for your child.
                        </p>
                    </div>

                    <FaCalendarCheck />

                </div>

                <div className="booking-grid">

                    <div className="booking-professional-card">

                        <div className="booking-professional-avatar">

                            {professional.profileImage ? (
                                <img
                                    src={
                                        professional.profileImage
                                    }
                                    alt={
                                        professional.name
                                    }
                                />
                            ) : (
                                <FaChild />
                            )}

                        </div>

                        <h2>
                            {
                                professional.name
                            }
                        </h2>

                        <span>
                            {
                                professional.specialization
                            }
                        </span>

                        <strong>
                            ₹
                            {
                                professional.consultationFee
                            }
                        </strong>

                    </div>

                    <form
                        className="booking-form"
                        onSubmit={
                            handleSubmit
                        }
                    >

                        {error && (
                            <div className="booking-error-box">
                                {error}
                            </div>
                        )}

                        <label>
                            Select Child

                            <select
                                name="childId"
                                value={
                                    form.childId
                                }
                                onChange={
                                    handleChange
                                }
                            >
                                <option value="">
                                    Select child
                                </option>

                                {children.map(
                                    (
                                        child
                                    ) => (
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
                        </label>

                        <label>
                            Appointment Date

                            <input
                                type="date"
                                name="appointmentDate"
                                value={
                                    form.appointmentDate
                                }
                                min={
                                    new Date()
                                        .toISOString()
                                        .split(
                                            "T"
                                        )[0]
                                }
                                onChange={
                                    handleChange
                                }
                            />
                        </label>

                        <div className="booking-time-grid">

                            <label>
                                Start Time

                                <input
                                    type="time"
                                    name="startTime"
                                    value={
                                        form.startTime
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />
                            </label>

                            <label>
                                End Time

                                <input
                                    type="time"
                                    name="endTime"
                                    value={
                                        form.endTime
                                    }
                                    onChange={
                                        handleChange
                                    }
                                />
                            </label>

                        </div>

                        <label>
                            Consultation Mode

                            <select
                                name="consultationMode"
                                value={
                                    form.consultationMode
                                }
                                onChange={
                                    handleChange
                                }
                            >
                                {(
                                    professional
                                        .consultationModes ||
                                    [
                                        "Offline",
                                    ]
                                ).map(
                                    (
                                        mode
                                    ) => (
                                        <option
                                            key={
                                                mode
                                            }
                                            value={
                                                mode
                                            }
                                        >
                                            {mode}
                                        </option>
                                    )
                                )}
                            </select>
                        </label>

                        <label>
                            Reason for Consultation

                            <textarea
                                name="reason"
                                value={
                                    form.reason
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Briefly describe what support you are looking for..."
                            />
                        </label>

                        <label>
                            Additional Notes

                            <textarea
                                name="notes"
                                value={
                                    form.notes
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Any additional information..."
                            />
                        </label>

                        <div className="booking-notice">
                            <FaClock />

                            <span>
                                Your appointment
                                request will be
                                created as pending
                                until the professional
                                confirms it.
                            </span>
                        </div>

                        <button
                            type="submit"
                            disabled={
                                submitting
                            }
                        >
                            {submitting ? (
                                <>
                                    <FaSpinner className="spin" />
                                    Booking...
                                </>
                            ) : (
                                <>
                                    Confirm Appointment
                                    <FaArrowRight />
                                </>
                            )}
                        </button>

                    </form>

                </div>

            </section>
        );
    };

export default BookAppointment;