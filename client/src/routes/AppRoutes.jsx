import React from "react";
import { Routes, Route } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import About from "../pages/About/About";

// Import your other pages here
// import Home from "../pages/Home/Home";
// import Products from "../pages/Products/Products";
// import Therapists from "../pages/Therapists/Therapists";
// import Doctors from "../pages/Doctors/Doctors";
// import Learning from "../pages/Learning/Learning";
// import Community from "../pages/Community/Community";
// import Login from "../pages/Login/Login";
// import Register from "../pages/Register/Register";

const AppRoutes = () => {
    return (
        <Routes>

            {/* =========================================
                COMMON LAYOUT
                Navbar + Footer automatically included
            ========================================= */}

            <Route element={<MainLayout />}>

                {/* Home */}
                {/* <Route path="/" element={<Home />} /> */}

                {/* About */}
                <Route path="/about" element={<About />} />

                {/* Other pages */}
                {/* <Route path="/products" element={<Products />} /> */}
                {/* <Route path="/therapists" element={<Therapists />} /> */}
                {/* <Route path="/doctors" element={<Doctors />} /> */}
                {/* <Route path="/learning" element={<Learning />} /> */}
                {/* <Route path="/community" element={<Community />} /> */}
                {/* <Route path="/login" element={<Login />} /> */}
                {/* <Route path="/register" element={<Register />} /> */}

            </Route>

        </Routes>
    );
};

export default AppRoutes;