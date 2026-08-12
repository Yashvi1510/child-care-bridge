import React, { useState, useEffect } from "react";
import {
    FaClock,
    FaCalendarAlt,
    FaPlus,
    FaTrash,
    FaCheckCircle,
    FaSpinner,
    FaVideo,
    FaMapMarkerAlt,
    FaMoneyBillWave,
    FaSave,
} from "react-icons/fa";
import therapistService from "../../services/therapistService";

const DAYS_OF_WEEK = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
];

const TherapistSchedule = () => {
    const [availability, setAvailability] = useState([]);
    const [consultationModes, setConsultationModes] = useState(["Online", "Offline"]);
    const [consultationFee, setConsultationFee] = useState(700);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    useEffect(() => {
        loadAvailability();
    }, []);

    const loadAvailability = async () => {
        try {
            setLoading(true);
            const res = await therapistService.getAvailability();
            if (res.success) {
                setAvailability(res.availability || []);
                if (res.consultationModes) setConsultationModes(res.consultationModes);
                if (res.consultationFee !== undefined) setConsultationFee(res.consultationFee);
            }
        } catch (err) {
            console.error("Load availability error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleAddSlot = (day) => {
        setAvailability([
            ...availability,
            { day, startTime: "09:00", endTime: "17:00" },
        ]);
    };

    const handleRemoveSlot = (index) => {
        const updated = [...availability];
        updated.splice(index, 1);
        setAvailability(updated);
    };

    const handleSlotChange = (index, field, value) => {
        const updated = [...availability];
        updated[index][field] = value;
        setAvailability(updated);
    };

    const toggleMode = (mode) => {
        if (consultationModes.includes(mode)) {
            if (consultationModes.length === 1) {
                alert("At least one consultation mode must be active.");
                return;
            }
            setConsultationModes(consultationModes.filter((m) => m !== mode));
        } else {
            setConsultationModes([...consultationModes, mode]);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            const res = await therapistService.updateAvailability({
                availability,
                consultationModes,
                consultationFee: Number(consultationFee),
            });
            if (res.success) {
                setMessage("Schedule, consultation modes, and fee updated successfully!");
                setTimeout(() => setMessage(""), 3500);
            }
        } catch (err) {
            console.error("Save availability error:", err);
            alert("Failed to update schedule.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="therapist-schedule-container">
            <div className="section-header">
                <div>
                    <h2>Clinical Schedule & Consultation Settings</h2>
                    <p>
                        Configure your weekly working hours, practice consultation fee, and active therapy modes.
                    </p>
                </div>
            </div>

            {message && (
                <div className="alert-message alert-success">
                    <FaCheckCircle />
                    <span>{message}</span>
                </div>
            )}

            {loading ? (
                <div className="therapist-card card-loading">
                    <FaSpinner className="spin" />
                    <p>Loading schedule configurations...</p>
                </div>
            ) : (
                <form onSubmit={handleSave} className="schedule-form-layout">
                    {/* Settings Row: Modes and Fee */}
                    <div className="therapist-card">
                        <div className="card-header">
                            <div className="card-title-group">
                                <FaMoneyBillWave className="card-title-icon" />
                                <div>
                                    <h3>Consultation Modes & Clinical Fee</h3>
                                    <p>Select how you deliver therapy sessions and your standard fee per session.</p>
                                </div>
                            </div>
                        </div>

                        <div className="settings-split-row">
                            <div className="modes-selector">
                                <label className="setting-label">Consultation Delivery Modes:</label>
                                <div className="modes-buttons">
                                    <button
                                        type="button"
                                        className={`btn-mode-toggle ${consultationModes.includes("Online") ? "active" : ""}`}
                                        onClick={() => toggleMode("Online")}
                                    >
                                        <FaVideo /> Online Video Sessions
                                    </button>
                                    <button
                                        type="button"
                                        className={`btn-mode-toggle ${consultationModes.includes("Offline") ? "active" : ""}`}
                                        onClick={() => toggleMode("Offline")}
                                    >
                                        <FaMapMarkerAlt /> Clinic / In-Person Visits
                                    </button>
                                </div>
                            </div>

                            <div className="fee-input-group">
                                <label className="setting-label">Standard Session Fee (₹ INR):</label>
                                <div className="input-with-symbol">
                                    <span className="currency-symbol">₹</span>
                                    <input
                                        type="number"
                                        min="0"
                                        step="50"
                                        value={consultationFee}
                                        onChange={(e) => setConsultationFee(e.target.value)}
                                        required
                                    />
                                </div>
                                <small className="field-hint">Visible to parents during booking.</small>
                            </div>
                        </div>
                    </div>

                    {/* Weekly Schedule Slots */}
                    <div className="therapist-card">
                        <div className="card-header">
                            <div className="card-title-group">
                                <FaCalendarAlt className="card-title-icon" />
                                <div>
                                    <h3>Weekly Practice Availability</h3>
                                    <p>Define days and hours when parents can schedule therapy sessions with you.</p>
                                </div>
                            </div>
                        </div>

                        <div className="days-slots-list">
                            {DAYS_OF_WEEK.map((day) => {
                                const daySlots = availability
                                    .map((slot, index) => ({ ...slot, originalIndex: index }))
                                    .filter((slot) => slot.day === day);

                                return (
                                    <div key={day} className="day-schedule-row">
                                        <div className="day-name-col">
                                            <strong>{day}</strong>
                                            <span className="slot-count-badge">
                                                {daySlots.length === 0 ? "Off" : `${daySlots.length} slot(s)`}
                                            </span>
                                        </div>

                                        <div className="day-slots-col">
                                            {daySlots.length === 0 ? (
                                                <span className="text-off-day">Not available on this day</span>
                                            ) : (
                                                daySlots.map((slot) => (
                                                    <div key={slot.originalIndex} className="slot-item">
                                                        <input
                                                            type="time"
                                                            value={slot.startTime}
                                                            onChange={(e) =>
                                                                handleSlotChange(slot.originalIndex, "startTime", e.target.value)
                                                            }
                                                            required
                                                        />
                                                        <span>to</span>
                                                        <input
                                                            type="time"
                                                            value={slot.endTime}
                                                            onChange={(e) =>
                                                                handleSlotChange(slot.originalIndex, "endTime", e.target.value)
                                                            }
                                                            required
                                                        />
                                                        <button
                                                            type="button"
                                                            className="btn-remove-slot"
                                                            onClick={() => handleRemoveSlot(slot.originalIndex)}
                                                            title="Delete slot"
                                                        >
                                                            <FaTrash />
                                                        </button>
                                                    </div>
                                                ))
                                            )}
                                        </div>

                                        <div className="day-action-col">
                                            <button
                                                type="button"
                                                className="btn-add-slot"
                                                onClick={() => handleAddSlot(day)}
                                            >
                                                <FaPlus /> Add Slot
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        <div className="form-actions" style={{ marginTop: "2rem" }}>
                            <button
                                type="submit"
                                className="btn-primary-action"
                                disabled={saving}
                            >
                                {saving ? <><FaSpinner className="spin" /> Saving Schedule...</> : <><FaSave /> Save Changes</>}
                            </button>
                        </div>
                    </div>
                </form>
            )}
        </div>
    );
};

export default TherapistSchedule;
