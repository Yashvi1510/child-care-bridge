  
import React from "react";
import { Link } from "react-router-dom";

import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaYoutube,
  FaHeart,
} from "react-icons/fa";

import "./Footer.css";

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        {/* Brand Section */}
        <div className="footer-brand">
          <Link to="/" className="footer-logo">
            ❤️
            <span>
              CareBridge <small>AI</small>
            </span>
          </Link>

          <p>
            Every Child Deserves the Right Care,
            Every Parent Deserves the Right Guidance.
          </p>

          {/* Social Media Links */}
          <div className="social-icons">
            <a
              href="https://www.facebook.com/childcare.bridge"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit CareBridge AI on Facebook"
              title="Facebook"
            >
              <FaFacebookF />
            </a>

            <a
              href="https://www.instagram.com/child_care_bridge/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit CareBridge AI on Instagram"
              title="Instagram"
            >
              <FaInstagram />
            </a>

            <a
              href="https://www.linkedin.com/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit LinkedIn"
              title="LinkedIn"
            >
              <FaLinkedinIn />
            </a>

            <a
              href="https://www.youtube.com/@ChildCare-d6z"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit CareBridge AI on YouTube"
              title="YouTube"
            >
              <FaYoutube />
            </a>
          </div>
        </div>

        {/* Platform Links */}
        <div className="footer-column">
          <h3>Platform</h3>

          <Link to="/ai-screening">AI Support</Link>
          <Link to="/therapists">Therapists</Link>
          <Link to="/doctors">Doctors</Link>
          <Link to="/products">Therapy Products</Link>
          <Link to="/learning">Learning Center</Link>
        </div>

        {/* Parent Links */}
        <div className="footer-column">
          <h3>For Parents</h3>

          <Link to="/dashboard">Dashboard</Link>
          <Link to="/progress">Progress Tracking</Link>
          <Link to="/appointments">Appointments</Link>
          <Link to="/community">Community</Link>
          <Link to="/help">Help Center</Link>
        </div>

        {/* Company Links */}
        <div className="footer-column">
          <h3>Company</h3>

          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms</Link>
        </div>
      </div>

      {/* Footer Bottom */}
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} CareBridge AI. All rights reserved.
        </span>

        <span className="footer-made-with">
          Made with <FaHeart aria-label="love" /> for every child.
        </span>
      </div>
    </footer>
  );
};

export default Footer;
