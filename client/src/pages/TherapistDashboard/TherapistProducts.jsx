import React, { useState, useEffect } from "react";
import {
    FaBoxOpen,
    FaSearch,
    FaPlus,
    FaChild,
    FaCheckCircle,
    FaSpinner,
    FaTag,
    FaInfoCircle,
    FaThumbsUp,
    FaStar,
} from "react-icons/fa";
import therapistService from "../../services/therapistService";

const TherapistProducts = () => {
    const [products, setProducts] = useState([]);
    const [recommendations, setRecommendations] = useState([]);
    const [children, setChildren] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("CATALOG");
    const [searchTerm, setSearchTerm] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [message, setMessage] = useState("");

    // Form inputs
    const [childId, setChildId] = useState("");
    const [clinicalReason, setClinicalReason] = useState("");
    const [usageInstructions, setUsageInstructions] = useState("");
    const [priority, setPriority] = useState("High");

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);
            const [prodRes, recRes, childRes] = await Promise.all([
                therapistService.getProducts(),
                therapistService.getProductRecommendations(),
                therapistService.getChildren(),
            ]);

            if (prodRes.success) setProducts(prodRes.products || []);
            if (recRes.success) setRecommendations(recRes.recommendations || []);
            if (childRes.success) setChildren(childRes.children || []);
        } catch (err) {
            console.error("Load products error:", err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenRecommend = (prod) => {
        setSelectedProduct(prod);
        setShowModal(true);
    };

    const handleRecommendSubmit = async (e) => {
        e.preventDefault();
        if (!childId || !selectedProduct) {
            alert("Please select a child client.");
            return;
        }

        try {
            setSubmitting(true);
            const payload = {
                childId,
                productId: selectedProduct._id,
                clinicalReason,
                usageInstructions,
                priority,
            };

            const res = await therapistService.recommendProduct(payload);
            if (res.success) {
                setMessage(`Product "${selectedProduct.name}" recommended to child and notified to parent!`);
                setTimeout(() => setMessage(""), 4000);
                setShowModal(false);
                setClinicalReason("");
                setUsageInstructions("");
                await loadData();
            }
        } catch (err) {
            console.error("Recommend product error:", err);
            alert("Failed to submit product recommendation.");
        } finally {
            setSubmitting(false);
        }
    };

    const filteredProducts = products.filter((p) => {
        const term = searchTerm.toLowerCase();
        return p.name?.toLowerCase().includes(term) || p.description?.toLowerCase().includes(term);
    });

    return (
        <div className="therapist-products-container">
            <div className="section-header">
                <div>
                    <h2>Therapy Product Catalog & Prescriptions</h2>
                    <p>
                        Browse developmental aids from the CareBridge marketplace and recommend clinical therapy tools directly to parents.
                    </p>
                </div>
            </div>

            {message && (
                <div className="alert-message alert-success">
                    <FaCheckCircle />
                    <span>{message}</span>
                </div>
            )}

            {/* Controls Tabs */}
            <div className="table-controls-card">
                <div className="status-tabs">
                    <button
                        className={`tab-btn ${activeTab === "CATALOG" ? "active" : ""}`}
                        onClick={() => setActiveTab("CATALOG")}
                    >
                        Marketplace Catalog ({products.length})
                    </button>
                    <button
                        className={`tab-btn ${activeTab === "SENT" ? "active" : ""}`}
                        onClick={() => setActiveTab("SENT")}
                    >
                        Recommended to Parents ({recommendations.length})
                    </button>
                </div>

                {activeTab === "CATALOG" && (
                    <div className="search-bar">
                        <FaSearch className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search therapy aids, tools..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                )}
            </div>

            {loading ? (
                <div className="therapist-card card-loading">
                    <FaSpinner className="spin" />
                    <p>Loading therapy products...</p>
                </div>
            ) : activeTab === "CATALOG" ? (
                filteredProducts.length === 0 ? (
                    <div className="therapist-card empty-card">
                        <FaBoxOpen className="empty-icon" />
                        <h3>No products found</h3>
                    </div>
                ) : (
                    <div className="products-grid">
                        {filteredProducts.map((prod) => {
                            const categoryLabel =
                                typeof prod.category === "object" && prod.category?.name
                                    ? prod.category.name
                                    : typeof prod.category === "string" && prod.category.length < 20
                                    ? prod.category
                                    : "Developmental Therapy Aid";

                            const primaryImage =
                                prod.images && prod.images.length > 0 ? prod.images[0] : "";

                            return (
                                <div key={prod._id} className="product-card">
                                    <div className="product-img-box">
                                        {primaryImage ? (
                                            <img
                                                src={
                                                    primaryImage.startsWith("http") || primaryImage.startsWith("data:")
                                                        ? primaryImage
                                                        : `http://localhost:5000${primaryImage}`
                                                }
                                                alt={prod.name}
                                                onError={(e) => {
                                                    e.currentTarget.style.display = "none";
                                                    const placeholder = e.currentTarget.parentElement.querySelector(".placeholder-icon-wrap");
                                                    if (placeholder) placeholder.style.display = "flex";
                                                }}
                                            />
                                        ) : null}
                                        <div
                                            className="placeholder-icon-wrap"
                                            style={{ display: primaryImage ? "none" : "flex" }}
                                        >
                                            <FaBoxOpen className="placeholder-icon" />
                                            <span>CareBridge Therapy Aid</span>
                                        </div>
                                    </div>

                                    <div className="product-card-body">
                                        <div className="product-category-tag">{categoryLabel}</div>
                                        <h4>{prod.name}</h4>
                                        <p className="product-desc-clamp">{prod.description}</p>
                                        <div className="product-price-row">
                                            <span className="product-price">₹{prod.price}</span>
                                            {prod.rating > 0 && (
                                                <span className="product-rating">
                                                    <FaStar /> {prod.rating}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="product-card-footer">
                                        <button
                                            className="btn-primary-action"
                                            onClick={() => handleOpenRecommend(prod)}
                                        >
                                            <FaThumbsUp /> Recommend to Child
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )
            ) : (
                /* Recommendations list */
                recommendations.length === 0 ? (
                    <div className="therapist-card empty-card">
                        <FaBoxOpen className="empty-icon" />
                        <h3>No Recommendations Sent Yet</h3>
                        <p>Browse the marketplace catalog and recommend tools tailored to your clients.</p>
                    </div>
                ) : (
                    <div className="recommendations-list">
                        {recommendations.map((rec) => (
                            <div key={rec._id} className="rec-item-card">
                                <div className="rec-header">
                                    <div>
                                        <span className={`priority-pill priority-${rec.priority?.toLowerCase()}`}>
                                            {rec.priority} Priority
                                        </span>
                                        <h4>{rec.product?.name || "Therapy Tool"}</h4>
                                        <span className="rec-child-text">
                                            <FaChild /> Recommended for: <strong>{rec.child?.name || "Child Client"}</strong>
                                        </span>
                                    </div>
                                    <span className="rec-date">
                                        {new Date(rec.recommendedDate).toLocaleDateString()}
                                    </span>
                                </div>

                                <div className="rec-body">
                                    <div className="rec-field">
                                        <strong>Clinical Rationale:</strong>
                                        <p>{rec.clinicalReason}</p>
                                    </div>
                                    {rec.usageInstructions && (
                                        <div className="rec-field">
                                            <strong>Usage Guidance for Parents:</strong>
                                            <p>{rec.usageInstructions}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )
            )}

            {/* Modal for recommending product */}
            {showModal && selectedProduct && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Recommend Product: {selectedProduct.name}</h3>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleRecommendSubmit} className="modal-form">
                            <div className="modal-body">
                                <div className="form-group">
                                    <label>Select Child Client <span className="req">*</span></label>
                                    <select
                                        value={childId}
                                        onChange={(e) => setChildId(e.target.value)}
                                        required
                                    >
                                        <option value="">-- Choose child --</option>
                                        {children.map((c) => (
                                            <option key={c._id} value={c._id}>
                                                {c.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Recommendation Priority</label>
                                    <select
                                        value={priority}
                                        onChange={(e) => setPriority(e.target.value)}
                                    >
                                        <option value="High">High (Essential for therapy goals)</option>
                                        <option value="Medium">Medium (Recommended aid)</option>
                                        <option value="Low">Low (Beneficial add-on)</option>
                                        <option value="Optional">Optional</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Clinical Rationale / Reasoning <span className="req">*</span></label>
                                    <textarea
                                        rows="3"
                                        placeholder="Explain to the parent how this product assists with their child's therapy exercises..."
                                        value={clinicalReason}
                                        onChange={(e) => setClinicalReason(e.target.value)}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Home Usage Instructions</label>
                                    <textarea
                                        rows="2"
                                        placeholder="e.g. Use for 15 minutes twice daily after sensory play..."
                                        value={usageInstructions}
                                        onChange={(e) => setUsageInstructions(e.target.value)}
                                    />
                                </div>
                            </div>

                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn-cancel"
                                    onClick={() => setShowModal(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn-primary-action"
                                    disabled={submitting}
                                >
                                    {submitting ? <><FaSpinner className="spin" /> Sending...</> : "Prescribe Recommendation"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TherapistProducts;
