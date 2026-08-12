import Card from '../../components/Common/Card';

const insightCards = [
  { title: 'Screening Summary', value: 'Low risk' },
  { title: 'Development Score', value: '82/100' },
  { title: 'Next Checkpoint', value: 'In 2 weeks' }
];

function AIPage() {
  return (
    <section className="page">
      <div className="container">
        <h1>AI Screening</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginTop: '1.5rem' }}>
          {insightCards.map((item) => (
            <Card key={item.title} style={{ padding: '1.5rem' }}>
              <h3>{item.title}</h3>
              <p style={{ fontSize: '1.4rem', fontWeight: 700 }}>{item.value}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export default AIPage;
