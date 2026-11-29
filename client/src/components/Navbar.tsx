import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useState } from 'react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  return (
    <header style={{ background: '#fff', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 100 }}>
      <div className="container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '60px' }}>
        <Link to="/" style={{ fontWeight: 700, fontSize: '1.3rem', color: 'var(--accent)', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          🏠 Nestora
        </Link>

        {/* Desktop nav */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }} className="desktop-nav">
          <NavLink to="/properties" style={({ isActive }) => ({ color: isActive ? 'var(--accent)' : 'var(--text)', textDecoration: 'none', fontWeight: 500 })}>
            Browse
          </NavLink>
          {user ? (
            <>
              <NavLink to="/dashboard" style={({ isActive }) => ({ color: isActive ? 'var(--accent)' : 'var(--text)', textDecoration: 'none', fontWeight: 500 })}>
                Dashboard
              </NavLink>
              <NavLink to="/properties/new" style={({ isActive }) => ({ color: isActive ? 'var(--accent)' : 'var(--text)', textDecoration: 'none', fontWeight: 500 })}>
                + List Property
              </NavLink>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Hi, {user.name.split(' ')[0]}</span>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <NavLink to="/login" style={({ isActive }) => ({ color: isActive ? 'var(--accent)' : 'var(--text)', textDecoration: 'none', fontWeight: 500 })}>
                Login
              </NavLink>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </>
          )}
        </nav>

        {/* Mobile hamburger */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{ display: 'none', background: 'none', border: 'none', fontSize: '1.4rem', color: 'var(--text)' }}
          className="hamburger"
          aria-label="Toggle menu"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{ background: '#fff', borderTop: '1px solid var(--border)', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }} className="mobile-menu">
          <Link to="/properties" onClick={() => setMenuOpen(false)} style={{ color: 'var(--text)', fontWeight: 500 }}>Browse Properties</Link>
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setMenuOpen(false)} style={{ color: 'var(--text)', fontWeight: 500 }}>Dashboard</Link>
              <Link to="/properties/new" onClick={() => setMenuOpen(false)} style={{ color: 'var(--text)', fontWeight: 500 }}>+ List Property</Link>
              <button className="btn btn-outline btn-sm" onClick={handleLogout} style={{ alignSelf: 'flex-start' }}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} style={{ color: 'var(--text)', fontWeight: 500 }}>Login</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>Register</Link>
            </>
          )}
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .hamburger { display: block !important; }
        }
      `}</style>
    </header>
  );
};

export default Navbar;
