import React, { useState, useEffect } from "react";
import {
    FaUserMd,
    FaEnvelope,
    FaPhone,
    FaGraduationCap,
    FaStethoscope,
    FaMoneyBillWave,
    FaClock,
    FaLanguage,
    FaHospital,
    FaMapMarkerAlt,
    FaFileAlt,
    FaCheck,
    FaSave,
    FaExclamationTriangle,
    FaSpinner,
    FaStar,
    FaUserShield,
} from "react-icons/fa";
import doctorService from "../../services/doctorService";

const DoctorProfile = ({ onProfileUpdated }) => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Form state
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        specialization: "",
        qualification: "",
        experience: 0,
        consultationFee: 0,
        languages: "English, Hindi",
        hospital: "",
        clinic: "",
        bio: "",
        profileImage: "",
        city: "",
        state: "",
        address: "",
        verificationStatus: "pending",
        registrationNumber: "",
    });

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await doctorService.getProfile();
            if (res.success) {
                const user = res.user;
                const doc = res.doctor;
                setFormData({
                    name: doc?.name || user?.name || "",
                    email: user?.email || "",
                    phone: doc?.phone || user?.phone || "",
                    specialization: doc?.specialization || user?.specialization || "Pediatrician",
                    qualification: doc?.qualification || "MBBS, MD Pediatrics",
                    experience: doc?.experience || 5,
                    consultationFee: doc?.consultationFee || 800,
                    languages: Array.isArray(doc?.languages) ? doc.languages.join(", ") : "English, Hindi",
                    hospital: doc?.hospital || "",
                    clinic: doc?.clinic || "",
                    bio: doc?.bio || "",
                    profileImage: doc?.profileImage || "",
                    city: doc?.location?.city || "",
                    state: doc?.location?.state || "",
                    address: doc?.location?.address || "",
                    verificationStatus: user?.verificationStatus || doc?.verificationStatus || "pending",
                    registrationNumber: doc?.registrationNumber || "",
                });
            }
        } catch (err) {
            console.error("Load doctor profile error:", err);
            setError(err.response?.data?.message || "Failed to load doctor profile.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            setError("");
            setSuccess("");

            // Parse languages array
            const languagesArray = formData.languages
                .split(",")
                .map((l) => l.trim())
                .filter(Boolean);

            const payload = {
                name: formData.name.trim(),
                phone: formData.phone.trim(),
                specialization: formData.specialization.trim(),
                qualification: formData.qualification.trim(),
                experience: Number(formData.experience) || 0,
                consultationFee: Number(formData.consultationFee) || 0,
                languages: languagesArray,
                hospital: formData.hospital.trim(),
                clinic: formData.clinic.trim(),
                bio: formData.bio.trim(),
                profileImage: formData.profileImage.trim(),
                location: {
                    city: formData.city.trim(),
                    state: formData.state.trim(),
                    address: formData.address.trim(),
                },
            };

            const res = await doctorService.updateProfile(payload);
            if (res.success) {
                setSuccess("Doctor profile updated successfully!");
                if (onProfileUpdated) onProfileUpdated();
            }
        } catch (err) {
            console.error("Update doctor profile error:", err);
            setError(err.response?.data?.message || "Failed to save profile changes.");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="appointments-loading">
                <FaSpinner className="spin" />
                <p>Loading profile...</p>
            </div>
        );
    }

    return (
        <div className="doctor-profile-page">
            <div className="page-header-row">
                <div>
                    <h1>Doctor Profile Management</h1>
                    <p>Update your clinical bio, consultation fee, practice location, and qualifications.</p>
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

            <div className="doctor-profile-layout">
                {/* Form Column */}
                <div className="profile-form-column">
                    <form onSubmit={handleSubmit} className="doctor-edit-form">
                        {/* Basic & Contact Info */}
                        <div className="form-section-card">
                            <h3>Basic Information & Credentials</h3>
                            <div className="doc-form-row">
                                <div className="doc-form-group">
                                    <label>Doctor Full Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        value={formData.name}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="doc-form-group">
                                    <label>Email Address (Locked)</label>
                                    <input
                                        type="email"
                                        name="email"
                                        disabled
                                        value={formData.email}
                                        className="input-disabled"
                                    />
                                </div>
                            </div>

                            <div className="doc-form-row">
                                <div className="doc-form-group">
                                    <label>Phone Number *</label>
                                    <input
                                        type="text"
                                        name="phone"
                                        required
                                        value={formData.phone}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="doc-form-group">
                                    <label>Profile Image URL</label>
                                    <input
                                        type="text"
                                        name="profileImage"
                                        placeholder="https://images.unsplash.com/photo-..."
                                        value={formData.profileImage}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Clinical Specialization & Experience */}
                        <div className="form-section-card">
                            <h3>Specialization & Fees</h3>
                            <div className="doc-form-row">
                                <div className="doc-form-group">
                                    <label>Primary Specialization *</label>
                                    <input
                                        type="text"
                                        name="specialization"
                                        required
                                        placeholder="e.g. Pediatrician, Developmental Specialist"
                                        value={formData.specialization}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="doc-form-group">
                                    <label>Qualifications *</label>
                                    <input
                                        type="text"
                                        name="qualification"
                                        required
                                        placeholder="e.g. MBBS, MD (Pediatrics), DNB"
                                        value={formData.qualification}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="doc-form-row">
                                <div className="doc-form-group">
                                    <label>Years of Clinical Experience *</label>
                                    <input
                                        type="number"
                                        name="experience"
                                        min="0"
                                        required
                                        value={formData.experience}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="doc-form-group">
                                    <label>Consultation Fee (INR ₹) *</label>
                                    <input
                                        type="number"
                                        name="consultationFee"
                                        min="0"
                                        step="50"
                                        required
                                        value={formData.consultationFee}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="doc-form-group">
                                <label>Languages Spoken (Comma-separated)</label>
                                <input
                                    type="text"
                                    name="languages"
                                    placeholder="English, Hindi, Marathi, Gujarati"
                                    value={formData.languages}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        {/* Clinic & Hospital Locations */}
                        <div className="form-section-card">
                            <h3>Practice Location & Facility</h3>
                            <div className="doc-form-row">
                                <div className="doc-form-group">
                                    <label>Affiliated Hospital Name</label>
                                    <input
                                        type="text"
                                        name="hospital"
                                        placeholder="e.g. Apollo Children's Hospital"
                                        value={formData.hospital}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="doc-form-group">
                                    <label>Private Clinic / Center</label>
                                    <input
                                        type="text"
                                        name="clinic"
                                        placeholder="e.g. Child Care & Development Clinic"
                                        value={formData.clinic}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="doc-form-row">
                                <div className="doc-form-group">
                                    <label>City</label>
                                    <input
                                        type="text"
                                        name="city"
                                        placeholder="e.g. New Delhi"
                                        value={formData.city}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div className="doc-form-group">
                                    <label>State</label>
                                    <input
                                        type="text"
                                        name="state"
                                        placeholder="e.g. Delhi"
                                        value={formData.state}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>

                            <div className="doc-form-group">
                                <label>Clinic Address</label>
                                <input
                                    type="text"
                                    name="address"
                                    placeholder="e.g. Sector 14, Plot 8B, Medical Enclave"
                                    value={formData.address}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        {/* Bio */}
                        <div className="form-section-card">
                            <h3>Professional Biography</h3>
                            <div className="doc-form-group">
                                <label>Summary of Care Philosophy & Child Development Background</label>
                                <textarea
                                    rows={4}
                                    name="bio"
                                    placeholder="Describe your medical approach, pediatric background, and experience with sensory, developmental, and motor challenges in children..."
                                    value={formData.bio}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="form-save-actions">
                            <button
                                type="submit"
                                className="btn-save-profile"
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <FaSpinner className="spin" /> Saving Changes...
                                    </>
                                ) : (
                                    <>
                                        <FaSave /> Save Profile Changes
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Preview Column: How Parents View the Doctor */}
                <div className="profile-preview-column">
                    <div className="preview-sticky-card">
                        <div className="preview-card-header">
                            <small>PUBLIC DIRECTORY PREVIEW</small>
                            <h4>How Parents See Your Profile</h4>
                        </div>

                        <div className="public-doctor-preview-box">
                            <div className="preview-avatar-box">
                                {formData.profileImage ? (
                                    <img src={formData.profileImage} alt={formData.name} />
                                ) : (
                                    <FaStethoscope />
                                )}
                            </div>

                            <div className="preview-main-info">
                                <span className={`preview-verified-pill pill-${formData.verificationStatus}`}>
                                    {formData.verificationStatus === "verified"
                                        ? "✓ Verified Doctor"
                                        : "Verification Pending"}
                                </span>
                                <h3>Dr. {formData.name || "Doctor Name"}</h3>
                                <p className="preview-spec">{formData.specialization}</p>
                                <p className="preview-qual">{formData.qualification}</p>

                                <div className="preview-rating-row">
                                    <FaStar />
                                    <strong>5.0</strong>
                                    <span>(New on CareBridge)</span>
                                </div>

                                <div className="preview-meta-row">
                                    <div className="preview-meta-item">
                                        <FaClock />
                                        <span>{formData.experience} yrs exp</span>
                                    </div>
                                    <div className="preview-meta-item">
                                        <FaMapMarkerAlt />
                                        <span>{formData.city || "Online"}</span>
                                    </div>
                                </div>

                                <div className="preview-fee-row">
                                    <span>Consultation Fee:</span>
                                    <strong>₹{formData.consultationFee}</strong>
                                </div>

                                <div className="preview-mock-cta">
                                    <span>Book Consultation (Parent View)</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DoctorProfile;
