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
import doctorService from "../../services/doctorService";

const DoctorVerification = ({ user, onVerificationUpdated }) => {
    const [verification, setVerification] = useState(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Form inputs
    const [registrationNumber, setRegistrationNumber] = useState("");
    const [qualification, setQualification] = useState("");
    const [specialization, setSpecialization] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [filePreviewName, setFilePreviewName] = useState("");

    useEffect(() => {
        loadVerificationStatus();
    }, []);

    const loadVerificationStatus = async () => {
        try {
            setLoading(true);
            setError("");
            const res = await doctorService.getVerificationStatus();
            if (res.success && res.verification) {
                setVerification(res.verification);
                setRegistrationNumber(res.verification.registrationNumber || "");
                setQualification(res.verification.qualification || "MBBS, MD Pediatrics");
                setSpecialization(res.verification.specialization || "Pediatric Medicine & Child Health");
            }
        } catch (err) {
            console.error("Load verification status error:", err);
            setError(err.response?.data?.message || "Unable to fetch verification status.");
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                setError("Document file size must not exceed 10MB.");
                return;
            }
            // Validate format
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
            setError("Medical Council / State Registration Number is mandatory.");
            return;
        }

        if (!selectedFile && !verification?.documentUrl) {
            setError("Please upload an official medical certificate or degree document.");
            return;
        }

        try {
            setSubmitting(true);
            const formData = new FormData();
            formData.append("registrationNumber", registrationNumber.trim());
            formData.append("qualification", qualification.trim());
            formData.append("specialization", specialization.trim());
            if (selectedFile) {
                formData.append("document", selectedFile);
            }

            const res = await doctorService.submitVerificationProof(formData);
            if (res.success) {
                setSuccess(
                    "Professional credentials submitted successfully! Your application has entered the administrative review queue."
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

    if (loading) {
        return (
            <div className="verification-loading">
                <FaSpinner className="spin" />
                <p>Loading verification details...</p>
            </div>
        );
    }

    const status = verification?.status || user?.verificationStatus || "pending";
    const isApproved = verification?.isApproved || status === "verified";
    const rejectionReason = verification?.rejectionReason;

    return (
        <div className="doctor-verification-page">
            <div className="verification-header-banner">
                <div className="banner-icon">
                    <FaUserShield />
                </div>
                <div>
                    <span>CAREBRIDGE CLINICAL GOVERNANCE</span>
                    <h1>Professional Proof & Doctor Verification</h1>
                    <p>
                        To ensure child safety and clinical standards, all doctors must provide verified Medical Council credentials before providing consultations.
                    </p>
                </div>
            </div>

            {/* Current Status Showcase Card */}
            <div className={`verification-status-card card-status-${status}`}>
                <div className="status-indicator-col">
                    {status === "verified" && <FaCheckCircle className="icon-status-verified" />}
                    {status === "pending" && <FaHourglassHalf className="icon-status-pending" />}
                    {status === "rejected" && <FaExclamationTriangle className="icon-status-rejected" />}
                </div>

                <div className="status-details-col">
                    <div className="status-title-row">
                        <h2>
                            Current Status:{" "}
                            <span className={`pill-badge badge-${status}`}>
                                {status === "verified"
                                    ? "Verified Medical Practitioner"
                                    : status === "rejected"
                                    ? "Verification Action Required"
                                    : "Verification Under Review"}
                            </span>
                        </h2>
                    </div>

                    {status === "verified" && (
                        <div className="status-message-box msg-success">
                            <p>
                                <strong>Congratulations, Doctor!</strong> Your medical credentials have been vetted and approved by the CareBridge Chief Medical Officer. You are actively listed on the CareBridge marketplace and can conduct both in-person and online child consultations.
                            </p>
                        </div>
                    )}

                    {status === "pending" && (
                        <div className="status-message-box msg-pending">
                            <p>
                                <strong>Your documentation is in queue.</strong> Our credentialing team conducts manual audits with national and state medical registers. Reviews typically take 24–48 business hours. You will receive an email and platform notification upon approval.
                            </p>
                        </div>
                    )}

                    {status === "rejected" && (
                        <div className="status-message-box msg-rejected">
                            <p>
                                <strong>Verification Review Feedback:</strong>
                            </p>
                            <p className="rejection-text-highlight">
                                "{rejectionReason || "Uploaded document was illegible or the registration number could not be matched in the medical council database."}"
                            </p>
                            <p>
                                Please review your registration details, attach an updated high-resolution certificate copy, and resubmit below.
                            </p>
                        </div>
                    )}

                    {verification?.documentUrl && (
                        <div className="existing-document-box">
                            <span>Submitted Document:</span>
                            <a
                                href={verification.documentUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="doc-link-btn"
                            >
                                <FaExternalLinkAlt /> View Uploaded Certificate ↗
                            </a>
                            {verification?.registrationNumber && (
                                <span className="reg-pill">
                                    Registration No: <strong>{verification.registrationNumber}</strong>
                                </span>
                            )}
                        </div>
                    )}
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

            {/* Document Submission Form */}
            <div className="verification-form-card">
                <div className="form-card-header">
                    <h3>
                        {status === "verified"
                            ? "Update Medical Credentials"
                            : status === "rejected"
                            ? "Resubmit Professional Proof"
                            : "Submit Official Medical Proof"}
                    </h3>
                    <p>
                        Please provide your National Medical Commission (NMC) or State Medical Council registration details.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="verification-form">
                    <div className="doc-form-row">
                        <div className="doc-form-group">
                            <label>
                                <FaIdCard /> Medical Registration Number *
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. MCI-2015-84920 or DMC/R/19482"
                                value={registrationNumber}
                                onChange={(e) => setRegistrationNumber(e.target.value)}
                            />
                            <small>National or State Medical Council Registration No.</small>
                        </div>

                        <div className="doc-form-group">
                            <label>
                                <FaGraduationCap /> Degree & Qualifications *
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="e.g. MBBS, MD (Pediatrics), DNB"
                                value={qualification}
                                onChange={(e) => setQualification(e.target.value)}
                            />
                            <small>Recognized medical degrees</small>
                        </div>
                    </div>

                    <div className="doc-form-group">
                        <label>
                            <FaStethoscope /> Primary Clinical Specialization *
                        </label>
                        <input
                            type="text"
                            required
                            placeholder="e.g. Pediatrician, Developmental Pediatrician, Child Neurologist"
                            value={specialization}
                            onChange={(e) => setSpecialization(e.target.value)}
                        />
                    </div>

                    {/* File Upload Drop Zone */}
                    <div className="doc-form-group">
                        <label>
                            <FaFileUpload /> Upload Certificate / Medical License Document *
                        </label>

                        <div className="file-drop-zone">
                            <input
                                type="file"
                                id="certUpload"
                                accept=".pdf,.jpg,.jpeg,.png,.webp"
                                onChange={handleFileChange}
                                className="hidden-file-input"
                            />
                            <label htmlFor="certUpload" className="drop-zone-label">
                                <div className="drop-icon-circle">
                                    <FaFileUpload />
                                </div>
                                <h4>
                                    {filePreviewName ? (
                                        <span className="selected-filename">
                                            ✓ Selected: {filePreviewName}
                                        </span>
                                    ) : (
                                        "Click to browse or drop certificate file here"
                                    )}
                                </h4>
                                <p>Supported formats: PDF, JPG, PNG (Max file size: 10MB)</p>
                            </label>
                        </div>

                        {verification?.documentUrl && !filePreviewName && (
                            <small className="file-existing-note">
                                ℹ Current file on record:{" "}
                                <a href={verification.documentUrl} target="_blank" rel="noopener noreferrer">
                                    View Current Document
                                </a>
                                . Selecting a new file will replace it upon submission.
                            </small>
                        )}
                    </div>

                    {/* Compliance & Verification Disclaimer */}
                    <div className="compliance-info-card">
                        <FaInfoCircle />
                        <div>
                            <strong>Legal & Privacy Notice:</strong>
                            <p>
                                All documents are encrypted and accessible exclusively to authorized CareBridge administrative verifiers. Doctors cannot manually alter their verification status. False statements or altered credentials violate platform terms and result in account termination.
                            </p>
                        </div>
                    </div>

                    <div className="form-submit-actions">
                        <button
                            type="submit"
                            className="btn-submit-verification"
                            disabled={submitting}
                        >
                            {submitting ? (
                                <>
                                    <FaSpinner className="spin" /> Submitting Credentials...
                                </>
                            ) : status === "rejected" ? (
                                "Resubmit Medical Credentials for Review"
                            ) : (
                                "Submit Proof for Verification"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default DoctorVerification;
