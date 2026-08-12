import React, { useState } from "react";
import { FaPlus, FaMinus } from "react-icons/fa";

import "./FAQ.css";

const faqs = [
  {
    question: "Is the AI screening a medical diagnosis?",
    answer:
      "No. CareBridge AI provides educational screening and guidance only. It does not provide a medical diagnosis. Parents should consult a qualified healthcare professional for proper evaluation.",
  },
  {
    question: "How can I find a therapist near me?",
    answer:
      "You can use our therapist finder to search for verified professionals based on location, specialization, experience, language, consultation fee and availability.",
  },
  {
    question: "Can I buy therapy products through CareBridge?",
    answer:
      "Yes. CareBridge provides a marketplace for carefully selected therapy, sensory, learning and developmental products.",
  },
  {
    question: "Which languages will CareBridge support?",
    answer:
      "CareBridge is designed to support English, Hindi, Gujarati, Marathi, Tamil, Telugu, Bengali and Punjabi.",
  },
];

const FAQ = () => {

  const [activeIndex, setActiveIndex] = useState(null);

  const toggleFAQ = (index) => {

    setActiveIndex(
      activeIndex === index ? null : index
    );

  };

  return (
    <section className="faq-section">

      <div className="faq-container">

        <div className="faq-heading">

          <span>NEED HELP?</span>

          <h2>
            Frequently Asked Questions
          </h2>

          <p>
            Everything parents need to know about CareBridge AI.
          </p>

        </div>

        <div className="faq-list">

          {faqs.map((faq, index) => (

            <div
              className={`faq-item ${
                activeIndex === index ? "active" : ""
              }`}
              key={index}
            >

              <button
                className="faq-question"
                onClick={() => toggleFAQ(index)}
              >

                <span>
                  {faq.question}
                </span>

                {activeIndex === index ? (
                  <FaMinus />
                ) : (
                  <FaPlus />
                )}

              </button>

              {activeIndex === index && (

                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>

              )}

            </div>

          ))}

        </div>

      </div>

    </section>
  );
};

export default FAQ;