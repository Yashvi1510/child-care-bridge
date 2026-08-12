import React, {
    useEffect,
    useState,
} from "react";

import {
    FaShoppingCart,
    FaStar,
    FaHeart,
    FaSearch,
    FaSpinner,
    FaBoxOpen,
    FaRobot,
    FaTimes,
    FaArrowRight,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

import api from "../../services/api";

import "./ParentShop.css";

const ParentShop = () => {
    const navigate = useNavigate();

    // =====================================================
    // STATE
    // =====================================================

    const [products, setProducts] =
        useState([]);

    const [categories, setCategories] =
        useState([]);

    const [selectedCategory, setSelectedCategory] =
        useState("all");

    const [search, setSearch] =
        useState("");

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [cartMessage, setCartMessage] =
        useState("");

    const [cartLoading, setCartLoading] =
        useState("");

    const [aiOpen, setAiOpen] =
        useState(false);

    const [aiLoading, setAiLoading] =
        useState(false);

    const [aiRecommendations, setAiRecommendations] =
        useState([]);

    const [aiForm, setAiForm] =
        useState({
            age: "",
            developmentArea: "",
            concern: "",
        });

    // =====================================================
    // LOAD DATA
    // =====================================================

    useEffect(() => {
        loadCategories();
        loadProducts();
    }, []);

    // =====================================================
    // LOAD CATEGORIES
    // =====================================================

    const loadCategories = async () => {
        try {
            const response =
                await api.get("/categories");

            setCategories(
                response.data?.data || []
            );
        } catch (error) {
            console.error(
                "Category loading error:",
                error
            );

            setCategories([]);
        }
    };

    // =====================================================
    // LOAD PRODUCTS
    // =====================================================

    const loadProducts = async () => {
        try {
            setLoading(true);
            setError("");

            let url =
                "/products/published";

            const params = [];

            // CATEGORY FILTER
            if (
                selectedCategory !==
                "all"
            ) {
                params.push(
                    `category=${encodeURIComponent(
                        selectedCategory
                    )}`
                );
            }

            // SEARCH FILTER
            if (
                search.trim()
            ) {
                params.push(
                    `search=${encodeURIComponent(
                        search.trim()
                    )}`
                );
            }

            if (
                params.length > 0
            ) {
                url +=
                    "?" +
                    params.join("&");
            }

            const response =
                await api.get(url);

            setProducts(
                response.data?.products ||
                response.data?.data ||
                []
            );
        } catch (error) {
            console.error(
                "Product loading error:",
                error
            );

            setError(
                error.response?.data
                    ?.message ||
                "Unable to load approved products."
            );

            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    // =====================================================
    // SEARCH
    // =====================================================

    const handleSearch = (event) => {
        event.preventDefault();

        loadProducts();
    };

    // =====================================================
    // CATEGORY
    // =====================================================

    const handleCategory = (value) => {
        setSelectedCategory(value);

        setTimeout(() => {
            loadProducts();
        }, 0);
    };

    // =====================================================
    // ADD TO CART
    // =====================================================

    const addToCart = async (product) => {
        if (!product?._id) {
            setCartMessage(
                "Invalid product."
            );

            return;
        }

        if (
            product.stock !== undefined &&
            Number(product.stock) <= 0
        ) {
            setCartMessage(
                "This product is currently out of stock."
            );

            return;
        }

        try {
            setCartLoading(
                product._id
            );

            await api.post(
                "/cart",
                {
                    productId:
                        product._id,
                    quantity: 1,
                }
            );

            setCartMessage(
                `${product.name} added to cart.`
            );

            setTimeout(() => {
                setCartMessage("");
            }, 2500);
        } catch (error) {
            console.error(
                "Add cart error:",
                error
            );

            if (
                error.response?.status ===
                401
            ) {
                setCartMessage(
                    "Please login to add products to your cart."
                );

                setTimeout(() => {
                    navigate("/login");
                }, 1200);

                return;
            }

            setCartMessage(
                error.response?.data
                    ?.message ||
                "Unable to add product to cart."
            );

            setTimeout(() => {
                setCartMessage("");
            }, 3000);
        } finally {
            setCartLoading("");
        }
    };

    // =====================================================
    // GO TO CART
    // =====================================================

    const goToCart = () => {
        navigate(
            "/parent-dashboard/cart"
        );
    };

    // =====================================================
    // IMAGE
    // =====================================================

    const getImage = (product) => {
        if (
            product?.images &&
            Array.isArray(product.images) &&
            product.images.length > 0
        ) {
            return product.images[0];
        }

        if (
            product?.image
        ) {
            return product.image;
        }

        return "https://images.unsplash.com/photo-1607453998774-d533f65dac99?auto=format&fit=crop&w=800&q=80";
    };

    // =====================================================
    // AI PRODUCT RECOMMENDATION
    // =====================================================

    const handleAI = async (event) => {
        event.preventDefault();

        try {
            setAiLoading(true);

            setAiRecommendations([]);

            const response =
                await api.post(
                    "/products/ai-recommend",
                    aiForm
                );

            setAiRecommendations(
                response.data
                    ?.recommendations ||
                []
            );
        } catch (error) {
            console.error(
                "AI recommendation error:",
                error
            );

            setAiRecommendations([]);

            setCartMessage(
                error.response?.data
                    ?.message ||
                "Unable to generate AI recommendations."
            );

            setTimeout(() => {
                setCartMessage("");
            }, 3000);
        } finally {
            setAiLoading(false);
        }
    };

    // =====================================================
    // CLOSE AI MODAL
    // =====================================================

    const closeAI = () => {
        setAiOpen(false);

        setAiRecommendations([]);

        setAiForm({
            age: "",
            developmentArea: "",
            concern: "",
        });
    };

    // =====================================================
    // STARS
    // =====================================================

    const stars = (rating) => {
        const value =
            Number(rating || 0);

        return (
            <div className="parent-shop-stars">
                {[1, 2, 3, 4, 5].map(
                    (star) => (
                        <FaStar
                            key={star}
                            className={
                                star <=
                                value
                                    ? "filled"
                                    : ""
                            }
                        />
                    )
                )}
            </div>
        );
    };

    // =====================================================
    // PRODUCT STOCK
    // =====================================================

    const isOutOfStock = (product) => {
        if (
            product?.stock ===
            undefined ||
            product?.stock ===
            null
        ) {
            return false;
        }

        return (
            Number(product.stock) <= 0
        );
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div className="parent-shop-page">

            {/* =================================================
                CART TOAST
            ================================================= */}

            {cartMessage && (
                <div className="parent-shop-toast">
                    <FaShoppingCart />

                    <span>
                        {cartMessage}
                    </span>

                    {cartMessage.includes(
                        "added to cart"
                    ) && (
                        <button
                            onClick={
                                goToCart
                            }
                        >
                            View Cart
                            <FaArrowRight />
                        </button>
                    )}
                </div>
            )}

            {/* =================================================
                HERO
            ================================================= */}

            <section className="parent-shop-hero">

                <div className="parent-shop-hero-content">

                    <span className="parent-shop-eyebrow">
                        CAREBRIDGE MARKETPLACE
                    </span>

                    <h1>
                        Products for{" "}
                        <strong>
                            Growth &
                            Development
                        </strong>
                    </h1>

                    <p>
                        Shop admin-approved
                        therapy, learning,
                        sensory and
                        developmental products
                        selected for children.
                    </p>

                </div>

                <button
                    className="parent-ai-button"
                    onClick={() =>
                        setAiOpen(true)
                    }
                >
                    <FaRobot />

                    <span>
                        AI Product Guide
                    </span>
                </button>

            </section>

            {/* =================================================
                SEARCH
            ================================================= */}

            <section className="parent-shop-controls">

                <form
                    onSubmit={
                        handleSearch
                    }
                    className="parent-shop-search"
                >
                    <FaSearch />

                    <input
                        type="text"
                        value={search}
                        onChange={(
                            event
                        ) =>
                            setSearch(
                                event.target
                                    .value
                            )
                        }
                        placeholder="Search approved products..."
                    />

                    <button type="submit">
                        Search
                    </button>
                </form>

            </section>

            {/* =================================================
                CATEGORIES
            ================================================= */}

            <section className="parent-shop-categories">

                <button
                    type="button"
                    className={
                        selectedCategory ===
                        "all"
                            ? "active"
                            : ""
                    }
                    onClick={() =>
                        handleCategory(
                            "all"
                        )
                    }
                >
                    All Products
                </button>

                {categories.map(
                    (category) => (
                        <button
                            type="button"
                            key={
                                category._id
                            }
                            className={
                                selectedCategory ===
                                category.slug
                                    ? "active"
                                    : ""
                            }
                            onClick={() =>
                                handleCategory(
                                    category.slug
                                )
                            }
                        >
                            {category.icon ||
                                "🧩"}

                            {" "}

                            {
                                category.name
                            }
                        </button>
                    )
                )}

            </section>

            {/* =================================================
                PRODUCTS
            ================================================= */}

            <section className="parent-shop-products">

                <div className="parent-shop-section-heading">

                    <div>

                        <span>
                            APPROVED PRODUCTS
                        </span>

                        <h2>
                            Shop for Your Child
                        </h2>

                    </div>

                    {!loading &&
                        !error && (
                            <span>
                                {
                                    products.length
                                }{" "}
                                products
                            </span>
                        )}

                </div>

                {/* =================================================
                    LOADING
                ================================================= */}

                {loading && (
                    <div className="parent-shop-status">

                        <FaSpinner className="spin" />

                        <h3>
                            Loading Products...
                        </h3>

                        <p>
                            Please wait while
                            we load approved
                            products.
                        </p>

                    </div>
                )}

                {/* =================================================
                    ERROR
                ================================================= */}

                {!loading &&
                    error && (
                        <div className="parent-shop-status error">

                            <FaBoxOpen />

                            <h3>
                                Unable to Load
                                Products
                            </h3>

                            <p>
                                {error}
                            </p>

                            <button
                                onClick={
                                    loadProducts
                                }
                            >
                                Try Again
                            </button>

                        </div>
                    )}

                {/* =================================================
                    EMPTY
                ================================================= */}

                {!loading &&
                    !error &&
                    products.length ===
                        0 && (
                        <div className="parent-shop-status">

                            <FaBoxOpen />

                            <h3>
                                No Approved
                                Products
                            </h3>

                            <p>
                                Products approved
                                by the admin will
                                appear here.
                            </p>

                        </div>
                    )}

                {/* =================================================
                    PRODUCT GRID
                ================================================= */}

                {!loading &&
                    !error &&
                    products.length >
                        0 && (
                        <div className="parent-products-grid">

                            {products.map(
                                (
                                    product
                                ) => {

                                    const outOfStock =
                                        isOutOfStock(
                                            product
                                        );

                                    const adding =
                                        cartLoading ===
                                        product._id;

                                    return (
                                        <article
                                            className="parent-product-card"
                                            key={
                                                product._id
                                            }
                                        >

                                            {/* IMAGE */}

                                            <div className="parent-product-image">

                                                <img
                                                    src={getImage(
                                                        product
                                                    )}
                                                    alt={
                                                        product.name ||
                                                        "Product"
                                                    }
                                                />

                                                {product.originalPrice >
                                                    product.price && (
                                                    <span>
                                                        SALE
                                                    </span>
                                                )}

                                                {outOfStock && (
                                                    <div className="parent-product-out-of-stock">
                                                        Out of Stock
                                                    </div>
                                                )}

                                                <button
                                                    type="button"
                                                    className="parent-product-heart"
                                                    aria-label="Add to wishlist"
                                                >
                                                    <FaHeart />
                                                </button>

                                            </div>

                                            {/* CONTENT */}

                                            <div className="parent-product-content">

                                                <small>
                                                    {
                                                        product
                                                            .category
                                                            ?.name
                                                    }
                                                </small>

                                                <h3>
                                                    {
                                                        product.name
                                                    }
                                                </h3>

                                                {/* RATING */}

                                                <div className="parent-product-rating">

                                                    {stars(
                                                        product.ratingAvg
                                                    )}

                                                    <span>
                                                        (
                                                        {
                                                            product.reviewCount ||
                                                            0
                                                        }
                                                        )
                                                    </span>

                                                </div>

                                                {/* DESCRIPTION */}

                                                <p>
                                                    {
                                                        product.description ||
                                                        "Development-focused product for children."
                                                    }
                                                </p>

                                                {/* PRICE + CART */}

                                                <div className="parent-product-bottom">

                                                    <div className="parent-product-price">

                                                        <strong>
                                                            ₹
                                                            {Number(
                                                                product.price ||
                                                                0
                                                            ).toLocaleString(
                                                                "en-IN"
                                                            )}
                                                        </strong>

                                                        {product.originalPrice >
                                                            product.price && (
                                                            <del>
                                                                ₹
                                                                {Number(
                                                                    product.originalPrice
                                                                ).toLocaleString(
                                                                    "en-IN"
                                                                )}
                                                            </del>
                                                        )}

                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            addToCart(
                                                                product
                                                            )
                                                        }
                                                        disabled={
                                                            outOfStock ||
                                                            adding
                                                        }
                                                    >
                                                        {adding ? (
                                                            <>
                                                                <FaSpinner className="spin" />
                                                                Adding
                                                            </>
                                                        ) : (
                                                            <>
                                                                <FaShoppingCart />
                                                                {outOfStock
                                                                    ? "Unavailable"
                                                                    : "Add"}
                                                            </>
                                                        )}
                                                    </button>

                                                </div>

                                            </div>

                                        </article>
                                    );
                                }
                            )}

                        </div>
                    )}

            </section>

            {/* =================================================
                AI MODAL
            ================================================= */}

            {aiOpen && (
                <div
                    className="parent-ai-overlay"
                    onClick={(event) => {
                        if (
                            event.target ===
                            event.currentTarget
                        ) {
                            closeAI();
                        }
                    }}
                >

                    <div className="parent-ai-modal">

                        {/* CLOSE */}

                        <button
                            type="button"
                            className="parent-ai-close"
                            onClick={
                                closeAI
                            }
                            aria-label="Close AI Product Guide"
                        >
                            <FaTimes />
                        </button>

                        {/* HEADING */}

                        <div className="parent-ai-heading">

                            <div className="parent-ai-icon">
                                <FaRobot />
                            </div>

                            <div>

                                <span>
                                    CAREBRIDGE AI
                                </span>

                                <h2>
                                    Find Products
                                    for Your Child
                                </h2>

                                <p>
                                    Tell us about
                                    your child's
                                    needs and we'll
                                    suggest relevant
                                    approved products.
                                </p>

                            </div>

                        </div>

                        {/* AI FORM */}

                        <form
                            onSubmit={
                                handleAI
                            }
                        >

                            {/* AGE */}

                            <label>
                                Child Age

                                <input
                                    type="text"
                                    value={
                                        aiForm.age
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setAiForm(
                                            {
                                                ...aiForm,
                                                age:
                                                    event
                                                        .target
                                                        .value,
                                            }
                                        )
                                    }
                                    placeholder="Example: 5 years"
                                    required
                                />
                            </label>

                            {/* DEVELOPMENT AREA */}

                            <label>
                                Development Area

                                <select
                                    value={
                                        aiForm.developmentArea
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setAiForm(
                                            {
                                                ...aiForm,
                                                developmentArea:
                                                    event
                                                        .target
                                                        .value,
                                            }
                                        )
                                    }
                                    required
                                >

                                    <option value="">
                                        Select area
                                    </option>

                                    <option value="Speech & Language">
                                        Speech &
                                        Language
                                    </option>

                                    <option value="Fine Motor">
                                        Fine Motor
                                    </option>

                                    <option value="Gross Motor">
                                        Gross Motor
                                    </option>

                                    <option value="Sensory">
                                        Sensory
                                    </option>

                                    <option value="Cognitive">
                                        Cognitive
                                    </option>

                                    <option value="Social & Emotional">
                                        Social &
                                        Emotional
                                    </option>

                                </select>
                            </label>

                            {/* CONCERN */}

                            <label>
                                Parent Concern

                                <textarea
                                    value={
                                        aiForm.concern
                                    }
                                    onChange={(
                                        event
                                    ) =>
                                        setAiForm(
                                            {
                                                ...aiForm,
                                                concern:
                                                    event
                                                        .target
                                                        .value,
                                            }
                                        )
                                    }
                                    placeholder="Tell us what kind of activity or support you are looking for..."
                                    rows="4"
                                    required
                                />
                            </label>

                            {/* SUBMIT */}

                            <button
                                className="parent-ai-submit"
                                type="submit"
                                disabled={
                                    aiLoading
                                }
                            >
                                {aiLoading ? (
                                    <>
                                        <FaSpinner className="spin" />

                                        Finding
                                        Products...
                                    </>
                                ) : (
                                    <>
                                        <FaRobot />

                                        Get AI
                                        Recommendations
                                    </>
                                )}
                            </button>

                        </form>

                        {/* =================================================
                            AI RESULTS
                        ================================================= */}

                        {aiRecommendations.length >
                            0 && (
                            <div className="ai-results">

                                <div className="ai-results-heading">

                                    <span>
                                        AI
                                        RECOMMENDATIONS
                                    </span>

                                    <h3>
                                        Recommended
                                        Products
                                    </h3>

                                </div>

                                {aiRecommendations.map(
                                    (
                                        item,
                                        index
                                    ) => {

                                        const product =
                                            item?.product;

                                        if (
                                            !product
                                        ) {
                                            return null;
                                        }

                                        const outOfStock =
                                            isOutOfStock(
                                                product
                                            );

                                        const adding =
                                            cartLoading ===
                                            product._id;

                                        return (
                                            <div
                                                className="ai-product-result"
                                                key={
                                                    product._id ||
                                                    index
                                                }
                                            >

                                                {/* IMAGE */}

                                                <img
                                                    src={getImage(
                                                        product
                                                    )}
                                                    alt={
                                                        product.name ||
                                                        "Recommended product"
                                                    }
                                                />

                                                {/* DETAILS */}

                                                <div className="ai-product-result-content">

                                                    <strong>
                                                        {
                                                            product.name
                                                        }
                                                    </strong>

                                                    <p>
                                                        {
                                                            item.reason ||
                                                            "Recommended based on your child's needs."
                                                        }
                                                    </p>

                                                    <div className="ai-product-result-bottom">

                                                        <span>
                                                            ₹
                                                            {Number(
                                                                product.price ||
                                                                0
                                                            ).toLocaleString(
                                                                "en-IN"
                                                            )}
                                                        </span>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                addToCart(
                                                                    product
                                                                )
                                                            }
                                                            disabled={
                                                                outOfStock ||
                                                                adding
                                                            }
                                                        >
                                                            {adding ? (
                                                                <>
                                                                    <FaSpinner className="spin" />
                                                                    Adding
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <FaShoppingCart />
                                                                    {outOfStock
                                                                        ? "Out of Stock"
                                                                        : "Add to Cart"}
                                                                </>
                                                            )}
                                                        </button>

                                                    </div>

                                                </div>

                                            </div>
                                        );
                                    }
                                )}

                                {/* VIEW CART */}

                                <button
                                    type="button"
                                    className="ai-view-cart"
                                    onClick={() => {
                                        closeAI();

                                        navigate(
                                            "/parent-dashboard/cart"
                                        );
                                    }}
                                >
                                    View My Cart

                                    <FaArrowRight />
                                </button>

                            </div>
                        )}

                    </div>

                </div>
            )}

        </div>
    );
};

export default ParentShop;