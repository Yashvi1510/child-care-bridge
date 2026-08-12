import React, { useState, useEffect } from "react";
import {
    FaUserShield,
    FaCheckCircle,
    FaHourglassHalf,
    FaExclamationTriangle,
    FaFileUpload,
    FaFilePdf,
    FaFileImage,
    FaIdCard,
    FaGraduationCap,
    FaStethoscope,
    FaCheck,
    FaSpinner,
    FaExternalLinkAlt,
    FaInfoCircle,
} from "react-icons/fa";
import therapistService from "../../services/therapistService";

const TherapistVerification = ({ user, onVerificationUpdated }) => {
    const [verification, setVerification] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Form inputs
    const [registrationNumber, setRegistrationNumber] = useState("");
    const [qualification, setQualification] = useState("");
    const [specialization, setSpecialization] = useState("");
    const [clinic, setClinic] = useState("");
    const [experience, setExperience] = useState(4);
    const [selectedFile, setSelectedFile] = useState(null);
    const [filePreviewName, setFilePreviewName] = useState("");

    useEffect(() => {
        loadVerificationStatus();
    }, []);

    const loadVerificationStatus = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await therapistService.getVerificationStatus();
            if (res.success) {
                setVerification(res);
                setRegistrationNumber(res.registrationNumber || "");
                setQualification(res.qualification || "Master of Speech-Language Pathology / B.O.T");
                setSpecialization(user?.specialization || "Speech & Language Therapy");
            }
        } catch (err) {
            console.error("Load therapist verification status error:", err);
            setError(err.response?.data?.message || "Unable to fetch verification status.");
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            if (file.size > 10 * 1024 * 1024) {
                setError("Document file size must not exceed 10MB.");
                return;
            }
            const allowedTypes = [
                "application/pdf",
                "image/jpeg",
                "image/jpg",
                "image/png",
                "image/webp",
            ];
            if (!allowedTypes.includes(file.type)) {
                setError("Only PDF, JPEG, JPG, and PNG files are accepted.");
                return;
            }
            setSelectedFile(file);
            setFilePreviewName(file.name);
            setError("");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!registrationNumber.trim()) {
            setError("Professional Rehabilitation Council / License Number is mandatory.");
            return;
        }

        if (!selectedFile && !verification?.verificationDocument) {
            setError("Please upload an official therapy license or degree certificate.");
            return;
        }

        try {
            setSubmitting(true);
            const formData = new FormData();
            formData.append("registrationNumber", registrationNumber.trim());
            formData.append("qualification", qualification.trim());
            formData.append("specialization", specialization.trim());
            formData.append("clinic", clinic.trim());
            formData.append("experience", experience);
            if (selectedFile) {
                formData.append("document", selectedFile);
            }

            const res = await therapistService.submitVerificationProof(formData);
            if (res.success) {
                setSuccess(
                    "Therapist credentials submitted successfully! Your application has entered the administrative review queue."
                );
                setSelectedFile(null);
                setFilePreviewName("");
                await loadVerificationStatus();
                if (onVerificationUpdated) onVerificationUpdated();
            }
        } catch (err) {
            console.error("Submit verification error:", err);
            setError(err.response?.data?.message || "Failed to submit verification proof. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    const status = verification?.verificationStatus || user?.verificationStatus || "pending";
    const rejectionReason = verification?.rejectionReason || user?.rejectionReason || "";
    const existingDoc = verification?.verificationDocument || "";

    if (loading) {
        return (
            <div className="therapist-card card-loading">
                <FaSpinner className="spin" />
                <p>Loading verification credentials...</p>
            </div>
        );
    }

    return (
        <div className="therapist-verification-container">
            {/* Page Header */}
            <div className="section-header">
                <div>
                    <h2>Professional Therapist Verification</h2>
                    <p>
                        CareBridge AI mandates professional credential verification for all practicing therapists to protect child safety and uphold clinical excellence.
                    </p>
                </div>
                <div className={`status-pill pill-${status}`}>
                    {status === "verified" && <><FaCheckCircle /> Verified Practitioner</>}
                    {status === "pending" && <><FaHourglassHalf /> Under Review</>}
                    {status === "rejected" && <><FaExclamationTriangle /> Action Required</>}
                </div>
            </div>

            {/* Dynamic Status Feedback Banners */}
            {status === "rejected" && (
                <div className="verification-banner banner-rejected">
                    <FaExclamationTriangle className="banner-icon" />
                    <div>
                        <h4>Verification Application Declined</h4>
                        <p>
                            The CareBridge Medical Review Board reviewed your credentials and could not verify your profile.
                        </p>
                        {rejectionReason ? (
                            <div className="rejection-reason-box">
                                <strong>Admin Feedback:</strong>
                                <span>"{rejectionReason}"</span>
                            </div>
                        ) : (
                            <p className="rejection-hint">
                                Reason: Document was either illegible, expired, or the license number did not match council records.
                            </p>
                        )}
                        <p className="rejection-cta">
                            Please update your license details and re-upload an official copy below for priority re-evaluation.
                        </p>
                    </div>
                </div>
            )}

            {status === "pending" && (
                <div className="verification-banner banner-pending">
                    <FaHourglassHalf className="banner-icon" />
                    <div>
                        <h4>Verification In Progress</h4>
                        <p>
                            Your clinical proof and license details are actively under review by CareBridge Administrators. This typically takes 24–48 hours.
                        </p>
                        <p className="pending-hint">
                            Once approved, your therapy profile will be published to parents across the directory and booking requests will unlock.
                        </p>
                    </div>
                </div>
            )}

            {status === "verified" && (
                <div className="verification-banner banner-verified">
                    <FaCheckCircle className="banner-icon" />
                    <div>
                        <h4>Profile Verified & Clinical Access Active</h4>
                        <p>
                            Congratulations! Your professional credentials have been authenticated. You are authorized to accept therapy appointments, create therapy plans, and track developmental milestones on CareBridge AI.
                        </p>
                    </div>
                </div>
            )}

            {/* Notifications */}
            {error && (
                <div className="alert-message alert-error">
                    <FaExclamationTriangle />
                    <span>{error}</span>
                </div>
            )}
            {success && (
                <div className="alert-message alert-success">
                    <FaCheck />
                    <span>{success}</span>
                </div>
            )}

            {/* Verification Form Card */}
            <div className="therapist-card verification-form-card">
                <div className="card-header">
                    <div className="card-title-group">
                        <FaIdCard className="card-title-icon" />
                        <div>
                            <h3>Therapist Credentials & Documentation</h3>
                            <p>Submit or renew your professional registration details and upload certificate proof.</p>
                        </div>
                    </div>
                    {existingDoc && (
                        <a
                            href={existingDoc.startsWith("http") ? existingDoc : `http://localhost:5000${existingDoc}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-view-doc"
                        >
                            <FaExternalLinkAlt /> View Current Document
                        </a>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="verification-form">
                    <div className="form-grid-2">
                        <div className="form-group">
                            <label htmlFor="regNum">
                                Professional License / Council Registration No. <span className="req">*</span>
                            </label>
                            <input
                                id="regNum"
                                type="text"
                                placeholder="e.g. RCI / AOTA / OT-SLP-94821"
                                value={registrationNumber}
                                onChange={(e) => setRegistrationNumber(e.target.value)}
                                required
                            />
                            <small className="field-hint">
                                Your official Rehabilitation Council, Medical Board, or Occupational/Speech Therapy Association number.
                            </small>
                        </div>

                        <div className="form-group">
                            <label htmlFor="qualification">
                                Highest Qualification / Degree <span className="req">*</span>
                            </label>
                            <input
                                id="qualification"
                                type="text"
                                placeholder="e.g. Master of Speech-Language Pathology (MSLP)"
                                value={qualification}
                                onChange={(e) => setQualification(e.target.value)}
                                required
                            />
                            <small className="field-hint">e.g. BASLP, MASLP, BOT, MOT, M.Sc Psychology</small>
                        </div>
                    </div>

                    <div className="form-grid-3">
                        <div className="form-group">
                            <label htmlFor="specialization">Primary Therapy Specialization</label>
                            <select
                                id="specialization"
                                value={specialization}
                                onChange={(e) => setSpecialization(e.target.value)}
                            >
                                <option value="Speech & Language Therapy">Speech & Language Therapy</option>
                                <option value="Occupational Therapy">Occupational Therapy</option>
                                <option value="Behavioral Therapy (ABA)">Behavioral Therapy (ABA)</option>
                                <option value="Physical & Motor Therapy">Physical & Motor Therapy</option>
                                <option value="Sensory Integration Therapy">Sensory Integration Therapy</option>
                                <option value="Developmental & Cognitive Therapy">Developmental & Cognitive Therapy</option>
                                <option value="Special Education & Learning">Special Education & Learning</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="clinic">Clinic / Center / Hospital Name</label>
                            <input
                                id="clinic"
                                type="text"
                                placeholder="e.g. Child Developmental Therapy Center"
                                value={clinic}
                                onChange={(e) => setClinic(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="experience">Years of Clinical Experience</label>
                            <input
                                id="experience"
                                type="number"
                                min="0"
                                max="50"
                                value={experience}
                                onChange={(e) => setExperience(e.target.value)}
                            />
                        </div>
                    </div>

                    {/* Document Upload Dropzone */}
                    <div className="form-group">
                        <label>
                            Upload Certificate / Professional Degree Proof <span className="req">*</span>
                        </label>
                        <div className="file-dropzone">
                            <input
                                type="file"
                                id="docFile"
                                accept=".pdf,.jpg,.jpeg,.png,.webp"
                                onChange={handleFileChange}
                                className="file-input-hidden"
                            />
                            <label htmlFor="docFile" className="dropzone-label">
                                <FaFileUpload className="dropzone-icon" />
                                {filePreviewName ? (
                                    <div className="file-selected-info">
                                        <FaCheck className="check-icon" />
                                        <span>Selected: <strong>{filePreviewName}</strong></span>
                                        <small>Click to choose a different file</small>
                                    </div>
                                ) : (
                                    <>
                                        <span className="dropzone-title">Click to upload or drag certificate file here</span>
                                        <span className="dropzone-desc">Accepted formats: PDF, JPG, PNG (Max 10MB)</span>
                                    </>
                                )}
                            </label>
                        </div>
                        {existingDoc && !filePreviewName && (
                            <small className="field-hint doc-hint">
                                A certificate is already on file: <code>{existingDoc.split("/").pop()}</code>. Uploading a new file will replace it.
                            </small>
                        )}
                    </div>

                    {/* Requirements Checklist */}
                    <div className="verification-checklist">
                        <h4>Mandatory Verification Requirements</h4>
                        <ul>
                            <li>
                                <FaCheckCircle className="check-bullet" />
                                Degree certificate from an accredited university or council
                            </li>
                            <li>
                                <FaCheckCircle className="check-bullet" />
                                Active registration / license number verifiable with official registries
                            </li>
                            <li>
                                <FaCheckCircle className="check-bullet" />
                                Clear, high-resolution document scan or digital original
                            </li>
                        </ul>
                    </div>

                    <div className="form-actions">
                        <button
                            type="submit"
                            className="btn-primary-action"
                            disabled={submitting}
                        >
                            {submitting ? (
                                <>
                                    <FaSpinner className="spin" /> Submitting for Review...
                                </>
                            ) : (
                                <>
                                    <FaUserShield /> Submit Credentials for Review
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TherapistVerification;
