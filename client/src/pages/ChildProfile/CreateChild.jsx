import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    FaBaby,
    FaArrowLeft,
    FaSave,
} from "react-icons/fa";

import api from "../../services/api";

import "./ChildProfile.css";


const CreateChild = () => {

    const navigate = useNavigate();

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

    const [loading, setLoading] = useState(false);

    const [error, setError] = useState("");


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
    };


    const handleSubmit = async (e) => {

        e.preventDefault();

        setError("");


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

            setLoading(true);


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
                        .filter(Boolean)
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
                        .filter(Boolean)
                    : [];


            const response =
                await api.post(
                    "/children",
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

                navigate(
                    `/children/${response.data.child._id}`
                );

            }

        } catch (error) {

            console.error(
                "Create child error:",
                error
            );

            setError(
                error.response?.data?.message ||
                "Failed to create child profile."
            );

        } finally {

            setLoading(false);

        }
    };


    return (

        <div className="child-profile-page">

            <div className="child-profile-topbar">

                <button
                    className="back-button"
                    type="button"
                    onClick={() =>
                        navigate(-1)
                    }
                >
                    <FaArrowLeft />

                    Back
                </button>

                <h1>
                    Add Child
                </h1>

                <div></div>

            </div>


            {error && (

                <div className="profile-message error">
                    {error}
                </div>

            )}


            <form
                className="child-profile-content"
                onSubmit={handleSubmit}
            >

                <section className="profile-section">

                    <div className="section-title">

                        <div className="section-icon">
                            <FaBaby />
                        </div>

                        <div>

                            <h3>
                                Child Information
                            </h3>

                            <p>
                                Create your child's profile
                            </p>

                        </div>

                    </div>


                    <div className="form-grid">

                        <div className="input-group">

                            <label>
                                Child Name *
                            </label>

                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter child's name"
                            />

                        </div>


                        <div className="input-group">

                            <label>
                                Date of Birth *
                            </label>

                            <input
                                type="date"
                                name="dob"
                                value={formData.dob}
                                onChange={handleChange}
                            />

                        </div>


                        <div className="input-group">

                            <label>
                                Gender *
                            </label>

                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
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


                        <div className="input-group">

                            <label>
                                Height (cm)
                            </label>

                            <input
                                type="number"
                                name="height"
                                value={formData.height}
                                onChange={handleChange}
                                placeholder="Example: 110"
                            />

                        </div>


                        <div className="input-group">

                            <label>
                                Weight (kg)
                            </label>

                            <input
                                type="number"
                                name="weight"
                                value={formData.weight}
                                onChange={handleChange}
                                placeholder="Example: 18"
                            />

                        </div>

                    </div>

                </section>


                <section className="profile-section">

                    <div className="section-title">

                        <div className="section-icon">
                            <FaBaby />
                        </div>

                        <div>

                            <h3>
                                Health & Therapy
                            </h3>

                            <p>
                                Add relevant health information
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
                                placeholder="Example: Speech Therapy, Occupational Therapy"
                                rows="3"
                            />

                        </div>

                    </div>

                </section>


                <section className="profile-section">

                    <div className="section-title">

                        <div className="section-icon">
                            <FaBaby />
                        </div>

                        <div>

                            <h3>
                                Emergency Contact
                            </h3>

                            <p>
                                Someone to contact in an emergency
                            </p>

                        </div>

                    </div>


                    <div className="form-grid">

                        <div className="input-group">

                            <label>
                                Name
                            </label>

                            <input
                                type="text"
                                name="emergencyName"
                                value={formData.emergencyName}
                                onChange={handleChange}
                                placeholder="Contact name"
                            />

                        </div>


                        <div className="input-group">

                            <label>
                                Phone
                            </label>

                            <input
                                type="tel"
                                name="emergencyPhone"
                                value={formData.emergencyPhone}
                                onChange={handleChange}
                                placeholder="Phone number"
                            />

                        </div>


                        <div className="input-group">

                            <label>
                                Relationship
                            </label>

                            <input
                                type="text"
                                name="emergencyRelation"
                                value={formData.emergencyRelation}
                                onChange={handleChange}
                                placeholder="Example: Father"
                            />

                        </div>

                    </div>

                </section>


                <div className="profile-actions">

                    <button
                        type="button"
                        className="cancel-button"
                        onClick={() =>
                            navigate(-1)
                        }
                    >
                        Cancel
                    </button>


                    <button
                        type="submit"
                        className="save-button"
                        disabled={loading}
                    >

                        <FaSave />

                        {loading
                            ? "Creating..."
                            : "Create Child Profile"}

                    </button>

                </div>

            </form>

        </div>
    );
};

export default CreateChild;