import { Link } from 'react-router-dom';

const Footer = () => (
  <footer style={{ background: 'var(--bg-light)', borderTop: '1px solid var(--border)', padding: '2rem 0', marginTop: '4rem' }}>
    <div className="container" style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <span style={{ fontWeight: 700, fontSize: '1.1rem', color: 'var(--accent)' }}>🏠 Nestora</span>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '0.3rem' }}>Find your perfect home in India.</p>
      </div>
      <nav style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
        <Link to="/properties" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Browse Properties</Link>
        <Link to="/register" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Register</Link>
        <Link to="/login" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Login</Link>
      </nav>
      <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>© {new Date().getFullYear()} Nestora. All rights reserved.</p>
    </div>
  </footer>
);

export default Footer;
