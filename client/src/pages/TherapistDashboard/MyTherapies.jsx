import React, { useEffect, useState } from "react";
import {
    FaPlus,
    FaEdit,
    FaTrash,
    FaClock,
    FaRupeeSign,
    FaCheckCircle,
    FaHourglassHalf,
    FaTimesCircle,
} from "react-icons/fa";

import api from "../../services/api";

import "./MyTherapies.css";

const initialForm = {
    name: "",
    category: "Speech & Language",
    description: "",
    duration: 45,
    fee: "",
    ageGroup: "",
    mode: "Both",
    experienceRequired: "",
};

const categories = [
    "Speech & Language",
    "Occupational",
    "Physical",
    "Sensory Integration",
    "Behavioral",
    "Cognitive Development",
    "Social Skills",
    "Developmental",
    "Feeding",
    "Learning Support",
];

const MyTherapies = () => {
    const [therapies, setTherapies] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(initialForm);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");

    const fetchTherapies = async () => {
        try {
            setLoading(true);

            const response = await api.get("/therapies/my");

            setTherapies(response.data.therapies || []);
        } catch (error) {
            console.error(error);

            setMessage(
                error.response?.data?.message ||
                "Unable to load therapies"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTherapies();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            if (editingId) {
                await api.put(
                    `/therapies/${editingId}`,
                    formData
                );

                setMessage(
                    "Therapy updated and sent for admin approval."
                );
            } else {
                await api.post(
                    "/therapies",
                    formData
                );

                setMessage(
                    "Therapy created and sent for admin approval."
                );
            }

            setFormData(initialForm);
            setEditingId(null);
            setShowForm(false);

            fetchTherapies();
        } catch (error) {
            console.error(error);

            setMessage(
                error.response?.data?.message ||
                "Unable to save therapy"
            );
        }
    };

    const handleEdit = (therapy) => {
        setEditingId(therapy._id);

        setFormData({
            name: therapy.name || "",
            category: therapy.category || "Speech & Language",
            description: therapy.description || "",
            duration: therapy.duration || 45,
            fee: therapy.fee || "",
            ageGroup: therapy.ageGroup || "",
            mode: therapy.mode || "Both",
            experienceRequired:
                therapy.experienceRequired || "",
        });

        setShowForm(true);
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this therapy?"
        );

        if (!confirmed) return;

        try {
            await api.delete(`/therapies/${id}`);

            setMessage("Therapy deleted successfully.");

            fetchTherapies();
        } catch (error) {
            console.error(error);

            setMessage(
                error.response?.data?.message ||
                "Unable to delete therapy"
            );
        }
    };

    const getStatusIcon = (status) => {
        if (status === "approved") {
            return <FaCheckCircle />;
        }

        if (status === "rejected") {
            return <FaTimesCircle />;
        }

        return <FaHourglassHalf />;
    };

    return (
        <div className="my-therapies-page">

            <div className="therapies-header">

                <div>
                    <span>THERAPIST SERVICES</span>

                    <h1>My Therapies</h1>

                    <p>
                        Create and manage the therapy services
                        you provide to children and parents.
                    </p>
                </div>

                <button
                    className="add-therapy-btn"
                    onClick={() => {
                        setEditingId(null);
                        setFormData(initialForm);
                        setShowForm(true);
                    }}
                >
                    <FaPlus />
                    Add Therapy
                </button>

            </div>

            {message && (
                <div className="therapy-message">
                    {message}
                </div>
            )}

            {showForm && (
                <div className="therapy-form-card">

                    <div className="form-title">
                        <h2>
                            {editingId
                                ? "Edit Therapy"
                                : "Add New Therapy"}
                        </h2>

                        <button
                            onClick={() => {
                                setShowForm(false);
                                setEditingId(null);
                            }}
                        >
                            ×
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>

                        <div className="form-grid">

                            <div className="form-group">
                                <label>
                                    Therapy Name
                                </label>

                                <input
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Speech Therapy"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Category
                                </label>

                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                >
                                    {categories.map(
                                        (category) => (
                                            <option
                                                key={category}
                                                value={category}
                                            >
                                                {category}
                                            </option>
                                        )
                                    )}
                                </select>
                            </div>

                            <div className="form-group full">
                                <label>
                                    Description
                                </label>

                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Describe this therapy..."
                                    rows="4"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Duration (minutes)
                                </label>

                                <input
                                    type="number"
                                    name="duration"
                                    min="15"
                                    value={formData.duration}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Fee (₹)
                                </label>

                                <input
                                    type="number"
                                    name="fee"
                                    min="0"
                                    value={formData.fee}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Age Group
                                </label>

                                <input
                                    name="ageGroup"
                                    value={formData.ageGroup}
                                    onChange={handleChange}
                                    placeholder="e.g. 3-8 years"
                                    required
                                />
                            </div>

                            <div className="form-group">
                                <label>
                                    Mode
                                </label>

                                <select
                                    name="mode"
                                    value={formData.mode}
                                    onChange={handleChange}
                                >
                                    <option value="Online">
                                        Online
                                    </option>

                                    <option value="In-Person">
                                        In-Person
                                    </option>

                                    <option value="Both">
                                        Both
                                    </option>
                                </select>
                            </div>

                            <div className="form-group full">
                                <label>
                                    Experience Required
                                </label>

                                <input
                                    name="experienceRequired"
                                    value={
                                        formData.experienceRequired
                                    }
                                    onChange={handleChange}
                                    placeholder="e.g. 2+ years"
                                />
                            </div>

                        </div>

                        <div className="form-actions">

                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>

                            <button type="submit">
                                {editingId
                                    ? "Update Therapy"
                                    : "Create Therapy"}
                            </button>

                        </div>

                    </form>
                </div>
            )}

            <div className="therapy-list">

                {loading ? (
                    <div className="empty-therapy">
                        Loading therapies...
                    </div>
                ) : therapies.length === 0 ? (
                    <div className="empty-therapy">
                        <FaPlus />

                        <h3>
                            No therapies added yet
                        </h3>

                        <p>
                            Add your first therapy service.
                        </p>
                    </div>
                ) : (
                    therapies.map((therapy) => (
                        <div
                            className="therapy-card"
                            key={therapy._id}
                        >

                            <div className="therapy-card-top">

                                <div>
                                    <span className="therapy-category">
                                        {therapy.category}
                                    </span>

                                    <h2>
                                        {therapy.name}
                                    </h2>
                                </div>

                                <div
                                    className={`therapy-status ${therapy.status}`}
                                >
                                    {getStatusIcon(
                                        therapy.status
                                    )}

                                    {therapy.status}
                                </div>

                            </div>

                            <p className="therapy-description">
                                {therapy.description}
                            </p>

                            <div className="therapy-info">

                                <span>
                                    <FaClock />
                                    {therapy.duration} min
                                </span>

                                <span>
                                    <FaRupeeSign />
                                    {therapy.fee}
                                </span>

                                <span>
                                    {therapy.ageGroup}
                                </span>

                                <span>
                                    {therapy.mode}
                                </span>

                            </div>

                            {therapy.status === "rejected" &&
                                therapy.adminComment && (
                                    <div className="rejection-message">
                                        <strong>
                                            Admin feedback:
                                        </strong>{" "}
                                        {therapy.adminComment}
                                    </div>
                                )}

                            <div className="therapy-actions">

                                <button
                                    onClick={() =>
                                        handleEdit(therapy)
                                    }
                                >
                                    <FaEdit />
                                    Edit
                                </button>

                                <button
                                    className="delete"
                                    onClick={() =>
                                        handleDelete(
                                            therapy._id
                                        )
                                    }
                                >
                                    <FaTrash />
                                    Delete
                                </button>

                            </div>

                        </div>
                    ))
                )}

            </div>

        </div>
    );
};

export default MyTherapies;