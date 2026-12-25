import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="container" style={{ paddingBlock: '5.5rem' }}>
    <div className="state-panel">
      <span className="eyebrow">404</span>
      <h3>This page could not be found.</h3>
      <p>The address may have changed, or the object is no longer listed in the collection.</p>
      <Link to="/" className="btn btn-primary">
        Return Home
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
