const LoadingGrid = ({ count = 8 }) => {
  const placeholders = Array.from({ length: count }, (_, idx) => idx);

  return (
    <div className="product-grid" aria-busy="true" aria-label="Loading products">
      {placeholders.map((key) => (
        <div key={key} className="product-card">
          <div className="skeleton-box" style={{ aspectRatio: '4 / 5' }} />
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            <div className="skeleton-box" style={{ height: '10px', width: '40%' }} />
            <div className="skeleton-box" style={{ height: '18px', width: '78%' }} />
          </div>
        </div>
      ))}
    </div>
  );
};

export default LoadingGrid;
