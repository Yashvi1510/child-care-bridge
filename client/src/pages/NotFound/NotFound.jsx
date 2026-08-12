import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: "20px",
        background: "#f5faf8",
      }}
    >
      <h1
        style={{
          fontSize: "80px",
          margin: 0,
          color: "#269b7d",
        }}
      >
        404
      </h1>

      <h2
        style={{
          color: "#203d37",
          margin: "10px 0",
        }}
      >
        Page Not Found
      </h2>

      <p
        style={{
          color: "#718087",
          marginBottom: "25px",
        }}
      >
        Sorry, the page you are looking for does not exist.
      </p>

      <Link
        to="/"
        style={{
          textDecoration: "none",
          background: "#269b7d",
          color: "white",
          padding: "12px 22px",
          borderRadius: "8px",
          fontWeight: "600",
        }}
      >
        Back to Home
      </Link>
    </div>
  );
}

export default NotFound;