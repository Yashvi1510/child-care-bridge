import React, { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    FaUserCircle,
    FaEnvelope,
    FaPhoneAlt,
    FaChild,
    FaPlus,
    FaEdit,
    FaSave,
    FaTimes,
    FaGlobe,
    FaShieldAlt,
    FaCamera,
    FaSpinner,
    FaCheckCircle,
    FaCalendarAlt,
    FaVenusMars,
    FaTint,
    FaArrowRight,
} from "react-icons/fa";

import api from "../../services/api";
import { getImageUrl } from "../../utils/imageUrl";
import "./ParentProfile.css";

const ParentProfile = ({ user: initialUser }) => {
    const navigate = useNavigate();
    const parentFileInputRef = useRef(null);
    const childFileInputRefs = useRef({});

    const [profile, setProfile] = useState(initialUser || null);
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(true);
    const [profileLoading, setProfileLoading] = useState(true);

    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const [uploadingParentPhoto, setUploadingParentPhoto] = useState(false);
    const [uploadingChildId, setUploadingChildId] = useState(null);

    const [profileError, setProfileError] = useState("");
    const [profileSuccess, setProfileSuccess] = useState("");

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        language: "en",
    });

    useEffect(() => {
        loadProfile();
        loadChildren();
    }, []);

    const syncUserStorage = (updatedUser) => {
        setProfile(updatedUser);
        localStorage.setItem("ccb_user", JSON.stringify(updatedUser));
        localStorage.setItem("user", JSON.stringify(updatedUser));
        window.dispatchEvent(new Event("userProfileUpdated"));
    };

    const loadProfile = async () => {
        try {
            setProfileLoading(true);
            setProfileError("");

            const response = await api.get("/profile");
            if (response.data.success) {
                const loadedUser = response.data.user;
                syncUserStorage(loadedUser);
                setFormData({
                    name: loadedUser.name || "",
                    phone: loadedUser.phone || "",
                    language: loadedUser.language || "en",
                });
            }
        } catch (error) {
            console.error("Profile loading error:", error);
            if (initialUser) {
                setProfile(initialUser);
                setFormData({
                    name: initialUser.name || "",
                    phone: initialUser.phone || initialUser.mobile || "",
                    language: initialUser.language || "en",
                });
            }
            if (error.response?.status === 401) {
                localStorage.removeItem("ccb_token");
                localStorage.removeItem("ccb_user");
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login");
                return;
            }
        } finally {
            setProfileLoading(false);
        }
    };

    const loadChildren = async () => {
        try {
            setLoading(true);
            const response = await api.get("/children");
            if (response.data.success) {
                setChildren(response.data.children || []);
            }
        } catch (error) {
            console.error("Error loading children:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleFormChange = (event) => {
        const { name, value } = event.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleEdit = () => {
        setProfileSuccess("");
        setProfileError("");
        setFormData({
            name: profile?.name || "",
            phone: profile?.phone || profile?.mobile || "",
            language: profile?.language || "en",
        });
        setEditing(true);
    };

    const handleCancel = () => {
        setFormData({
            name: profile?.name || "",
            phone: profile?.phone || profile?.mobile || "",
            language: profile?.language || "en",
        });
        setProfileError("");
        setEditing(false);
    };

    const handleSave = async (event) => {
        event.preventDefault();
        setProfileError("");
        setProfileSuccess("");

        if (!formData.name.trim()) {
            setProfileError("Please enter your full name.");
            return;
        }

        if (!formData.phone.trim()) {
            setProfileError("Please enter your phone number.");
            return;
        }

        try {
            setSaving(true);
            const response = await api.put("/profile", {
                name: formData.name.trim(),
                phone: formData.phone.trim(),
                language: formData.language,
            });

            if (response.data.success) {
                const updatedUser = response.data.user;
                syncUserStorage(updatedUser);
                setEditing(false);
                setProfileSuccess("Your profile has been updated successfully.");
            }
        } catch (error) {
            console.error("Profile update error:", error);
            setProfileError(
                error.response?.data?.message || "Unable to update your profile."
            );
        } finally {
            setSaving(false);
        }
    };

    // ==================================================
    // PARENT PHOTO UPLOAD
    // ==================================================

    const handleParentPhotoSelect = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        // Reset file input value so same file can be re-selected if needed
        event.target.value = "";

        if (!file.type.startsWith("image/")) {
            setProfileError("Please select a valid image file (PNG, JPG, JPEG, WEBP).");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setProfileError("Image size must be less than 5MB.");
            return;
        }

        try {
            setUploadingParentPhoto(true);
            setProfileError("");
            setProfileSuccess("");

            const uploadPayload = new FormData();
            uploadPayload.append("photo", file);

            const response = await api.post("/profile/photo", uploadPayload, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            if (response.data.success) {
                const updatedUser = response.data.user;
                syncUserStorage(updatedUser);
                setProfileSuccess("Profile photo updated successfully!");
            }
        } catch (error) {
            console.error("Parent photo upload error:", error);
            setProfileError(
                error.response?.data?.message || "Failed to upload profile photo."
            );
        } finally {
            setUploadingParentPhoto(false);
        }
    };

    // ==================================================
    // CHILD PHOTO UPLOAD
    // ==================================================

    const handleChildPhotoSelect = async (childId, event) => {
        const file = event.target.files?.[0];
        if (!file) return;

        event.target.value = "";

        if (!file.type.startsWith("image/")) {
            setProfileError("Please select a valid image file for child.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setProfileError("Child photo size must be less than 5MB.");
            return;
        }

        try {
            setUploadingChildId(childId);
            setProfileError("");
            setProfileSuccess("");

            const uploadPayload = new FormData();
            uploadPayload.append("photo", file);

            const response = await api.post(`/children/${childId}/photo`, uploadPayload, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            if (response.data.success) {
                const updatedChild = response.data.child;
                setChildren((prev) =>
                    prev.map((c) => (c._id === childId ? updatedChild : c))
                );
                setProfileSuccess(
                    `${updatedChild.name}'s photo updated successfully!`
                );
            }
        } catch (error) {
            console.error("Child photo upload error:", error);
            setProfileError(
                error.response?.data?.message || "Failed to upload child photo."
            );
        } finally {
            setUploadingChildId(null);
        }
    };

    const calculateAge = (dob) => {
        if (!dob) return "N/A";
        const birthDate = new Date(dob);
        const today = new Date();
        let years = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            years--;
        }
        if (years < 1) {
            const months =
                (today.getFullYear() - birthDate.getFullYear()) * 12 +
                (today.getMonth() - birthDate.getMonth());
            return `${Math.max(months, 0)} mos`;
        }
        return `${years} yrs`;
    };

    if (profileLoading && !profile) {
        return (
            <div className="parent-profile-loading">
                <FaSpinner className="profile-spin" />
                <span>Loading your profile...</span>
            </div>
        );
    }

    const parentPhotoUrl = getImageUrl(profile?.profileImage);

    return (
        <div className="parent-profile-wrapper">
            {/* HERO BANNER */}
            <div className="profile-banner-card">
                <div className="banner-backdrop">
                    <div className="banner-circle c1" />
                    <div className="banner-circle c2" />
                </div>

                <div className="banner-content">
                    {/* AVATAR WITH CAMERA OVERLAY */}
                    <div className="parent-avatar-container">
                        <div className="parent-avatar-frame">
                            {parentPhotoUrl ? (
                                <img
                                    src={parentPhotoUrl}
                                    alt={profile?.name || "Parent Avatar"}
                                    className="parent-avatar-img"
                                />
                            ) : (
                                <div className="parent-avatar-placeholder">
                                    <FaUserCircle />
                                </div>
                            )}

                            {uploadingParentPhoto && (
                                <div className="avatar-uploading-overlay">
                                    <FaSpinner className="profile-spin" />
                                </div>
                            )}
                        </div>

                        <button
                            type="button"
                            className="avatar-camera-btn"
                            title="Upload / Change Profile Photo"
                            onClick={() => parentFileInputRef.current?.click()}
                            disabled={uploadingParentPhoto}
                        >
                            <FaCamera />
                            <span>Edit Photo</span>
                        </button>

                        <input
                            type="file"
                            ref={parentFileInputRef}
                            style={{ display: "none" }}
                            accept="image/*"
                            onChange={handleParentPhotoSelect}
                        />
                    </div>

                    <div className="banner-details">
                        <div className="banner-role-row">
                            <span className="role-tag">
                                <FaShieldAlt /> Parent Account
                            </span>
                            <span className="verified-pill">
                                <FaCheckCircle /> Verified Member
                            </span>
                        </div>

                        <h1>{profile?.name}</h1>
                        <p className="banner-email">{profile?.email}</p>

                        <div className="banner-meta">
                            <span>
                                <FaPhoneAlt /> {profile?.phone || "No phone added"}
                            </span>
                            <span>
                                <FaGlobe />{" "}
                                {profile?.language === "hi"
                                    ? "Hindi"
                                    : profile?.language === "gu"
                                    ? "Gujarati"
                                    : "English"}
                            </span>
                            <span>
                                <FaChild /> {children.length}{" "}
                                {children.length === 1 ? "Child" : "Children"} registered
                            </span>
                        </div>
                    </div>

                    <div className="banner-actions">
                        {!editing && (
                            <button
                                type="button"
                                className="profile-btn-primary"
                                onClick={handleEdit}
                            >
                                <FaEdit />
                                <span>Edit Profile</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* FEEDBACK ALERTS */}
            {profileSuccess && (
                <div className="profile-feedback-alert success-alert">
                    <FaCheckCircle />
                    <div>
                        <strong>Success</strong>
                        <p>{profileSuccess}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setProfileSuccess("")}
                        className="alert-dismiss"
                    >
                        <FaTimes />
                    </button>
                </div>
            )}

            {profileError && (
                <div className="profile-feedback-alert error-alert">
                    <FaTimes />
                    <div>
                        <strong>Notice</strong>
                        <p>{profileError}</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setProfileError("")}
                        className="alert-dismiss"
                    >
                        <FaTimes />
                    </button>
                </div>
            )}

            <div className="profile-grid-layout">
                {/* PERSONAL INFORMATION CARD */}
                <div className="profile-section-card">
                    <div className="section-card-header">
                        <div>
                            <span className="section-subtitle">ACCOUNT INFORMATION</span>
                            <h2>Personal Details</h2>
                        </div>
                        {!editing && (
                            <button
                                type="button"
                                className="edit-pill-btn"
                                onClick={handleEdit}
                            >
                                <FaEdit /> Edit
                            </button>
                        )}
                    </div>

                    {editing ? (
                        <form className="profile-styled-form" onSubmit={handleSave}>
                            <div className="form-field-group">
                                <label>Full Name</label>
                                <div className="input-with-icon">
                                    <FaUserCircle />
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleFormChange}
                                        placeholder="Enter your full name"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-field-group">
                                <label>Email Address</label>
                                <div className="input-with-icon locked-field">
                                    <FaEnvelope />
                                    <input
                                        type="email"
                                        value={profile?.email || ""}
                                        disabled
                                    />
                                </div>
                                <span className="helper-note">
                                    Email is linked to your login identity and cannot be changed here.
                                </span>
                            </div>

                            <div className="form-field-group">
                                <label>Phone / Mobile</label>
                                <div className="input-with-icon">
                                    <FaPhoneAlt />
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={formData.phone}
                                        onChange={handleFormChange}
                                        placeholder="Enter your phone number"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="form-field-group">
                                <label>Preferred Platform Language</label>
                                <div className="input-with-icon">
                                    <FaGlobe />
                                    <select
                                        name="language"
                                        value={formData.language}
                                        onChange={handleFormChange}
                                    >
                                        <option value="en">English (Default)</option>
                                        <option value="hi">हिंदी (Hindi)</option>
                                        <option value="gu">ગુજરાતી (Gujarati)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-actions-row">
                                <button
                                    type="button"
                                    className="btn-form-cancel"
                                    onClick={handleCancel}
                                    disabled={saving}
                                >
                                    <FaTimes /> Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-form-save"
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <>
                                            <FaSpinner className="profile-spin" /> Saving...
                                        </>
                                    ) : (
                                        <>
                                            <FaSave /> Save Changes
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div className="details-info-table">
                            <div className="info-row">
                                <div className="info-icon-badge">
                                    <FaUserCircle />
                                </div>
                                <div className="info-body">
                                    <label>Full Name</label>
                                    <strong>{profile?.name}</strong>
                                </div>
                            </div>

                            <div className="info-row">
                                <div className="info-icon-badge">
                                    <FaEnvelope />
                                </div>
                                <div className="info-body">
                                    <label>Email Address</label>
                                    <strong>{profile?.email}</strong>
                                </div>
                            </div>

                            <div className="info-row">
                                <div className="info-icon-badge">
                                    <FaPhoneAlt />
                                </div>
                                <div className="info-body">
                                    <label>Mobile Number</label>
                                    <strong>{profile?.phone || "Not provided"}</strong>
                                </div>
                            </div>

                            <div className="info-row">
                                <div className="info-icon-badge">
                                    <FaGlobe />
                                </div>
                                <div className="info-body">
                                    <label>Preferred Language</label>
                                    <strong>
                                        {profile?.language === "hi"
                                            ? "Hindi (हिंदी)"
                                            : profile?.language === "gu"
                                            ? "Gujarati (ગુજરાતી)"
                                            : "English"}
                                    </strong>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* MY CHILDREN SECTION */}
                <div className="profile-section-card children-section-card">
                    <div className="section-card-header">
                        <div>
                            <span className="section-subtitle">FAMILY PROFILES</span>
                            <h2>Children Profiles ({children.length})</h2>
                        </div>
                        <button
                            type="button"
                            className="btn-add-child-action"
                            onClick={() => navigate("/children/new")}
                        >
                            <FaPlus /> Add Child
                        </button>
                    </div>

                    {loading ? (
                        <div className="children-loading-state">
                            <FaSpinner className="profile-spin" />
                            <p>Loading children profiles...</p>
                        </div>
                    ) : children.length > 0 ? (
                        <div className="child-cards-grid">
                            {children.map((child) => {
                                const childPhotoUrl = getImageUrl(child.profileImage);
                                const isThisChildUploading = uploadingChildId === child._id;

                                return (
                                    <div key={child._id} className="modern-child-card">
                                        <div className="child-card-header-bar">
                                            {/* CHILD AVATAR WITH CAMERA OVERLAY */}
                                            <div className="child-avatar-box">
                                                {childPhotoUrl ? (
                                                    <img
                                                        src={childPhotoUrl}
                                                        alt={child.name}
                                                        className="child-avatar-photo"
                                                    />
                                                ) : (
                                                    <div className="child-avatar-icon-fallback">
                                                        <FaChild />
                                                    </div>
                                                )}

                                                {isThisChildUploading && (
                                                    <div className="child-avatar-uploading-overlay">
                                                        <FaSpinner className="profile-spin" />
                                                    </div>
                                                )}

                                                <button
                                                    type="button"
                                                    className="child-camera-overlay-btn"
                                                    title={`Upload / Change ${child.name}'s Photo`}
                                                    onClick={() =>
                                                        childFileInputRefs.current[
                                                            child._id
                                                        ]?.click()
                                                    }
                                                    disabled={isThisChildUploading}
                                                >
                                                    <FaCamera />
                                                </button>

                                                <input
                                                    type="file"
                                                    ref={(el) =>
                                                        (childFileInputRefs.current[
                                                            child._id
                                                        ] = el)
                                                    }
                                                    style={{ display: "none" }}
                                                    accept="image/*"
                                                    onChange={(e) =>
                                                        handleChildPhotoSelect(child._id, e)
                                                    }
                                                />
                                            </div>

                                            <div className="child-main-meta">
                                                <h3>{child.name}</h3>
                                                <span className="child-age-pill">
                                                    <FaCalendarAlt /> {calculateAge(child.dob)}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="child-stats-pills">
                                            <span className="stat-pill">
                                                <FaVenusMars /> {child.gender || "Not specified"}
                                            </span>
                                            {child.bloodGroup && (
                                                <span className="stat-pill blood-pill">
                                                    <FaTint /> {child.bloodGroup}
                                                </span>
                                            )}
                                        </div>

                                        <div className="child-card-footer">
                                            <button
                                                type="button"
                                                className="btn-upload-child-text"
                                                onClick={() =>
                                                    childFileInputRefs.current[
                                                        child._id
                                                    ]?.click()
                                                }
                                            >
                                                <FaCamera /> Update Photo
                                            </button>

                                            <Link
                                                to={`/children/${child._id}`}
                                                className="btn-child-view-profile"
                                            >
                                                <span>View Profile</span>
                                                <FaArrowRight />
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="empty-children-state">
                            <div className="empty-illustration">
                                <FaChild />
                            </div>
                            <h3>No Child Profiles Added Yet</h3>
                            <p>
                                Add your children to track development milestones, book specialized
                                appointments, and receive personalized CareBridge guidance.
                            </p>
                            <button
                                type="button"
                                className="profile-btn-primary"
                                onClick={() => navigate("/children/new")}
                            >
                                <FaPlus /> Add Your First Child
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ParentProfile;