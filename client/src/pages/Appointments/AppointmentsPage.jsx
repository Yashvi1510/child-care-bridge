import Card from '../../components/Common/Card';

const appointments = [
  { title: 'Checkup Visit', date: '2026-08-22', doctor: 'Dr. Amina Patel' },
  { title: 'Therapy Session', date: '2026-08-25', doctor: 'Maya Chen' },
  { title: 'Follow-up Review', date: '2026-08-30', doctor: 'Dr. Leo Brooks' }
];

function AppointmentsPage() {
  return (
    <section className="page">
      <div className="container">
        <h1>Appointments</h1>
        <div style={{ display: 'grid', gap: '1rem', marginTop: '1.5rem' }}>
          {appointments.map((appointment) => (
            <Card key={appointment.title} style={{ padding: '1.5rem' }}>
              <h3>{appointment.title}</h3>
              <p>{appointment.date}</p>
              <p>{appointment.doctor}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AppointmentsPage;
