import React from "react";
import { useNavigate } from "react-router-dom";

import {
    FaCommentDots,
    FaPuzzlePiece,
    FaBrain,
    FaChild,
    FaHandPaper,
    FaRunning,
    FaAssistiveListeningSystems,
    FaEye,
    FaArrowRight,
} from "react-icons/fa";

import "./Categories.css";

const Categories = () => {
    const navigate = useNavigate();

    const categories = [
        {
            name: "Speech Delay",
            description: "Speech and communication support",
            icon: <FaCommentDots />,
            category: "speech-delay",
        },
        {
            name: "Autism Support",
            description: "Learning, sensory and daily support",
            icon: <FaPuzzlePiece />,
            category: "autism-support",
        },
        {
            name: "ADHD",
            description: "Focus, attention and activity support",
            icon: <FaBrain />,
            category: "adhd",
        },
        {
            name: "Cerebral Palsy",
            description: "Movement and motor development",
            icon: <FaChild />,
            category: "cerebral-palsy",
        },
        {
            name: "Fine Motor",
            description: "Hand coordination and skills",
            icon: <FaHandPaper />,
            category: "fine-motor",
        },
        {
            name: "Gross Motor",
            description: "Movement and physical activities",
            icon: <FaRunning />,
            category: "gross-motor",
        },
        {
            name: "Hearing",
            description: "Hearing and communication resources",
            icon: <FaAssistiveListeningSystems />,
            category: "hearing",
        },
        {
            name: "Vision",
            description: "Visual learning and support",
            icon: <FaEye />,
            category: "vision",
        },
    ];

    const handleCategoryClick = (category) => {
        navigate(
            `/products?category=${encodeURIComponent(category)}`
        );
    };

    const handleViewAll = () => {
        navigate("/products");
    };

    return (
        <section className="categories">
            <div className="categories-container">

                <div className="categories-header">
                    <span className="categories-badge">
                        Explore Support Areas
                    </span>

                    <h2>
                        Support for Every
                        <span> Child's Journey</span>
                    </h2>

                    <p>
                        Explore therapy resources, learning tools,
                        and carefully selected products designed to
                        support different areas of child development.
                    </p>
                </div>

                <div className="categories-grid">
                    {categories.map((item) => (
                        <button
                            type="button"
                            key={item.category}
                            className="category-card"
                            onClick={() =>
                                handleCategoryClick(item.category)
                            }
                            aria-label={`Explore ${item.name}`}
                        >
                            <div className="category-icon">
                                {item.icon}
                            </div>

                            <div className="category-content">
                                <h3>
                                    {item.name}
                                </h3>

                                <p>
                                    {item.description}
                                </p>
                            </div>

                            <div className="category-arrow">
                                <FaArrowRight />
                            </div>
                        </button>
                    ))}
                </div>

                <div className="categories-footer">
                    <button
                        type="button"
                        className="categories-view-all"
                        onClick={handleViewAll}
                    >
                        <span>
                            Explore All Products
                        </span>

                        <FaArrowRight />
                    </button>
                </div>

            </div>
        </section>
    );
};

export default Categories;