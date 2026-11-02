/**
 * Navigation Bar Component
 * Displays Rideline branding text logo and role-aware navigation links
 * using the olive, sage, and linen design system.
 */

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <nav className="navbar" style={styles.nav}>
      <div className="navbar-container" style={styles.container}>
        <Link to="/" className="navbar-logo-link" style={styles.logoLink}>
          <div style={styles.logoIcon}>RL</div>
          <span style={styles.logoText}>Rideline</span>
        </Link>

        <div className="navbar-links" style={styles.navLinks}>
          {/* Customer links */}
          {user && user.role === 'customer' && (
            <>
              <Link to="/customer" style={styles.link}>Dashboard</Link>
              <Link to="/bookings" style={styles.link}>My Bookings</Link>
            </>
          )}

          {/* Public / Discovery link */}
          <Link to="/" style={styles.link}>Browse Trips</Link>

          {/* Driver links */}
          {user && user.role === 'driver' && (
            <Link to="/driver" style={styles.link}>Driver Console</Link>
          )}

          {/* Admin links */}
          {user && user.role === 'admin' && (
            <>
              <Link to="/admin" style={styles.link}>Dashboard</Link>
              <Link to="/admin/journeys" style={styles.link}>Journeys</Link>
              <Link to="/admin/bookings" style={styles.link}>Bookings</Link>
              <Link to="/admin/fleet" style={styles.link}>Fleet</Link>
              <Link to="/admin/map" style={styles.link}>Live Fleet</Link>
            </>
          )}

          {/* Auth section */}
          {user ? (
            <div className="navbar-user-section" style={styles.userSection}>
              <span style={styles.userGreeting}>
                {user.name} <span className="badge badge-secondary" style={{ marginLeft: 6 }}>{user.role}</span>
              </span>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                Sign Out
              </button>
            </div>
          ) : (
            <div className="navbar-auth-buttons" style={styles.authButtons}>
              <Link to="/login" className="btn btn-secondary btn-sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    backgroundColor: 'var(--color-surface)',
    borderBottom: '1px solid var(--color-border-subtle)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    padding: '12px 0',
    backdropFilter: 'blur(10px)'
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '12px'
  },
  logoLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    textDecoration: 'none'
  },
  logoIcon: {
    width: '34px',
    height: '34px',
    borderRadius: '8px',
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-text-on-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '900',
    fontSize: '0.95rem',
    letterSpacing: '-0.5px'
  },
  logoText: {
    fontSize: '1.5rem',
    fontWeight: '800',
    color: 'var(--color-primary)',
    letterSpacing: '-0.5px'
  },
  navLinks: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap'
  },
  link: {
    color: 'var(--color-text)',
    fontSize: '0.925rem',
    fontWeight: '600',
    padding: '6px 12px',
    borderRadius: 'var(--radius-input)',
    transition: 'color 0.2s ease, background-color 0.2s ease'
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    borderLeft: '1px solid var(--color-border-subtle)',
    paddingLeft: '14px'
  },
  userGreeting: {
    fontSize: '0.9rem',
    color: 'var(--color-text)',
    fontWeight: '500'
  },
  authButtons: {
    display: 'flex',
    gap: '10px'
  }
};

export default Navbar;
