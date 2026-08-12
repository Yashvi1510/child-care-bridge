import React, {
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";
import {
    Link,
    useNavigate,
} from "react-router-dom";

import {
    FaShoppingCart,
    FaStar,
    FaHeart,
    FaArrowRight,
    FaBoxOpen,
    FaSpinner,
    FaSearch,
    FaCheckCircle,
    FaShieldAlt,
    FaHandHoldingHeart,
    FaTimes,
} from "react-icons/fa";

import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import api from "../../services/api";

import "./Shop.css";

const FALLBACK_PRODUCT_IMAGE =
    "https://images.unsplash.com/photo-1607453998774-d533f65dac99?auto=format&fit=crop&w=800&q=80";

const CATEGORY_VISUALS = [
    {
        keywords: ["sensory", "fidget", "calming"],
        image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=700&q=85",
        icon: "🧩",
    },
    {
        keywords: ["speech", "language", "communication"],
        image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=700&q=85",
        icon: "🗣️",
    },
    {
        keywords: ["motor", "physical", "movement", "occupational"],
        image: "https://images.unsplash.com/photo-1566004100631-35d015d6a491?auto=format&fit=crop&w=700&q=85",
        icon: "✋",
    },
    {
        keywords: ["learning", "education", "book", "academic"],
        image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=700&q=85",
        icon: "📚",
    },
    {
        keywords: ["toy", "play", "game"],
        image: "https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=700&q=85",
        icon: "🧸",
    },
    {
        keywords: ["art", "creative", "craft"],
        image: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=700&q=85",
        icon: "🎨",
    },
];

const DEFAULT_CATEGORY_VISUAL = {
    image:
        "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=700&q=85",
    icon: "🌱",
};

const Shop = () => {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [categoriesLoading, setCategoriesLoading] = useState(true);

    const [error, setError] = useState("");
    const [categoryError, setCategoryError] = useState("");

    const [selectedCategory, setSelectedCategory] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [wishlist, setWishlist] = useState([]);

    /*
    =====================================================
    LOGIN CHECK FOR BACKEND-CONNECTED ACTIONS

    Public browsing remains available.
    Protected actions redirect visitors to Login.
    Existing token keys are supported.
    =====================================================
    */

    const handleProtectedNavigation = (
        event,
        destination,
        extraState = {}
    ) => {
        if (event) {
            event.preventDefault();
        }

        const token =
            localStorage.getItem("ccb_token") ||
            localStorage.getItem("token");

        if (!token) {
            navigate("/login", {
                state: {
                    from: destination,
                    ...extraState,
                    message: "Please login to continue.",
                },
            });

            return;
        }

        navigate(destination, {
            state: extraState,
        });
    };

    /*
    =====================================================
    FETCH PUBLISHED PRODUCTS
    Existing backend endpoint is preserved.
    =====================================================
    */

    const fetchProducts = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/products/published");

            if (response.data?.success) {
                setProducts(response.data.products || []);
            } else {
                setProducts([]);
                setError(
                    response.data?.message ||
                        "Unable to load products. Please try again."
                );
            }
        } catch (err) {
            console.error("Failed to load shop products:", err);

            setError(
                err.response?.data?.message ||
                    "Unable to load products. Please check your connection and try again."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    /*
    =====================================================
    FETCH REAL CATEGORIES FROM MONGODB
    Existing GET /api/categories endpoint is preserved.
    =====================================================
    */

    const fetchCategories = useCallback(async () => {
        try {
            setCategoriesLoading(true);
            setCategoryError("");

            const response = await api.get("/categories");

            if (response.data?.success) {
                setCategories(
                    Array.isArray(response.data.data)
                        ? response.data.data
                        : []
                );
            } else {
                setCategories([]);
                setCategoryError(
                    response.data?.message ||
                        "Unable to load categories."
                );
            }
        } catch (err) {
            console.error("Failed to load shop categories:", err);

            setCategories([]);
            setCategoryError(
                err.response?.data?.message ||
                    "Categories could not be loaded. Please try again."
            );
        } finally {
            setCategoriesLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, [fetchProducts, fetchCategories]);

    /*
    =====================================================
    CATEGORY VISUALS
    Images and icons are presentation-only fallbacks.
    =====================================================
    */

    const getCategoryVisual = (category) => {
        const categoryName = (
            category?.name ||
            category?.slug ||
            ""
        ).toLowerCase();

        const match = CATEGORY_VISUALS.find((visual) =>
            visual.keywords.some((keyword) =>
                categoryName.includes(keyword)
            )
        );

        return {
            ...(match || DEFAULT_CATEGORY_VISUAL),
            icon:
                category?.icon ||
                match?.icon ||
                DEFAULT_CATEGORY_VISUAL.icon,
        };
    };

    const isImageUrl = (value) =>
        typeof value === "string" &&
        /^https?:\/\//i.test(value);

    /*
    =====================================================
    PRODUCT HELPERS
    =====================================================
    */

    const getProductImage = (product) => {
        const images = product?.images;

        if (Array.isArray(images)) {
            const image = images.find(
                (item) =>
                    typeof item === "string" && item.trim()
            );

            if (image) {
                return image;
            }
        }

        if (
            typeof images === "string" &&
            images.trim()
        ) {
            return images;
        }

        return FALLBACK_PRODUCT_IMAGE;
    };

    const getCategoryName = (product) => {
        if (
            product?.category &&
            typeof product.category === "object"
        ) {
            return product.category.name || "Therapy Products";
        }

        const categoryId = product?.category;

        if (categoryId) {
            const matchedCategory = categories.find(
                (category) =>
                    String(category._id) === String(categoryId)
            );

            return matchedCategory?.name || "Therapy Products";
        }

        return "Therapy Products";
    };

    const formatPrice = (price) =>
        Number(price || 0).toLocaleString("en-IN", {
            maximumFractionDigits: 2,
        });

    const getRating = (rating) => {
        const number = Number(rating);

        return Number.isFinite(number)
            ? Math.min(5, Math.max(0, number))
            : 0;
    };

    const renderStars = (rating) => {
        const currentRating = getRating(rating);

        return [1, 2, 3, 4, 5].map((star) => (
            <FaStar
                key={star}
                className={
                    star <= Math.round(currentRating)
                        ? "star-filled"
                        : "star-empty"
                }
            />
        ));
    };

    /*
    =====================================================
    TEMPORARY WISHLIST

    This is local page state, not a backend operation.
    =====================================================
    */

    const toggleWishlist = (productId) => {
        setWishlist((previous) =>
            previous.includes(productId)
                ? previous.filter((id) => id !== productId)
                : [...previous, productId]
        );
    };

    /*
    =====================================================
    FILTER PRODUCTS BY REAL CATEGORY
    Supports populated category objects and category IDs.
    =====================================================
    */

    const filteredProducts = useMemo(() => {
        const normalizedSearch = searchTerm.trim().toLowerCase();

        return products.filter((product) => {
            const categoryId =
                typeof product.category === "object"
                    ? product.category?._id
                    : product.category;

            const matchesCategory =
                selectedCategory === "all" ||
                String(categoryId || "") ===
                    String(selectedCategory);

            const searchableText = [
                product.name,
                product.description,
                getCategoryName(product),
                ...(Array.isArray(product.diseaseTags)
                    ? product.diseaseTags
                    : []),
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();

            const matchesSearch =
                !normalizedSearch ||
                searchableText.includes(normalizedSearch);

            return matchesCategory && matchesSearch;
        });
    }, [
        products,
        categories,
        selectedCategory,
        searchTerm,
    ]);

    const scrollToProducts = () => {
        document
            .getElementById("shop-products")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
    };

    /*
    =====================================================
    PAGE
    =====================================================
    */

    return (
        <>
            <Navbar />

            <main className="shop-page">
                {/* HERO */}
                <section className="shop-hero">
                    <div className="shop-hero-glow shop-hero-glow-one" />
                    <div className="shop-hero-glow shop-hero-glow-two" />

                    <div className="shop-hero-inner">
                        <div className="shop-hero-content">
                            <span className="shop-label">
                                <FaHandHoldingHeart />
                                CAREBRIDGE AI SHOP
                            </span>

                            <h1>
                                Little Steps.
                                <br />
                                <span>Big Possibilities.</span>
                            </h1>

                            <p>
                                Discover thoughtfully selected learning,
                                sensory and therapy products to support
                                your child's everyday development.
                            </p>

                            <div className="shop-hero-actions">
                                <button
                                    type="button"
                                    className="shop-primary-btn"
                                    onClick={scrollToProducts}
                                >
                                    Explore Products
                                    <FaArrowRight />
                                </button>

                                <span className="shop-hero-note">
                                    Made for little milestones
                                    <span>♥</span>
                                </span>
                            </div>

                            <div className="shop-hero-trust">
                                <span>
                                    <FaCheckCircle />
                                    Carefully selected products
                                </span>

                                <span>
                                    <FaShieldAlt />
                                    Parent-focused support
                                </span>
                            </div>
                        </div>

                        <div className="shop-hero-art">
                            <div className="shop-art-circle" />

                            <img
                                className="shop-hero-image"
                                src="https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1000&q=90"
                                alt="Child exploring and learning"
                                onError={(event) => {
                                    event.currentTarget.style.display =
                                        "none";
                                }}
                            />

                            <div className="shop-floating-card shop-floating-card-top">
                                <span>🧩</span>
                                <div>
                                    <strong>Learn through play</strong>
                                    <small>
                                        Every little step matters
                                    </small>
                                </div>
                            </div>

                            <div className="shop-floating-card shop-floating-card-bottom">
                                <span>🌱</span>
                                <div>
                                    <strong>Grow at their pace</strong>
                                    <small>
                                        Celebrate every milestone
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* CATEGORIES - PUBLIC */}
                <section
                    className="shop-categories"
                    id="shop-categories"
                >
                    <div className="shop-section-heading">
                        <span className="shop-eyebrow">
                            EXPLORE OUR COLLECTION
                        </span>

                        <h2>
                            Find their next <span>favourite.</span>
                        </h2>

                        <p>
                            Discover resources designed for different
                            interests, skills and learning journeys.
                        </p>
                    </div>

                    {categoriesLoading ? (
                        <div className="shop-inline-status">
                            <FaSpinner className="loading-spinner" />
                            <span>Loading categories...</span>
                        </div>
                    ) : categoryError ? (
                        <div className="shop-category-error">
                            <p>{categoryError}</p>

                            <button
                                type="button"
                                onClick={fetchCategories}
                                className="shop-text-button"
                            >
                                Try again <FaArrowRight />
                            </button>
                        </div>
                    ) : categories.length === 0 ? (
                        <div className="shop-empty-categories">
                            <span>🌱</span>
                            <h3>Our categories are growing</h3>
                            <p>
                                Active categories will appear here when
                                they are available in the shop.
                            </p>
                        </div>
                    ) : (
                        <div className="shop-category-grid">
                            {categories.map((category) => {
                                const visual =
                                    getCategoryVisual(category);

                                const isSelected =
                                    selectedCategory === category._id;

                                return (
                                    <button
                                        type="button"
                                        key={category._id}
                                        className={`shop-category-card ${
                                            isSelected
                                                ? "is-selected"
                                                : ""
                                        }`}
                                        onClick={() => {
                                            setSelectedCategory(
                                                isSelected
                                                    ? "all"
                                                    : category._id
                                            );

                                            scrollToProducts();
                                        }}
                                        aria-pressed={isSelected}
                                    >
                                        <div className="shop-category-image">
                                            <img
                                                src={visual.image}
                                                alt=""
                                                loading="lazy"
                                                onError={(event) => {
                                                    event.currentTarget.style.display =
                                                        "none";
                                                }}
                                            />

                                            <span className="shop-category-emoji">
                                                {isImageUrl(category.icon)
                                                    ? "🌱"
                                                    : visual.icon}
                                            </span>

                                            {isSelected && (
                                                <span className="shop-category-check">
                                                    <FaCheckCircle />
                                                </span>
                                            )}
                                        </div>

                                        <div className="shop-category-content">
                                            <h3>{category.name}</h3>

                                            <p>
                                                {category.description ||
                                                    "Explore products selected to support your child's learning journey."}
                                            </p>

                                            <span className="shop-category-link">
                                                Explore category
                                                <FaArrowRight />
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    )}

                    {!categoriesLoading &&
                        categories.length > 0 && (
                            <button
                                type="button"
                                className="shop-reset-category"
                                onClick={() => {
                                    setSelectedCategory("all");
                                    scrollToProducts();
                                }}
                            >
                                View all categories
                                <FaArrowRight />
                            </button>
                        )}
                </section>

                {/* PRODUCTS - PUBLIC BROWSING */}
                <section
                    className="shop-products-section"
                    id="shop-products"
                >
                    <div className="shop-products-heading">
                        <div className="shop-section-heading shop-heading-left">
                            <span className="shop-eyebrow">
                                THOUGHTFULLY CHOSEN
                            </span>

                            <h2>
                                Products for <span>little wins.</span>
                            </h2>

                            <p>
                                Practical resources for play, learning
                                and everyday development.
                            </p>
                        </div>

                        <div className="shop-search">
                            <FaSearch />

                            <input
                                type="search"
                                placeholder="Search products..."
                                aria-label="Search products"
                                value={searchTerm}
                                onChange={(event) =>
                                    setSearchTerm(event.target.value)
                                }
                            />

                            {searchTerm && (
                                <button
                                    type="button"
                                    aria-label="Clear search"
                                    onClick={() => setSearchTerm("")}
                                >
                                    <FaTimes />
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="shop-product-toolbar">
                        <div className="shop-filter-chips">
                            <button
                                type="button"
                                className={
                                    selectedCategory === "all"
                                        ? "shop-filter-chip active"
                                        : "shop-filter-chip"
                                }
                                onClick={() =>
                                    setSelectedCategory("all")
                                }
                            >
                                All Products
                            </button>

                            {categories.map((category) => (
                                <button
                                    type="button"
                                    key={category._id}
                                    className={
                                        selectedCategory ===
                                        category._id
                                            ? "shop-filter-chip active"
                                            : "shop-filter-chip"
                                    }
                                    onClick={() =>
                                        setSelectedCategory(
                                            category._id
                                        )
                                    }
                                >
                                    {category.name}
                                </button>
                            ))}
                        </div>

                        {!loading && !error && (
                            <span className="shop-result-count">
                                {filteredProducts.length}{" "}
                                {filteredProducts.length === 1
                                    ? "product"
                                    : "products"}
                            </span>
                        )}
                    </div>

                    {loading ? (
                        <div className="shop-status">
                            <FaSpinner className="loading-spinner" />
                            <h3>Finding the right products...</h3>
                            <p>
                                Please wait while we load the published
                                products from CareBridge.
                            </p>
                        </div>
                    ) : error ? (
                        <div className="shop-status shop-status-error">
                            <FaBoxOpen />
                            <h3>Unable to load products</h3>
                            <p>{error}</p>

                            <button
                                type="button"
                                className="shop-primary-btn"
                                onClick={fetchProducts}
                            >
                                Try again <FaArrowRight />
                            </button>
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="shop-status">
                            <div className="shop-empty-icon">
                                <FaBoxOpen />
                            </div>

                            <h3>
                                {products.length === 0
                                    ? "Our collection is growing"
                                    : "No matching products found"}
                            </h3>

                            <p>
                                {products.length === 0
                                    ? "Published products will appear here when available."
                                    : "Try another category or a different search term."}
                            </p>

                            {(selectedCategory !== "all" ||
                                searchTerm) && (
                                <button
                                    type="button"
                                    className="shop-primary-btn"
                                    onClick={() => {
                                        setSelectedCategory("all");
                                        setSearchTerm("");
                                    }}
                                >
                                    Clear filters <FaTimes />
                                </button>
                            )}
                        </div>
                    ) : (
                        <div className="shop-products-grid">
                            {filteredProducts.map((product) => {
                                const isOnSale =
                                    Number(
                                        product.originalPrice || 0
                                    ) >
                                    Number(product.price || 0);

                                const isWishlisted =
                                    wishlist.includes(product._id);

                                return (
                                    <article
                                        className="shop-product-card"
                                        key={product._id}
                                    >
                                        <div className="shop-product-image">
                                            <img
                                                src={getProductImage(product)}
                                                alt={
                                                    product.name ||
                                                    "Therapy product"
                                                }
                                                loading="lazy"
                                                onError={(event) => {
                                                    event.currentTarget.onerror =
                                                        null;

                                                    event.currentTarget.src =
                                                        FALLBACK_PRODUCT_IMAGE;
                                                }}
                                            />

                                            {isOnSale && (
                                                <span className="shop-sale-badge">
                                                    SPECIAL PRICE
                                                </span>
                                            )}

                                            <button
                                                type="button"
                                                className={`shop-wishlist-button ${
                                                    isWishlisted
                                                        ? "is-wishlisted"
                                                        : ""
                                                }`}
                                                aria-label={
                                                    isWishlisted
                                                        ? "Remove from temporary wishlist"
                                                        : "Add to temporary wishlist"
                                                }
                                                aria-pressed={isWishlisted}
                                                title="Wishlist for this session"
                                                onClick={() =>
                                                    toggleWishlist(
                                                        product._id
                                                    )
                                                }
                                            >
                                                <FaHeart />
                                            </button>
                                        </div>

                                        <div className="shop-product-info">
                                            <span className="shop-product-category">
                                                {getCategoryName(product)}
                                            </span>

                                            <h3>{product.name}</h3>

                                            <p className="shop-product-description">
                                                {product.description ||
                                                    "A thoughtfully selected resource for your child's learning and development."}
                                            </p>

                                            <div className="shop-product-rating">
                                                <div className="shop-stars">
                                                    {renderStars(
                                                        product.ratingAvg
                                                    )}
                                                </div>

                                                <span>
                                                    {getRating(
                                                        product.ratingAvg
                                                    ).toFixed(1)}
                                                    {" · "}
                                                    {Number(
                                                        product.reviewCount ||
                                                            0
                                                    )}{" "}
                                                    reviews
                                                </span>
                                            </div>

                                            {product.ageRecommendation && (
                                                <div className="shop-age-tag">
                                                    <span>Age guidance</span>
                                                    {product.ageRecommendation}
                                                </div>
                                            )}

                                            <div className="shop-product-footer">
                                                <div className="shop-product-price">
                                                    <strong>
                                                        ₹
                                                        {formatPrice(
                                                            product.price
                                                        )}
                                                    </strong>

                                                    {isOnSale && (
                                                        <del>
                                                            ₹
                                                            {formatPrice(
                                                                product.originalPrice
                                                            )}
                                                        </del>
                                                    )}
                                                </div>

                                                {/* LOGIN REQUIRED: ADD TO CART */}
                                                <Link
                                                    to="/parent-dashboard/cart"
                                                    className="shop-cart-button"
                                                    state={{ product }}
                                                    aria-label={`Add ${product.name} to cart`}
                                                    onClick={(event) =>
                                                        handleProtectedNavigation(
                                                            event,
                                                            "/parent-dashboard/cart",
                                                            { product }
                                                        )
                                                    }
                                                >
                                                    <FaShoppingCart />
                                                    <span>Add</span>
                                                </Link>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    )}

                    {!loading &&
                        !error &&
                        filteredProducts.length > 0 && (
                            <p className="shop-disclaimer">
                                Product suitability varies by child.
                                Consult a qualified professional when
                                selecting resources for specific needs.
                            </p>
                        )}
                </section>

                {/* WHY CAREBRIDGE */}
                <section className="shop-why-section">
                    <div className="shop-section-heading">
                        <span className="shop-eyebrow">
                            THE CAREBRIDGE DIFFERENCE
                        </span>

                        <h2>
                            More than products.{" "}
                            <span>More possibilities.</span>
                        </h2>

                        <p>
                            Helping parents explore useful resources
                            with confidence and care.
                        </p>
                    </div>

                    <div className="shop-benefits-grid">
                        <article className="shop-benefit-card">
                            <div className="shop-benefit-icon">🛡️</div>
                            <h3>Thoughtful choices</h3>
                            <p>
                                Explore resources selected with children's
                                comfort and learning in mind.
                            </p>
                        </article>

                        <article className="shop-benefit-card">
                            <div className="shop-benefit-icon">🌱</div>
                            <h3>Everyday learning</h3>
                            <p>
                                Find activities and tools to explore
                                new skills at your child's pace.
                            </p>
                        </article>

                        <article className="shop-benefit-card">
                            <div className="shop-benefit-icon">💚</div>
                            <h3>Parent-first support</h3>
                            <p>
                                Discover guidance and professional
                                support alongside your shopping journey.
                            </p>
                        </article>
                    </div>
                </section>

                {/* CTA */}
                <section className="shop-cta">
                    <div className="shop-cta-decoration">🌼</div>

                    <div className="shop-cta-content">
                        <span className="shop-eyebrow">
                            HERE FOR YOUR JOURNEY
                        </span>

                        <h2>
                            Not sure where to <span>begin?</span>
                        </h2>

                        <p>
                            Explore educational AI screening guidance
                            or connect with a therapist to discuss
                            your child's support needs.
                        </p>

                        <div className="shop-cta-buttons">
                            {/* LOGIN REQUIRED: AI SCREENING */}
                            <Link
                                to="/parent-dashboard/ai-screening"
                                className="shop-primary-btn"
                                onClick={(event) =>
                                    handleProtectedNavigation(
                                        event,
                                        "/parent-dashboard/ai-screening"
                                    )
                                }
                            >
                                Explore AI Screening <FaArrowRight />
                            </Link>

                            {/* LOGIN REQUIRED: FIND A THERAPIST */}
                            <Link
                                to="/therapists"
                                className="shop-secondary-btn"
                                onClick={(event) =>
                                    handleProtectedNavigation(
                                        event,
                                        "/therapists"
                                    )
                                }
                            >
                                Find a Therapist
                            </Link>
                        </div>

                        <small>
                            AI screening provides educational guidance,
                            not a medical diagnosis.
                        </small>
                    </div>
                </section>
            </main>

            <Footer />
        </>
    );
};

export default Shop;

