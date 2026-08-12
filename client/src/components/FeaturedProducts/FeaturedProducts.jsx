import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    FaShoppingCart,
    FaArrowRight,
    FaStar,
    FaCheckCircle,
    FaSpinner,
} from "react-icons/fa";

import api from "../../services/api";

import "./FeaturedProducts.css";

const FeaturedProducts = () => {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [addingProductId, setAddingProductId] = useState(null);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        fetchFeaturedProducts();
    }, []);

    const fetchFeaturedProducts = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                "/products/published?featured=true"
            );

            if (response.data?.success) {
                setProducts(
                    Array.isArray(response.data.products)
                        ? response.data.products.slice(0, 4)
                        : []
                );
            } else {
                setProducts([]);
            }
        } catch (err) {
            console.error(
                "Featured products error:",
                err
            );

            setError(
                "Unable to load featured products."
            );
        } finally {
            setLoading(false);
        }
    };

    const handleAddToCart = async (productId) => {
        const token =
            localStorage.getItem("ccb_token") ||
            localStorage.getItem("token");

        if (!token) {
            navigate("/login", {
                state: {
                    from: "/",
                    message:
                        "Please login to add products to your cart.",
                },
            });

            return;
        }

        try {
            setAddingProductId(productId);
            setMessage("");
            setError("");

            const response = await api.post(
                "/cart",
                {
                    productId,
                    quantity: 1,
                }
            );

            if (response.data?.success) {
                setMessage(
                    "Product added to your cart."
                );

                setTimeout(() => {
                    setMessage("");
                }, 3000);
            } else {
                setError(
                    response.data?.message ||
                    "Unable to add product to cart."
                );
            }
        } catch (err) {
            console.error(
                "Add to cart error:",
                err
            );

            if (err.response?.status === 401) {
                localStorage.removeItem("ccb_token");
                localStorage.removeItem("ccb_user");

                navigate("/login", {
                    state: {
                        from: "/",
                        message:
                            "Please login to continue.",
                    },
                });

                return;
            }

            setError(
                err.response?.data?.message ||
                "Unable to add product to cart."
            );
        } finally {
            setAddingProductId(null);
        }
    };

    const handleViewAll = () => {
        navigate("/products");
    };

    const handleProductClick = (productId) => {
        navigate(`/products/${productId}`);
    };

    const getProductImage = (product) => {
        if (
            Array.isArray(product?.images) &&
            product.images.length > 0
        ) {
            return product.images[0];
        }

        return null;
    };

    const formatPrice = (price) => {
        return `₹${Number(price || 0).toLocaleString(
            "en-IN"
        )}`;
    };

    if (loading) {
        return (
            <section className="featured-products">
                <div className="featured-products-container">

                    <div className="featured-products-header">
                        <span className="featured-products-badge">
                            CareBridge Shop
                        </span>

                        <h2>
                            Featured
                            <span> Therapy Products</span>
                        </h2>

                        <p>
                            Carefully selected products to support
                            learning, development, and everyday
                            activities.
                        </p>
                    </div>

                    <div className="featured-products-loading">
                        <FaSpinner className="loading-spinner" />

                        <span>
                            Loading products...
                        </span>
                    </div>

                </div>
            </section>
        );
    }

    return (
        <section className="featured-products">
            <div className="featured-products-container">

                {/* HEADER */}
                <div className="featured-products-header">

                    <span className="featured-products-badge">
                        CareBridge Shop
                    </span>

                    <h2>
                        Featured
                        <span> Therapy Products</span>
                    </h2>

                    <p>
                        Carefully selected products to support
                        learning, development, therapy activities,
                        and everyday skills.
                    </p>

                </div>

                {/* SUCCESS MESSAGE */}
                {message && (
                    <div className="featured-products-message success-message">
                        <FaCheckCircle />
                        <span>
                            {message}
                        </span>
                    </div>
                )}

                {/* ERROR MESSAGE */}
                {error && (
                    <div className="featured-products-message error-message">
                        <span>
                            {error}
                        </span>
                    </div>
                )}

                {/* PRODUCTS */}
                {products.length > 0 ? (
                    <div className="featured-products-grid">

                        {products.map((product) => {
                            const image =
                                getProductImage(product);

                            const isAdding =
                                addingProductId ===
                                product._id;

                            return (
                                <article
                                    className="featured-product-card"
                                    key={product._id}
                                >

                                    {/* IMAGE */}
                                    <button
                                        type="button"
                                        className="featured-product-image-button"
                                        onClick={() =>
                                            handleProductClick(
                                                product._id
                                            )
                                        }
                                        aria-label={`View ${product.name}`}
                                    >
                                        <div className="featured-product-image">

                                            {image ? (
                                                <img
                                                    src={image}
                                                    alt={
                                                        product.name
                                                    }
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="featured-product-placeholder">
                                                    🧸
                                                </div>
                                            )}

                                            {product.isFeatured && (
                                                <span className="featured-label">
                                                    Featured
                                                </span>
                                            )}

                                        </div>
                                    </button>

                                    {/* CONTENT */}
                                    <div className="featured-product-content">

                                        <div className="featured-product-category">
                                            {product.category?.name ||
                                                "Therapy & Learning"}
                                        </div>

                                        <button
                                            type="button"
                                            className="featured-product-name"
                                            onClick={() =>
                                                handleProductClick(
                                                    product._id
                                                )
                                            }
                                        >
                                            {product.name}
                                        </button>

                                        <p className="featured-product-description">
                                            {product.description
                                                ? product.description.length >
                                                  85
                                                    ? `${product.description.substring(
                                                          0,
                                                          85
                                                      )}...`
                                                    : product.description
                                                : "Helpful learning and development resource for children."}
                                        </p>

                                        {/* RATING */}
                                        <div className="featured-product-rating">

                                            <div className="stars">
                                                <FaStar />
                                                <span>
                                                    {Number(
                                                        product.ratingAvg ||
                                                            0
                                                    ).toFixed(1)}
                                                </span>
                                            </div>

                                            <span>
                                                (
                                                {Number(
                                                    product.reviewCount ||
                                                        0
                                                )}
                                                )
                                            </span>

                                        </div>

                                        {/* PRICE */}
                                        <div className="featured-product-price-row">

                                            <div className="featured-product-prices">

                                                <strong>
                                                    {formatPrice(
                                                        product.price
                                                    )}
                                                </strong>

                                                {product.originalPrice &&
                                                    Number(
                                                        product.originalPrice
                                                    ) >
                                                        Number(
                                                            product.price
                                                        ) && (
                                                        <del>
                                                            {formatPrice(
                                                                product.originalPrice
                                                            )}
                                                        </del>
                                                    )}

                                            </div>

                                            {product.originalPrice &&
                                                Number(
                                                    product.originalPrice
                                                ) >
                                                    Number(
                                                        product.price
                                                    ) && (
                                                    <span className="discount-badge">
                                                        {Math.round(
                                                            ((Number(
                                                                product.originalPrice
                                                            ) -
                                                                Number(
                                                                    product.price
                                                                )) /
                                                                Number(
                                                                    product.originalPrice
                                                                )) *
                                                                100
                                                        )}
                                                        % OFF
                                                    </span>
                                                )}

                                        </div>

                                        {/* STOCK */}
                                        <div className="featured-product-stock">
                                            <FaCheckCircle />

                                            <span>
                                                {Number(
                                                    product.stock || 0
                                                ) > 0
                                                    ? "In Stock"
                                                    : "Out of Stock"}
                                            </span>
                                        </div>

                                        {/* ADD TO CART */}
                                        <button
                                            type="button"
                                            className="featured-add-cart-btn"
                                            disabled={
                                                isAdding ||
                                                Number(
                                                    product.stock || 0
                                                ) <= 0
                                            }
                                            onClick={() =>
                                                handleAddToCart(
                                                    product._id
                                                )
                                            }
                                        >
                                            {isAdding ? (
                                                <>
                                                    <FaSpinner className="loading-spinner" />
                                                    Adding...
                                                </>
                                            ) : (
                                                <>
                                                    <FaShoppingCart />
                                                    Add to Cart
                                                </>
                                            )}
                                        </button>

                                    </div>
                                </article>
                            );
                        })}

                    </div>
                ) : (
                    <div className="featured-products-empty">

                        <div className="empty-icon">
                            🧸
                        </div>

                        <h3>
                            Products Coming Soon
                        </h3>

                        <p>
                            Our featured therapy products will
                            appear here once they are published.
                        </p>

                    </div>
                )}

                {/* VIEW ALL */}
                <div className="featured-products-footer">

                    <button
                        type="button"
                        className="featured-view-all-btn"
                        onClick={handleViewAll}
                    >
                        <span>
                            View All Products
                        </span>

                        <FaArrowRight />
                    </button>

                </div>

            </div>
        </section>
    );
};

export default FeaturedProducts;