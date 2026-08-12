import React, { useState, useEffect } from "react";
import {
    FaClock,
    FaPlus,
    FaTrash,
    FaSave,
    FaCheck,
    FaExclamationTriangle,
    FaSpinner,
    FaCalendarCheck,
    FaVideo,
    FaHospital,
    FaInfoCircle,
} from "react-icons/fa";
import doctorService from "../../services/doctorService";

const DAYS_OF_WEEK = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
];

const DoctorSchedule = () => {
    const [availability, setAvailability] = useState([]);
    const [consultationModes, setConsultationModes] = useState(["Offline", "Online"]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Slot creation state
    const [selectedDay, setSelectedDay] = useState("Monday");
    const [startTime, setStartTime] = useState("09:00");
    const [endTime, setEndTime] = useState("13:00");

    useEffect(() => {
        loadAvailability();
    }, []);

    const loadAvailability = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await doctorService.getAvailability();
            if (res.success) {
                setAvailability(res.availability || []);
                if (res.consultationModes?.length) {
                    setConsultationModes(res.consultationModes);
                }
            }
        } catch (err) {
            console.error("Load availability error:", err);
            setError(err.response?.data?.message || "Failed to load schedule availability.");
        } finally {
            setLoading(false);
        }
    };

    const handleAddSlot = (e) => {
        e.preventDefault();
        setError("");

        if (!startTime || !endTime) {
            setError("Please specify both start and end time.");
            return;
        }

        if (startTime >= endTime) {
            setError("Start time must be earlier than end time.");
            return;
        }

        // Check if slot already exists
        const exists = availability.some(
            (slot) =>
                slot.day === selectedDay &&
                slot.startTime === startTime &&
                slot.endTime === endTime
        );

        if (exists) {
            setError("This schedule time slot already exists.");
            return;
        }

        const newSlot = {
            day: selectedDay,
            startTime,
            endTime,
        };

        setAvailability([...availability, newSlot]);
        setSuccess(`Added slot for ${selectedDay} (${startTime} - ${endTime}). Click 'Save Schedule' to persist changes.`);
    };

    const handleRemoveSlot = (index) => {
        const updated = [...availability];
        updated.splice(index, 1);
        setAvailability(updated);
    };

    const toggleMode = (mode) => {
        if (consultationModes.includes(mode)) {
            if (consultationModes.length === 1) {
                setError("At least one consultation mode must be enabled.");
                return;
            }
            setConsultationModes(consultationModes.filter((m) => m !== mode));
        } else {
            setConsultationModes([...consultationModes, mode]);
        }
    };

    const handleSaveSchedule = async () => {
        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const res = await doctorService.updateAvailability({
                availability,
                consultationModes,
            });

            if (res.success) {
                setSuccess("Your weekly availability schedule has been updated successfully.");
                setAvailability(res.availability || availability);
            }
        } catch (err) {
            console.error("Save availability error:", err);
            setError(err.response?.data?.message || "Failed to save schedule.");
        } finally {
            setSaving(false);
        }
    };

    const loadDefaultSchedule = () => {
        const defaults = [
            { day: "Monday", startTime: "09:00", endTime: "13:00" },
            { day: "Monday", startTime: "14:00", endTime: "18:00" },
            { day: "Tuesday", startTime: "09:00", endTime: "13:00" },
            { day: "Tuesday", startTime: "14:00", endTime: "18:00" },
            { day: "Wednesday", startTime: "09:00", endTime: "13:00" },
            { day: "Wednesday", startTime: "14:00", endTime: "18:00" },
            { day: "Thursday", startTime: "09:00", endTime: "13:00" },
            { day: "Thursday", startTime: "14:00", endTime: "18:00" },
            { day: "Friday", startTime: "09:00", endTime: "13:00" },
            { day: "Friday", startTime: "14:00", endTime: "18:00" },
            { day: "Saturday", startTime: "10:00", endTime: "14:00" },
        ];
        setAvailability(defaults);
        setSuccess("Standard full-time clinic schedule loaded. Click 'Save Schedule' to apply.");
    };

    return (
        <div className="doctor-schedule-page">
            <div className="page-header-row">
                <div>
                    <h1>Doctor Schedule & Working Hours</h1>
                    <p>Configure weekly consultation hours and available parent booking slots.</p>
                </div>

                <div className="header-actions-row">
                    <button className="btn-secondary-sm" onClick={loadDefaultSchedule}>
                        Load Standard Hours
                    </button>
                    <button
                        className="btn-primary-sm"
                        onClick={handleSaveSchedule}
                        disabled={saving}
                    >
                        {saving ? (
                            <>
                                <FaSpinner className="spin" /> Saving...
                            </>
                        ) : (
                            <>
                                <FaSave /> Save Schedule
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Alerts */}
            {error && (
                <div className="doc-form-alert alert-error">
                    <FaExclamationTriangle />
                    <span>{error}</span>
                </div>
            )}
            {success && (
                <div className="doc-form-alert alert-success">
                    <FaCheck />
                    <span>{success}</span>
                </div>
            )}

            {/* Consultation Modes Selector */}
            <div className="schedule-panel modes-panel">
                <div className="panel-subhead">
                    <FaCalendarCheck />
                    <div>
                        <h3>Permitted Consultation Modes</h3>
                        <p>Select which types of appointments parents are allowed to book with you.</p>
                    </div>
                </div>

                <div className="modes-toggles-row">
                    <div
                        className={`mode-toggle-card ${consultationModes.includes("Online") ? "active" : ""}`}
                        onClick={() => toggleMode("Online")}
                    >
                        <FaVideo />
                        <div>
                            <strong>Online Video Consultation</strong>
                            <small>Secure telehealth video sessions</small>
                        </div>
                        <input
                            type="checkbox"
                            checked={consultationModes.includes("Online")}
                            readOnly
                        />
                    </div>

                    <div
                        className={`mode-toggle-card ${consultationModes.includes("Offline") ? "active" : ""}`}
                        onClick={() => toggleMode("Offline")}
                    >
                        <FaHospital />
                        <div>
                            <strong>In-Clinic / Hospital Visit</strong>
                            <small>Physical examination at your clinic</small>
                        </div>
                        <input
                            type="checkbox"
                            checked={consultationModes.includes("Offline")}
                            readOnly
                        />
                    </div>
                </div>
            </div>

            {/* Add New Slot Form */}
            <div className="schedule-panel add-slot-panel">
                <div className="panel-subhead">
                    <FaClock />
                    <div>
                        <h3>Add Working Time Slot</h3>
                        <p>Choose a day and define your start and finish hours.</p>
                    </div>
                </div>

                <form onSubmit={handleAddSlot} className="add-slot-form">
                    <div className="slot-input-group">
                        <label>Day of the Week</label>
                        <select
                            value={selectedDay}
                            onChange={(e) => setSelectedDay(e.target.value)}
                        >
                            {DAYS_OF_WEEK.map((day) => (
                                <option key={day} value={day}>
                                    {day}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="slot-input-group">
                        <label>Start Time</label>
                        <input
                            type="time"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                        />
                    </div>

                    <div className="slot-input-group">
                        <label>End Time</label>
                        <input
                            type="time"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                        />
                    </div>

                    <button type="submit" className="btn-add-slot">
                        <FaPlus /> Add Time Slot
                    </button>
                </form>
            </div>

            {/* Weekly Schedule Days Grid */}
            <div className="schedule-panel weekly-grid-panel">
                <div className="panel-subhead">
                    <FaCalendarCheck />
                    <div>
                        <h3>Configured Weekly Time Slots</h3>
                        <p>Parents will only be able to book appointments within these scheduled intervals.</p>
                    </div>
                </div>

                <div className="days-slots-container">
                    {DAYS_OF_WEEK.map((day) => {
                        const daySlots = availability.filter((slot) => slot.day === day);

                        return (
                            <div key={day} className={`day-slot-column ${daySlots.length === 0 ? "day-empty" : ""}`}>
                                <div className="day-column-header">
                                    <h4>{day}</h4>
                                    <span className="slot-count-badge">
                                        {daySlots.length} slot{daySlots.length === 1 ? "" : "s"}
                                    </span>
                                </div>

                                <div className="day-slots-list">
                                    {daySlots.length === 0 ? (
                                        <p className="no-slots-note">Clinic Closed / Off</p>
                                    ) : (
                                        daySlots.map((slot, index) => {
                                            const globalIndex = availability.findIndex(
                                                (s) =>
                                                    s.day === slot.day &&
                                                    s.startTime === slot.startTime &&
                                                    s.endTime === slot.endTime
                                            );

                                            return (
                                                <div key={index} className="slot-pill">
                                                    <FaClock />
                                                    <span>{slot.startTime} - {slot.endTime}</span>
                                                    <button
                                                        type="button"
                                                        className="btn-remove-slot"
                                                        onClick={() => handleRemoveSlot(globalIndex)}
                                                        title="Remove this slot"
                                                    >
                                                        <FaTrash />
                                                    </button>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Helpful Scheduling Info */}
            <div className="compliance-info-card">
                <FaInfoCircle />
                <div>
                    <strong>Double-Booking & Slot Conflict Protection:</strong>
                    <p>
                        The backend verifies doctor availability before accepting any parent consultation. Once a parent books a specific 30-minute block within your window, it is locked immediately to prevent conflicting reservations.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default DoctorSchedule;
