function HealthcareDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="dashboard-page">

      <h1>
        Welcome, Dr. {user?.name}
      </h1>

      <p>
        Healthcare Professional Dashboard
      </p>

      <div className="dashboard-cards">

        <div className="dashboard-card">
          <h2>👶 Patients</h2>
          <p>
            Manage children and patient information.
          </p>
        </div>

        <div className="dashboard-card">
          <h2>📋 Assessments</h2>
          <p>
            Review developmental assessments.
          </p>
        </div>

        <div className="dashboard-card">
          <h2>📅 Appointments</h2>
          <p>
            Manage upcoming appointments.
          </p>
        </div>

      </div>

      <button
        onClick={() => {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          window.location.href = "/login";
        }}
      >
        Logout
      </button>

    </div>
  );
}

export default HealthcareDashboard;