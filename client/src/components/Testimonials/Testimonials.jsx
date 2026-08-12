import React from "react";
import {
  FaStar,
  FaQuoteLeft,
} from "react-icons/fa";

import "./Testimonials.css";

const testimonials = [
  {
    name: "Priya Shah",
    role: "Parent",
    avatar: "👩",
    text:
      "CareBridge makes it much easier to understand what support my child may need. I especially love the learning resources.",
  },
  {
    name: "Rahul Patel",
    role: "Parent",
    avatar: "👨",
    text:
      "The combination of therapists, products and educational guidance in one platform is very helpful for our family.",
  },
  {
    name: "Meena Joshi",
    role: "Parent",
    avatar: "👩",
    text:
      "The child-friendly design makes the platform easy to use. The progress tracking is also very useful.",
  },
];

const Testimonials = () => {
  return (
    <section className="testimonials-section">

      <div className="testimonials-container">

        <div className="testimonials-heading">

          <span>PARENT STORIES</span>

          <h2>
            Loved by Caring Parents
          </h2>

          <p>
            Because every family's journey deserves support.
          </p>

        </div>

        <div className="testimonials-grid">

          {testimonials.map((item, index) => (

            <div
              className="testimonial-card"
              key={index}
            >

              <div className="quote-icon">
                <FaQuoteLeft />
              </div>

              <div className="testimonial-stars">

                <FaStar />
                <FaStar />
                <FaStar />
                <FaStar />
                <FaStar />

              </div>

              <p>
                "{item.text}"
              </p>

              <div className="parent-info">

                <div className="parent-avatar">
                  {item.avatar}
                </div>

                <div>
                  <strong>{item.name}</strong>
                  <span>{item.role}</span>
                </div>

              </div>

            </div>

          ))}

        </div>

      </div>

    </section>
  );
};

export default Testimonials;