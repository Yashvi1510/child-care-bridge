import React, { useState, useEffect } from "react";
import {
    FaUserMd,
    FaCheckCircle,
    FaSave,
    FaSpinner,
    FaMapMarkerAlt,
    FaMoneyBillWave,
    FaGraduationCap,
    FaPhone,
    FaEnvelope,
    FaBuilding,
    FaGlobe,
    FaStar,
} from "react-icons/fa";
import therapistService from "../../services/therapistService";

const TherapistProfile = ({ onProfileUpdated }) => {
    const [profile, setProfile] = useState(null);
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");

    // Form inputs
    const [name, setName] = useState("");
    const [phone, setPhone] = useState("");
    const [qualification, setQualification] = useState("");
    const [specialization, setSpecialization] = useState("Speech & Language Therapy");
    const [specializations, setSpecializations] = useState([]);
    const [experience, setExperience] = useState(4);
    const [consultationFee, setConsultationFee] = useState(700);
    const [languages, setLanguages] = useState(["English", "Hindi"]);
    const [bio, setBio] = useState("");
    const [clinic, setClinic] = useState("");
    const [hospital, setHospital] = useState("");
    const [city, setCity] = useState("");
    const [stateVal, setStateVal] = useState("");
    const [address, setAddress] = useState("");

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            setLoading(true);
            const res = await therapistService.getProfile();
            if (res.success) {
                const p = res.profile;
                setProfile(p);
                setUser(res.user);
                setName(p.name || res.user?.name || "");
                setPhone(p.phone || res.user?.phone || "");
                setQualification(p.qualification || "");
                setSpecialization(p.specialization || "Speech & Language Therapy");
                setSpecializations(p.specializations || [p.specialization]);
                setExperience(p.experience || 0);
                setConsultationFee(p.consultationFee || 700);
                setLanguages(p.languages || ["English", "Hindi"]);
                setBio(p.bio || "");
                setClinic(p.clinic || "");
                setHospital(p.hospital || "");
                setCity(p.location?.city || "");
                setStateVal(p.location?.state || "");
                setAddress(p.location?.address || "");
            }
        } catch (err) {
            console.error("Load profile error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            setSaving(true);
            const payload = {
                name,
                phone,
                qualification,
                specialization,
                specializations,
                experience: Number(experience),
                consultationFee: Number(consultationFee),
                languages,
                bio,
                clinic,
                hospital,
                location: {
                    city,
                    state: stateVal,
                    address,
                },
            };

            const res = await therapistService.updateProfile(payload);
            if (res.success) {
                setMessage("Therapist profile updated successfully!");
                setTimeout(() => setMessage(""), 3500);
                await loadProfile();
                if (onProfileUpdated) onProfileUpdated();
            }
        } catch (err) {
            console.error("Update profile error:", err);
            alert("Failed to update profile.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="therapist-profile-container">
            <div className="section-header">
                <div>
                    <h2>Therapist Profile & Public Directory Presence</h2>
                    <p>
                        Keep your professional profile up to date so parents can discover you on the CareBridge network.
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
                    <p>Loading profile details...</p>
                </div>
            ) : (
                <div className="profile-layout-grid">
                    {/* Left Column: Edit Form */}
                    <div className="therapist-card profile-form-card">
                        <div className="card-header">
                            <div className="card-title-group">
                                <FaUserMd className="card-title-icon" />
                                <div>
                                    <h3>Professional Information</h3>
                                    <p>Update your practice information and clinical bio.</p>
                                </div>
                            </div>
                        </div>

                        <form onSubmit={handleSave} className="profile-form">
                            <div className="form-grid-2">
                                <div className="form-group">
                                    <label>Full Name <span className="req">*</span></label>
                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Phone Number</label>
                                    <input
                                        type="text"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="form-grid-2">
                                <div className="form-group">
                                    <label>Primary Specialization</label>
                                    <select
                                        value={specialization}
                                        onChange={(e) => setSpecialization(e.target.value)}
                                    >
                                        <option value="Speech & Language Therapy">Speech & Language Therapy</option>
                                        <option value="Occupational Therapy">Occupational Therapy</option>
                                        <option value="Behavioral Therapy (ABA)">Behavioral Therapy (ABA)</option>
                                        <option value="Sensory Integration Therapy">Sensory Integration Therapy</option>
                                        <option value="Physical Therapy">Physical Therapy</option>
                                        <option value="Child Development Specialist">Child Development Specialist</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Highest Qualification</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Master of Speech-Language Pathology"
                                        value={qualification}
                                        onChange={(e) => setQualification(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="form-grid-2">
                                <div className="form-group">
                                    <label>Experience (Years)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={experience}
                                        onChange={(e) => setExperience(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Consultation Fee (₹ INR)</label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={consultationFee}
                                        onChange={(e) => setConsultationFee(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="form-grid-2">
                                <div className="form-group">
                                    <label>Clinic / Practice Name</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. BrightSteps Child Development Center"
                                        value={clinic}
                                        onChange={(e) => setClinic(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Hospital Affiliation (Optional)</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Apollo Children's Hospital"
                                        value={hospital}
                                        onChange={(e) => setHospital(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="form-grid-3">
                                <div className="form-group">
                                    <label>City</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Mumbai"
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>State</label>
                                    <input
                                        type="text"
                                        placeholder="e.g. Maharashtra"
                                        value={stateVal}
                                        onChange={(e) => setStateVal(e.target.value)}
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Languages (Comma-separated)</label>
                                    <input
                                        type="text"
                                        value={languages.join(", ")}
                                        onChange={(e) =>
                                            setLanguages(
                                                e.target.value.split(",").map((l) => l.trim()).filter(Boolean)
                                            )
                                        }
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Clinical Bio / Message for Parents</label>
                                <textarea
                                    rows="4"
                                    placeholder="Describe your therapy approach, areas of expertise, and compassionate philosophy for helping children with developmental challenges..."
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                />
                            </div>

                            <div className="form-actions">
                                <button
                                    type="submit"
                                    className="btn-primary-action"
                                    disabled={saving}
                                >
                                    {saving ? <><FaSpinner className="spin" /> Saving Changes...</> : <><FaSave /> Save Profile</>}
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* Right Column: Live Directory Preview Card */}
                    <div className="preview-column">
                        <div className="preview-label">
                            <FaGlobe /> Live Parent Directory Preview
                        </div>

                        <div className="preview-directory-card">
                            <div className="preview-card-header">
                                <div className="preview-avatar">
                                    <FaUserMd />
                                </div>
                                <div className="preview-info">
                                    <span className="preview-spec">{specialization}</span>
                                    <h4>{name || "Your Name"}</h4>
                                    <span className="preview-qual">{qualification || "Qualification"}</span>
                                </div>
                            </div>

                            <div className="preview-body">
                                <p className="preview-bio">
                                    {bio || "Your professional bio will appear here to parents exploring therapists."}
                                </p>

                                <div className="preview-tags">
                                    <span className="p-tag"><FaGraduationCap /> {experience} yrs exp</span>
                                    <span className="p-tag"><FaMoneyBillWave /> ₹{consultationFee} / session</span>
                                    {city && <span className="p-tag"><FaMapMarkerAlt /> {city}</span>}
                                </div>

                                {languages.length > 0 && (
                                    <div className="preview-languages">
                                        Languages: <strong>{languages.join(", ")}</strong>
                                    </div>
                                )}
                            </div>

                            <div className="preview-footer">
                                <button type="button" className="btn-preview-book" disabled>
                                    Book Therapy Session
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TherapistProfile;
