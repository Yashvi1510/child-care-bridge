import React from "react";

import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";

import Hero from "../../components/Hero/Hero";
import Categories from "../../components/Categories/Categories";
import AISection from "../../components/AISection/AISection";
import FeaturedProducts from "../../components/FeaturedProducts/FeaturedProducts";
import Testimonials from "../../components/Testimonials/Testimonials";
import FAQ from "../../components/FAQ/FAQ";

import "./Home.css";

const Home = () => {
    return (
        <div className="ccb-home-page">
            <Navbar />

            <main className="ccb-home-main">
                {/* HERO */}
                <section className="ccb-home-section ccb-hero-section">
                    <Hero />
                </section>

                {/* CATEGORIES */}
                <section className="ccb-home-section ccb-categories-section">
                    <Categories />
                </section>

                {/* AI SECTION */}
                <section className="ccb-home-section ccb-ai-section">
                    <AISection />
                </section>

                {/* FEATURED PRODUCTS */}
                <section className="ccb-home-section ccb-products-section">
                    <FeaturedProducts />
                </section>

                {/* TESTIMONIALS */}
                <section className="ccb-home-section ccb-testimonials-section">
                    <Testimonials />
                </section>

                {/* FAQ */}
                <section className="ccb-home-section ccb-faq-section">
                    <FAQ />
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default Home;