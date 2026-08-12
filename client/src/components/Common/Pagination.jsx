function Pagination({ page = 1, totalPages = 1 }) {
  return (
    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
      <button disabled={page <= 1}>Prev</button>
      <span>{page} / {totalPages}</span>
      <button disabled={page >= totalPages}>Next</button>
    </div>
  );
}

export default Pagination;
