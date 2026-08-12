import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    FaBoxOpen,
    FaSearch,
    FaPlus,
    FaEdit,
    FaTrash,
    FaCheck,
    FaTimes,
    FaTags,
    FaRobot,
    FaUserShield,
} from "react-icons/fa";
import AdminSidebar from "../../components/AdminSidebar/AdminSidebar";
import adminService from "../../services/adminService";
import api from "../../services/api";
import "./AdminDashboard.css";
import "./AdminCommon.css";

function AdminProducts() {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [message, setMessage] = useState({ text: "", type: "" });

    // Modals
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState({
        name: "",
        description: "",
        price: "",
        originalPrice: "",
        stock: 10,
        category: "",
        diseaseTags: "",
        material: "",
        ageRecommendation: "3-8 years",
        safetyGuide: "",
        cleaningGuide: "",
        isPublished: true,
    });

    const loadProducts = async () => {
        try {
            setLoading(true);
            const data = await adminService.getProducts({
                search,
                category: categoryFilter,
                status: statusFilter,
            });
            setProducts(data.products || []);
        } catch (err) {
            console.error("LOAD PRODUCTS ERROR:", err);
            setMessage({
                text: err.response?.data?.message || "Failed to load products",
                type: "error",
            });
        } finally {
            setLoading(false);
        }
    };

    const loadCategories = async () => {
        try {
            const res = await api.get("/categories");
            setCategories(res.data.data || []);
        } catch (err) {
            console.error("LOAD CATEGORIES ERROR:", err);
        }
    };

    useEffect(() => {
        const storedUser = localStorage.getItem("ccb_user");
        if (!storedUser) {
            navigate("/login");
            return;
        }
        const user = JSON.parse(storedUser);
        if (user.role !== "admin") {
            navigate("/login");
            return;
        }
        loadCategories();
        loadProducts();
    }, [categoryFilter, statusFilter]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        loadProducts();
    };

    const openCreateModal = () => {
        setEditingProduct(null);
        setFormData({
            name: "",
            description: "",
            price: "",
            originalPrice: "",
            stock: 15,
            category: categories[0]?._id || "",
            diseaseTags: "Autism Support, Sensory Needs",
            material: "Child-safe non-toxic materials",
            ageRecommendation: "3-8 years",
            safetyGuide: "Use under adult supervision.",
            cleaningGuide: "Wipe with damp cloth and mild soap.",
            isPublished: true,
        });
        setShowModal(true);
    };

    const openEditModal = (prod) => {
        setEditingProduct(prod);
        setFormData({
            name: prod.name || "",
            description: prod.description || "",
            price: prod.price || "",
            originalPrice: prod.originalPrice || "",
            stock: prod.stock !== undefined ? prod.stock : 0,
            category: prod.category?._id || prod.category || "",
            diseaseTags: Array.isArray(prod.diseaseTags) ? prod.diseaseTags.join(", ") : "",
            material: prod.material || "",
            ageRecommendation: prod.ageRecommendation || "",
            safetyGuide: prod.safetyGuide || "",
            cleaningGuide: prod.cleaningGuide || "",
            isPublished: prod.isPublished !== false,
        });
        setShowModal(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...formData,
                price: Number(formData.price),
                originalPrice: formData.originalPrice ? Number(formData.originalPrice) : Number(formData.price) * 1.25,
                stock: Number(formData.stock),
                diseaseTags: formData.diseaseTags
                    .split(",")
                    .map((t) => t.trim())
                    .filter(Boolean),
            };

            if (editingProduct) {
                await adminService.updateProduct(editingProduct._id, payload);
                setMessage({ text: "Product updated successfully!", type: "success" });
            } else {
                await adminService.createProduct(payload);
                setMessage({ text: "New therapy product added to marketplace!", type: "success" });
            }

            setShowModal(false);
            loadProducts();
        } catch (err) {
            setMessage({
                text: err.response?.data?.message || "Failed to save product",
                type: "error",
            });
        }
    };

    const handleDeleteProduct = async (prod) => {
        if (!window.confirm(`Delete ${prod.name} from marketplace?`)) return;

        try {
            await adminService.deleteProduct(prod._id);
            setMessage({ text: "Product deleted successfully.", type: "success" });
            loadProducts();
        } catch (err) {
            setMessage({
                text: err.response?.data?.message || "Failed to delete product",
                type: "error",
            });
        }
    };

    const lowStockCount = products.filter((p) => (p.stock || 0) <= 5).length;

    return (
        <div className="admin-dashboard">
            <AdminSidebar />

            <main className="admin-main">
                <header className="admin-header">
                    <div>
                        <h1>Marketplace Products Management</h1>
                        <p>Manage pediatric therapy tools, sensory equipment, stock levels, and pricing.</p>
                    </div>

                    <div className="admin-header-right">
                        <div style={{ display: "flex", gap: "10px" }}>
                            <button
                                className="admin-btn admin-btn-secondary"
                                onClick={() => navigate("/admin/ai-products")}
                            >
                                <FaRobot /> AI Product Sourcing
                            </button>
                            <button className="admin-btn admin-btn-primary" onClick={openCreateModal}>
                                <FaPlus /> Add Product
                            </button>
                        </div>
                    </div>
                </header>

                {message.text && (
                    <div className={`admin-alert admin-alert-${message.type}`}>
                        {message.text}
                    </div>
                )}

                {/* STATS */}
                <div className="admin-stat-grid" style={{ marginBottom: "24px" }}>
                    <div className="admin-stat-card">
                        <div className="stat-icon orders"><FaBoxOpen /></div>
                        <div className="stat-content">
                            <span>Total Products</span>
                            <strong>{products.length}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon active"><FaCheck /></div>
                        <div className="stat-content">
                            <span>Published Live</span>
                            <strong>{products.filter((p) => p.isPublished !== false).length}</strong>
                        </div>
                    </div>
                    <div className="admin-stat-card">
                        <div className="stat-icon" style={{ background: "#fef2f2", color: "#dc2626" }}><FaBoxOpen /></div>
                        <div className="stat-content">
                            <span>Low Stock (≤ 5)</span>
                            <strong style={{ color: lowStockCount > 0 ? "#dc2626" : "inherit" }}>
                                {lowStockCount}
                            </strong>
                        </div>
                    </div>
                </div>

                {/* TOOLBAR */}
                <div className="admin-toolbar">
                    <form className="admin-toolbar-left" onSubmit={handleSearchSubmit}>
                        <div className="admin-search-box">
                            <FaSearch />
                            <input
                                type="text"
                                className="admin-input"
                                placeholder="Search products by title or disease tag..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                        <button type="submit" className="admin-btn admin-btn-primary admin-btn-sm">
                            Search
                        </button>
                    </form>

                    <div className="admin-toolbar-right">
                        <select
                            className="admin-select"
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                        >
                            <option value="all">All Categories</option>
                            {categories.map((c) => (
                                <option key={c._id} value={c._id}>
                                    {c.name}
                                </option>
                            ))}
                        </select>

                        <select
                            className="admin-select"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="all">All Status</option>
                            <option value="published">Published Only</option>
                            <option value="unpublished">Unpublished Only</option>
                        </select>
                    </div>
                </div>

                {/* PRODUCTS TABLE */}
                <div className="admin-table-responsive">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Product</th>
                                <th>Category</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Status</th>
                                <th>Tags</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: "center", padding: "40px" }}>
                                        Loading marketplace products...
                                    </td>
                                </tr>
                            ) : products.length === 0 ? (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: "center", padding: "40px" }}>
                                        No products found in marketplace. Click "Add Product" or use "AI Product Sourcing" from Alibaba!
                                    </td>
                                </tr>
                            ) : (
                                products.map((p) => (
                                    <tr key={p._id}>
                                        <td>
                                            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                                                {p.images?.[0] ? (
                                                    <img
                                                        src={p.images[0]}
                                                        alt={p.name}
                                                        style={{ width: "42px", height: "42px", borderRadius: "8px", objectFit: "cover" }}
                                                    />
                                                ) : (
                                                    <div style={{ width: "42px", height: "42px", borderRadius: "8px", background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center" }}>
                                                        <FaBoxOpen color="#94a3b8" />
                                                    </div>
                                                )}
                                                <div>
                                                    <div style={{ fontWeight: 650, color: "#1e293b", maxWidth: "260px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                        {p.name}
                                                    </div>
                                                    <div style={{ fontSize: "11px", color: "#64748b" }}>
                                                        {p.material || "Child-safe material"}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td>{p.category?.name || "General Therapy"}</td>
                                        <td>
                                            <strong style={{ color: "#10b981" }}>₹{p.price}</strong>
                                            {p.originalPrice && p.originalPrice > p.price && (
                                                <span style={{ fontSize: "11px", color: "#94a3b8", textDecoration: "line-through", marginLeft: "6px" }}>
                                                    ₹{p.originalPrice}
                                                </span>
                                            )}
                                        </td>
                                        <td>
                                            <span
                                                className={`badge-pill ${
                                                    (p.stock || 0) <= 5 ? "badge-danger" : "badge-success"
                                                }`}
                                            >
                                                {p.stock ?? 0} in stock
                                            </span>
                                        </td>
                                        <td>
                                            <span
                                                className={`badge-pill ${
                                                    p.isPublished !== false ? "badge-success" : "badge-warning"
                                                }`}
                                            >
                                                {p.isPublished !== false ? "Live" : "Draft"}
                                            </span>
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", gap: "4px", flexWrap: "wrap", maxWidth: "200px" }}>
                                                {p.diseaseTags?.slice(0, 2).map((t, idx) => (
                                                    <span key={idx} style={{ fontSize: "10px", background: "#f1f5f9", padding: "2px 6px", borderRadius: "4px", color: "#475569" }}>
                                                        {t}
                                                    </span>
                                                ))}
                                                {p.diseaseTags?.length > 2 && (
                                                    <span style={{ fontSize: "10px", color: "#94a3b8" }}>+{p.diseaseTags.length - 2}</span>
                                                )}
                                            </div>
                                        </td>
                                        <td>
                                            <div style={{ display: "flex", gap: "6px" }}>
                                                <button
                                                    className="admin-btn admin-btn-secondary admin-btn-sm"
                                                    title="Edit Product"
                                                    onClick={() => openEditModal(p)}
                                                >
                                                    <FaEdit />
                                                </button>
                                                <button
                                                    className="admin-btn admin-btn-danger admin-btn-sm"
                                                    title="Delete Product"
                                                    onClick={() => handleDeleteProduct(p)}
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* MODAL */}
                {showModal && (
                    <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
                        <div className="admin-modal" style={{ maxWidth: "680px" }} onClick={(e) => e.stopPropagation()}>
                            <div className="admin-modal-header">
                                <h3>{editingProduct ? "Edit Product" : "Add New Therapy Product"}</h3>
                                <button className="admin-modal-close" onClick={() => setShowModal(false)}>
                                    <FaTimes />
                                </button>
                            </div>
                            <form onSubmit={handleFormSubmit}>
                                <div className="admin-modal-body">
                                    <div className="form-group">
                                        <label>Product Title *</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            required
                                            value={formData.name}
                                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>

                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                                        <div className="form-group">
                                            <label>Category *</label>
                                            <select
                                                className="form-control"
                                                required
                                                value={formData.category}
                                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                            >
                                                <option value="">Select Category</option>
                                                {categories.map((c) => (
                                                    <option key={c._id} value={c._id}>{c.name}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label>Age Recommendation</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={formData.ageRecommendation}
                                                onChange={(e) => setFormData({ ...formData, ageRecommendation: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "14px" }}>
                                        <div className="form-group">
                                            <label>Selling Price (₹) *</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                required
                                                min="0"
                                                value={formData.price}
                                                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Original Price (₹)</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                min="0"
                                                value={formData.originalPrice}
                                                onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label>Available Stock</label>
                                            <input
                                                type="number"
                                                className="form-control"
                                                min="0"
                                                value={formData.stock}
                                                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>Disease / Condition Tags (comma separated)</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Autism Support, Speech Therapy, Fine Motor Skills"
                                            value={formData.diseaseTags}
                                            onChange={(e) => setFormData({ ...formData, diseaseTags: e.target.value })}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Description</label>
                                        <textarea
                                            className="form-control"
                                            rows="3"
                                            value={formData.description}
                                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        ></textarea>
                                    </div>

                                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                                        <input
                                            type="checkbox"
                                            id="isPublished"
                                            checked={formData.isPublished}
                                            onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                                        />
                                        <label htmlFor="isPublished" style={{ margin: 0, textTransform: "none", cursor: "pointer" }}>
                                            Publish directly to marketplace shop
                                        </label>
                                    </div>
                                </div>
                                <div className="admin-modal-footer">
                                    <button type="button" className="admin-btn admin-btn-secondary" onClick={() => setShowModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="admin-btn admin-btn-primary">
                                        {editingProduct ? "Save Changes" : "Create Product"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}

export default AdminProducts;
