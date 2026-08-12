function CaregiverDashboard() {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div className="dashboard-page">

      <h1>
        Welcome, {user?.name}
      </h1>

      <p>
        Caregiver Dashboard
      </p>

      <div className="dashboard-cards">

        <div className="dashboard-card">
          <h2>👶 Children</h2>
          <p>
            View and manage assigned children.
          </p>
        </div>

        <div className="dashboard-card">
          <h2>📊 Progress</h2>
          <p>
            Track child development progress.
          </p>
        </div>

        <div className="dashboard-card">
          <h2>📅 Schedule</h2>
          <p>
            Manage your care schedule.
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

export default CaregiverDashboard;