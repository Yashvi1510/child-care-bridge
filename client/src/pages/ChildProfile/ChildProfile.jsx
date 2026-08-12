import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    FaArrowLeft,
    FaBaby,
    FaCalendarAlt,
    FaVenusMars,
    FaRulerVertical,
    FaWeight,
    FaTint,
    FaAllergies,
    FaHeartbeat,
    FaNotesMedical,
    FaPlus,
    FaTrash,
    FaSave,
    FaEdit,
    FaUserMd,
    FaPhone,
    FaCamera,
} from "react-icons/fa";

import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUrl";

import "./ChildProfile.css";


const ChildProfile = () => {

    const { childId } = useParams();

    const navigate = useNavigate();


    // ==========================================
    // STATE
    // ==========================================

    const [child, setChild] = useState(null);

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");

    const [success, setSuccess] = useState("");

    const [editMode, setEditMode] = useState(false);
    const [uploadingPhoto, setUploadingPhoto] = useState(false);

    const handlePhotoUpload = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const uploadFormData = new FormData();
        uploadFormData.append("photo", file);

        try {
            setUploadingPhoto(true);
            setError("");
            const res = await api.post(`/children/${childId}/photo`, uploadFormData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            if (res.data?.success) {
                setChild((prev) => ({
                    ...prev,
                    profileImage: res.data.profileImage || res.data.child?.profileImage,
                }));
                setSuccess("Child profile photo updated!");
                window.dispatchEvent(new Event("userProfileUpdated"));
            }
        } catch (err) {
            console.error("Child photo upload failed:", err);
            setError(err.response?.data?.message || "Failed to upload photo");
        } finally {
            setUploadingPhoto(false);
        }
    };


    // ==========================================
    // FORM
    // ==========================================

    const [formData, setFormData] = useState({
        name: "",
        dob: "",
        gender: "",
        height: "",
        weight: "",
        bloodGroup: "",
        allergies: "",
        medicalHistory: "",
        therapyHistory: "",
        emergencyName: "",
        emergencyPhone: "",
        emergencyRelation: "",
    });


    // ==========================================
    // FETCH CHILD
    // ==========================================

    useEffect(() => {

        fetchChild();

    }, [childId]);


    const fetchChild = async () => {

        try {

            setLoading(true);

            setError("");

            const response =
                await api.get(
                    `/children/${childId}`
                );

            const data = response.data;

            if (!data.success) {

                setError(
                    data.message ||
                    "Unable to load child profile."
                );

                return;
            }

            const childData = data.child;

            setChild(childData);

            populateForm(childData);

        } catch (error) {

            console.error(
                "Fetch child error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Unable to load child profile."
            );

        } finally {

            setLoading(false);

        }
    };


    // ==========================================
    // POPULATE FORM
    // ==========================================

    const populateForm = (data) => {

        setFormData({

            name:
                data.name || "",

            dob:
                data.dob
                    ? data.dob.substring(0, 10)
                    : "",

            gender:
                data.gender || "",

            height:
                data.height ?? "",

            weight:
                data.weight ?? "",

            bloodGroup:
                data.bloodGroup || "",

            allergies:
                data.allergies?.join(", ") || "",

            medicalHistory:
                data.medicalHistory
                    ?.map(
                        (item) =>
                            `${item.condition}${item.details ? ` - ${item.details}` : ""}`
                    )
                    .join(", ") || "",

            therapyHistory:
                data.therapyHistory
                    ?.map(
                        (item) =>
                            `${item.therapyType}${item.therapistName ? ` - ${item.therapistName}` : ""}`
                    )
                    .join(", ") || "",

            emergencyName:
                data.emergencyContact?.name ||
                "",

            emergencyPhone:
                data.emergencyContact?.phone ||
                "",

            emergencyRelation:
                data.emergencyContact?.relation ||
                "",
        });
    };


    // ==========================================
    // HANDLE INPUT
    // ==========================================

    const handleChange = (e) => {

        const {
            name,
            value,
        } = e.target;

        setFormData(
            (previous) => ({
                ...previous,
                [name]: value,
            })
        );

        setError("");

        setSuccess("");
    };


    // ==========================================
    // CALCULATE AGE
    // ==========================================

    const calculateAge = (dob) => {

        if (!dob) {
            return "N/A";
        }

        const birthDate =
            new Date(dob);

        const today =
            new Date();

        let years =
            today.getFullYear() -
            birthDate.getFullYear();

        let months =
            today.getMonth() -
            birthDate.getMonth();

        if (
            months < 0 ||
            (
                months === 0 &&
                today.getDate() <
                    birthDate.getDate()
            )
        ) {

            years--;

        }

        if (years < 1) {

            const totalMonths =
                Math.max(
                    0,
                    (
                        today.getFullYear() -
                        birthDate.getFullYear()
                    ) *
                        12 +
                    (
                        today.getMonth() -
                        birthDate.getMonth()
                    )
                );

            return `${totalMonths} month${
                totalMonths === 1
                    ? ""
                    : "s"
            }`;

        }

        return `${years} year${
            years === 1
                ? ""
                : "s"
        }`;
    };


    // ==========================================
    // SAVE CHILD
    // ==========================================

    const handleSave = async (e) => {

        e.preventDefault();

        setError("");

        setSuccess("");

        if (!formData.name.trim()) {

            setError(
                "Please enter child's name."
            );

            return;
        }

        if (!formData.dob) {

            setError(
                "Please select date of birth."
            );

            return;
        }

        if (!formData.gender) {

            setError(
                "Please select gender."
            );

            return;
        }


        try {

            setSaving(true);


            const allergies =
                formData.allergies
                    .split(",")
                    .map(
                        (item) =>
                            item.trim()
                    )
                    .filter(Boolean);


            const medicalHistory =
                formData.medicalHistory
                    ? formData.medicalHistory
                        .split(",")
                        .map(
                            (item) => ({
                                condition:
                                    item.trim(),
                                details: "",
                            })
                        )
                        .filter(
                            (item) =>
                                item.condition
                        )
                    : [];


            const therapyHistory =
                formData.therapyHistory
                    ? formData.therapyHistory
                        .split(",")
                        .map(
                            (item) => ({
                                therapyType:
                                    item.trim(),
                                therapistName:
                                    "",
                            })
                        )
                        .filter(
                            (item) =>
                                item.therapyType
                        )
                    : [];


            const response =
                await api.put(
                    `/children/${childId}`,
                    {

                        name:
                            formData.name.trim(),

                        dob:
                            formData.dob,

                        gender:
                            formData.gender,

                        height:
                            formData.height,

                        weight:
                            formData.weight,

                        bloodGroup:
                            formData.bloodGroup,

                        allergies,

                        medicalHistory,

                        therapyHistory,

                        emergencyContact: {

                            name:
                                formData.emergencyName.trim(),

                            phone:
                                formData.emergencyPhone.trim(),

                            relation:
                                formData.emergencyRelation.trim(),
                        },

                    }
                );


            if (
                response.data.success
            ) {

                setChild(
                    response.data.child
                );

                populateForm(
                    response.data.child
                );

                setEditMode(false);

                setSuccess(
                    "Child profile updated successfully."
                );

            }

        } catch (error) {

            console.error(
                "Update child error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to update child profile."
            );

        } finally {

            setSaving(false);

        }
    };


    // ==========================================
    // LOADING
    // ==========================================

    if (loading) {

        return (
            <div className="child-profile-loading">

                <div className="child-loader"></div>

                <p>
                    Loading child profile...
                </p>

            </div>
        );
    }


    // ==========================================
    // ERROR / NOT FOUND
    // ==========================================

    if (!child) {

        return (
            <div className="child-profile-error">

                <FaBaby />

                <h2>
                    Child Profile Not Found
                </h2>

                <p>
                    {error ||
                        "Unable to find this child profile."}
                </p>

                <button
                    onClick={() =>
                        navigate("/dashboard")
                    }
                >
                    Back to Dashboard
                </button>

            </div>
        );
    }


    // ==========================================
    // RENDER
    // ==========================================

    return (

        <div className="child-profile-page">

            {/* HEADER */}

            <div className="child-profile-topbar">

                <button
                    className="back-button"
                    onClick={() =>
                        navigate(-1)
                    }
                >
                    <FaArrowLeft />

                    Back
                </button>

                <h1>
                    Child Profile
                </h1>

                {!editMode && (

                    <button
                        className="edit-button"
                        onClick={() =>
                            setEditMode(true)
                        }
                    >
                        <FaEdit />

                        Edit Profile
                    </button>

                )}

            </div>


            {/* MESSAGES */}

            {error && (

                <div className="profile-message error">
                    {error}
                </div>

            )}

            {success && (

                <div className="profile-message success">
                    {success}
                </div>

            )}


            {/* PROFILE HEADER */}

            <section className="child-profile-header">

                <div className="child-avatar-wrapper">
                    <div className="child-avatar">
                        {child.profileImage ? (
                            <img
                                src={getImageUrl(child.profileImage)}
                                alt={child.name}
                            />
                        ) : (
                            <FaBaby />
                        )}
                    </div>
                    <label
                        className={`child-photo-upload-btn ${uploadingPhoto ? "uploading" : ""}`}
                        title="Upload child's photo"
                    >
                        <FaCamera />
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            disabled={uploadingPhoto}
                            style={{ display: "none" }}
                        />
                    </label>
                </div>


                <div className="child-main-info">

                    <span className="profile-label">
                        CHILD PROFILE
                    </span>

                    <h2>
                        {child.name}
                    </h2>

                    <div className="child-summary">

                        <span>
                            <FaCalendarAlt />

                            {calculateAge(
                                child.dob
                            )}
                        </span>

                        <span>
                            <FaVenusMars />

                            {child.gender}
                        </span>

                    </div>

                </div>

            </section>


            {/* PROFILE FORM */}

            <form
                onSubmit={handleSave}
                className="child-profile-content"
            >

                {/* BASIC INFORMATION */}

                <section className="profile-section">

                    <div className="section-title">

                        <div className="section-icon">
                            <FaBaby />
                        </div>

                        <div>
                            <h3>
                                Basic Information
                            </h3>

                            <p>
                                General information about your child
                            </p>
                        </div>

                    </div>


                    <div className="form-grid">

                        <div className="input-group">

                            <label>
                                Child Name
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                disabled={!editMode}
                            />

                        </div>


                        <div className="input-group">

                            <label>
                                Date of Birth
                            </label>

                            <input
                                type="date"
                                name="dob"
                                value={formData.dob}
                                onChange={handleChange}
                                disabled={!editMode}
                            />

                        </div>


                        <div className="input-group">

                            <label>
                                Gender
                            </label>

                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                disabled={!editMode}
                            >

                                <option value="">
                                    Select Gender
                                </option>

                                <option value="Male">
                                    Male
                                </option>

                                <option value="Female">
                                    Female
                                </option>

                                <option value="Other">
                                    Other
                                </option>

                                <option value="Prefer not to say">
                                    Prefer not to say
                                </option>

                            </select>

                        </div>


                        <div className="input-group">

                            <label>
                                Blood Group
                            </label>

                            <select
                                name="bloodGroup"
                                value={formData.bloodGroup}
                                onChange={handleChange}
                                disabled={!editMode}
                            >

                                <option value="">
                                    Select Blood Group
                                </option>

                                <option value="A+">
                                    A+
                                </option>

                                <option value="A-">
                                    A-
                                </option>

                                <option value="B+">
                                    B+
                                </option>

                                <option value="B-">
                                    B-
                                </option>

                                <option value="AB+">
                                    AB+
                                </option>

                                <option value="AB-">
                                    AB-
                                </option>

                                <option value="O+">
                                    O+
                                </option>

                                <option value="O-">
                                    O-
                                </option>

                            </select>

                        </div>

                    </div>

                </section>


                {/* PHYSICAL INFORMATION */}

                <section className="profile-section">

                    <div className="section-title">

                        <div className="section-icon">
                            <FaHeartbeat />
                        </div>

                        <div>
                            <h3>
                                Physical Information
                            </h3>

                            <p>
                                Current height and weight
                            </p>
                        </div>

                    </div>


                    <div className="form-grid">

                        <div className="input-group">

                            <label>
                                Height (cm)
                            </label>

                            <div className="input-with-icon">

                                <FaRulerVertical />

                                <input
                                    type="number"
                                    name="height"
                                    min="0"
                                    step="0.1"
                                    value={formData.height}
                                    onChange={handleChange}
                                    disabled={!editMode}
                                    placeholder="e.g. 110"
                                />

                            </div>

                        </div>


                        <div className="input-group">

                            <label>
                                Weight (kg)
                            </label>

                            <div className="input-with-icon">

                                <FaWeight />

                                <input
                                    type="number"
                                    name="weight"
                                    min="0"
                                    step="0.1"
                                    value={formData.weight}
                                    onChange={handleChange}
                                    disabled={!editMode}
                                    placeholder="e.g. 18.5"
                                />

                            </div>

                        </div>

                    </div>

                </section>


                {/* MEDICAL INFORMATION */}

                <section className="profile-section">

                    <div className="section-title">

                        <div className="section-icon">
                            <FaNotesMedical />
                        </div>

                        <div>
                            <h3>
                                Medical Information
                            </h3>

                            <p>
                                Medical history and allergies
                            </p>
                        </div>

                    </div>


                    <div className="form-grid single">

                        <div className="input-group">

                            <label>
                                Allergies
                            </label>

                            <textarea
                                name="allergies"
                                value={formData.allergies}
                                onChange={handleChange}
                                disabled={!editMode}
                                placeholder="Separate multiple allergies with commas"
                                rows="3"
                            />

                        </div>


                        <div className="input-group">

                            <label>
                                Medical History
                            </label>

                            <textarea
                                name="medicalHistory"
                                value={formData.medicalHistory}
                                onChange={handleChange}
                                disabled={!editMode}
                                placeholder="Example: Speech delay, Asthma"
                                rows="3"
                            />

                        </div>


                        <div className="input-group">

                            <label>
                                Therapy History
                            </label>

                            <textarea
                                name="therapyHistory"
                                value={formData.therapyHistory}
                                onChange={handleChange}
                                disabled={!editMode}
                                placeholder="Example: Speech Therapy, Occupational Therapy"
                                rows="3"
                            />

                        </div>

                    </div>

                </section>


                {/* EMERGENCY CONTACT */}

                <section className="profile-section">

                    <div className="section-title">

                        <div className="section-icon">
                            <FaPhone />
                        </div>

                        <div>
                            <h3>
                                Emergency Contact
                            </h3>

                            <p>
                                Contact information for emergencies
                            </p>
                        </div>

                    </div>


                    <div className="form-grid">

                        <div className="input-group">

                            <label>
                                Contact Name
                            </label>

                            <input
                                type="text"
                                name="emergencyName"
                                value={
                                    formData.emergencyName
                                }
                                onChange={handleChange}
                                disabled={!editMode}
                                placeholder="Enter name"
                            />

                        </div>


                        <div className="input-group">

                            <label>
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                name="emergencyPhone"
                                value={
                                    formData.emergencyPhone
                                }
                                onChange={handleChange}
                                disabled={!editMode}
                                placeholder="Enter phone number"
                            />

                        </div>


                        <div className="input-group">

                            <label>
                                Relationship
                            </label>

                            <input
                                type="text"
                                name="emergencyRelation"
                                value={
                                    formData.emergencyRelation
                                }
                                onChange={handleChange}
                                disabled={!editMode}
                                placeholder="Example: Father"
                            />

                        </div>

                    </div>

                </section>


                {/* MILESTONES */}

                <section className="profile-section">

                    <div className="section-title">

                        <div className="section-icon">
                            <FaHeartbeat />
                        </div>

                        <div>
                            <h3>
                                Developmental Milestones
                            </h3>

                            <p>
                                Track important developmental achievements
                            </p>
                        </div>

                    </div>


                    <div className="milestone-list">

                        {child.milestones?.length > 0 ? (

                            child.milestones.map(
                                (milestone) => (

                                    <div
                                        className="milestone-item"
                                        key={
                                            milestone._id
                                        }
                                    >

                                        <div className="milestone-dot">
                                            ✓
                                        </div>

                                        <div>

                                            <h4>
                                                {
                                                    milestone.milestone
                                                }
                                            </h4>

                                            {milestone.achievedDate && (

                                                <span>
                                                    Achieved on{" "}
                                                    {new Date(
                                                        milestone.achievedDate
                                                    ).toLocaleDateString()}
                                                </span>

                                            )}

                                        </div>

                                    </div>

                                )
                            )

                        ) : (

                            <div className="empty-milestones">

                                <FaHeartbeat />

                                <p>
                                    No milestones added yet.
                                </p>

                                <small>
                                    Developmental milestones
                                    can be added as your child
                                    progresses.
                                </small>

                            </div>

                        )}

                    </div>

                </section>


                {/* SAVE BUTTON */}

                {editMode && (

                    <div className="profile-actions">

                        <button
                            type="button"
                            className="cancel-button"
                            onClick={() => {

                                populateForm(child);

                                setEditMode(false);

                                setError("");

                            }}
                        >
                            Cancel
                        </button>


                        <button
                            type="submit"
                            className="save-button"
                            disabled={saving}
                        >

                            {saving ? (

                                <>
                                    Saving...
                                </>

                            ) : (

                                <>
                                    <FaSave />

                                    Save Changes
                                </>

                            )}

                        </button>

                    </div>

                )}

            </form>

        </div>
    );
};

export default ChildProfile;