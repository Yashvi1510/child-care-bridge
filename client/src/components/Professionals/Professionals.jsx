import {
  ArrowRight,
  Heart,
  Stethoscope,
  Users,
} from "lucide-react";

import "./Professionals.css";

function Professionals() {

  const professionals = [
    {
      icon: <Stethoscope size={28} />,
      title: "Doctors",
      text: "Connect with qualified child specialists and healthcare professionals.",
      button: "Find Doctors",
      link: "/doctors",
    },
    {
      icon: <Heart size={28} />,
      title: "Therapists",
      text: "Find therapists based on your child's needs, location and availability.",
      button: "Find Therapists",
      link: "/therapists",
    },
    {
      icon: <Users size={28} />,
      title: "Special Educators",
      text: "Discover educators who provide personalized learning support.",
      button: "Find Educators",
      link: "/learning",
    },
  ];

  return (
    <section className="section professionals-section" id="professionals">

      <div className="container">

        <div className="section-heading">

          <span className="section-label">
            Professional Support
          </span>

          <h2>
            Connect With the
            <span> Right Professionals</span>
          </h2>

          <p>
            Find professionals who can support your child's individual needs.
          </p>

        </div>

        <div className="professionals-grid">

          {professionals.map((professional, index) => (

            <div className="professional-card" key={index}>

              <div className="professional-icon">
                {professional.icon}
              </div>

              <h3>{professional.title}</h3>

              <p>{professional.text}</p>

              <a href={professional.link}>
                {professional.button}
                <ArrowRight size={17} />
              </a>

            </div>

          ))}

        </div>

      </div>

    </section>
  );
}

export default Professionals;