import React from "react";
import { Outlet } from "react-router-dom";

import Navbar from "../components/Navbar/Navbar";
import Footer from "../components/Footer/Footer";

import "./MainLayout.css";

const MainLayout = () => {
    return (
        <div className="main-layout">

            {/* Navbar on every page */}
            <Navbar />

            {/* Page content */}
            <main className="main-content">
                <Outlet />
            </main>

            {/* Footer on every page */}
            <Footer />

        </div>
    );
};

export default MainLayout;