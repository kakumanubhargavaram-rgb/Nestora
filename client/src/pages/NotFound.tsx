import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="container page" style={{ textAlign: 'center', padding: '5rem 1rem' }}>
    <p style={{ fontSize: '5rem' }}>🏚️</p>
    <h1 style={{ fontSize: '2rem', fontWeight: 700, margin: '1rem 0 0.5rem' }}>404 – Page Not Found</h1>
    <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>The page you're looking for doesn't exist.</p>
    <Link to="/" className="btn btn-primary">Go to Home</Link>
  </div>
);

export default NotFound;
