import Card from '../../components/Common/Card';

const products = [
  { name: 'Sensory Play Kit', category: 'Learning', price: '$39.99' },
  { name: 'Comfort Blanket', category: 'Sleep', price: '$24.00' },
  { name: 'Speech Practice Set', category: 'Development', price: '$19.50' }
];

function ProductsPage() {
  return (
    <section className="page">
      <div className="container">
        <h1>Products</h1>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginTop: '1.5rem' }}>
          {products.map((product) => (
            <Card key={product.name} style={{ padding: '1.5rem' }}>
              <h3>{product.name}</h3>
              <p>{product.category}</p>
              <p><strong>{product.price}</strong></p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ProductsPage;
