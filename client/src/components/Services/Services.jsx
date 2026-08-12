import { Link } from "react-router-dom";
import "./Services.css";

function Services() {
  const services = [
    {
      icon: "+",
      className: "hospital-icon",
      title: "Find Hospitals",
      description:
        "Discover trusted hospitals and pediatric healthcare facilities near you.",
    },
    {
      icon: "♥",
      className: "care-icon",
      title: "Child Care",
      description:
        "Find caring and child-friendly healthcare services for your little ones.",
    },
    {
      icon: "✦",
      className: "doctor-icon",
      title: "Trusted Doctors",
      description:
        "Connect with healthcare professionals who understand children's needs.",
    },
  ];

  return (
    <section
      className="services-section"
      id="services"
    >

      <div className="section-heading">

        <p>WHAT WE OFFER</p>

        <h2>
          Everything Your Child Needs
        </h2>

        <span>
          Simple and trusted healthcare support
          for children and families.
        </span>

      </div>

      <div className="service-grid">

        {services.map((service, index) => (

          <div
            className="service-card"
            key={index}
          >

            <div
              className={`service-icon ${service.className}`}
            >
              {service.icon}
            </div>

            <h3>
              {service.title}
            </h3>

            <p>
              {service.description}
            </p>

            <Link to="/services">
              Learn More →
            </Link>

          </div>

        ))}

      </div>

    </section>
  );
}

export default Services;