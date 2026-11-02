/**
 * Navigation Bar Component
 * Displays Rideline branding text logo and role-aware navigation links
 * using the olive, sage, and linen design system.
 * Includes a hamburger menu placed directly beside Rideline with space.
 */

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar" style={styles.nav}>
      <div className="navbar-container" style={styles.container}>
        {/* Brand Group: Logo + Hamburger Menu beside it with space */}
        <div className="navbar-brand-group" style={styles.brandGroup}>
          <Link to="/" className="navbar-logo-link" style={styles.logoLink} onClick={closeMenu}>
            <div style={styles.logoIcon}>RL</div>
            <span style={styles.logoText}>Rideline</span>
          </Link>

          {/* Hamburger Button placed beside Rideline with space */}
          <button
            className="navbar-hamburger"
            style={styles.hamburgerBtn}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
          >
            <span style={styles.hamburgerBar(menuOpen, 0)}></span>
            <span style={styles.hamburgerBar(menuOpen, 1)}></span>
            <span style={styles.hamburgerBar(menuOpen, 2)}></span>
          </button>
        </div>

        {/* Desktop Nav Links (hidden on mobile) */}
        <div className="navbar-desktop-links" style={styles.desktopLinks}>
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
              <Link to="/login" className="btn btn-secondary btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Register</Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="navbar-mobile-drawer" style={styles.drawer}>
          {/* Public / Discovery */}
          <Link to="/" style={styles.drawerLink} onClick={closeMenu}>🗺️ Browse Trips</Link>

          {/* Customer links */}
          {user && user.role === 'customer' && (
            <>
              <Link to="/customer" style={styles.drawerLink} onClick={closeMenu}>📋 Dashboard</Link>
              <Link to="/bookings" style={styles.drawerLink} onClick={closeMenu}>🎟️ My Bookings</Link>
            </>
          )}

          {/* Driver links */}
          {user && user.role === 'driver' && (
            <Link to="/driver" style={styles.drawerLink} onClick={closeMenu}>🚌 Driver Console</Link>
          )}

          {/* Admin links */}
          {user && user.role === 'admin' && (
            <>
              <Link to="/admin" style={styles.drawerLink} onClick={closeMenu}>📊 Dashboard</Link>
              <Link to="/admin/journeys" style={styles.drawerLink} onClick={closeMenu}>🛣️ Journeys</Link>
              <Link to="/admin/bookings" style={styles.drawerLink} onClick={closeMenu}>📋 Bookings</Link>
              <Link to="/admin/fleet" style={styles.drawerLink} onClick={closeMenu}>🚗 Fleet</Link>
              <Link to="/admin/map" style={styles.drawerLink} onClick={closeMenu}>📍 Live Fleet</Link>
            </>
          )}

          {/* Divider */}
          <div style={styles.drawerDivider}></div>

          {/* Auth actions */}
          {user ? (
            <>
              <div style={styles.drawerUserGreeting}>
                Signed in as <strong>{user.name}</strong>
                <span className="badge badge-secondary" style={{ marginLeft: 8 }}>{user.role}</span>
              </div>
              <button onClick={handleLogout} className="btn btn-secondary" style={styles.drawerAuthBtn}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary" style={styles.drawerAuthBtn} onClick={closeMenu}>
                Sign Up — Free
              </Link>
              <Link to="/login" className="btn btn-secondary" style={styles.drawerAuthBtn} onClick={closeMenu}>
                Sign In
              </Link>
            </>
          )}
        </div>
      )}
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
    gap: '12px'
  },
  brandGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px' // Clean space between Rideline and Hamburger menu!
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
    borderRadius: '4px',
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
  desktopLinks: {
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
    borderRadius: '4px',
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
  },
  /* Hamburger button — positioned beside Rideline */
  hamburgerBtn: {
    display: 'none',  /* CSS media query enables on mobile */
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '5px',
    width: '42px',
    height: '42px',
    background: 'rgba(174, 183, 132, 0.1)',
    border: '1px solid var(--color-border-subtle)',
    borderRadius: '4px',
    cursor: 'pointer',
    padding: '8px'
  },
  hamburgerBar: (open, index) => ({
    display: 'block',
    width: '20px',
    height: '2px',
    backgroundColor: 'var(--color-primary)',
    borderRadius: '1px',
    transition: 'transform 0.25s ease, opacity 0.25s ease',
    transformOrigin: 'center',
    transform:
      open && index === 0 ? 'translateY(7px) rotate(45deg)' :
      open && index === 1 ? 'scaleX(0)' :
      open && index === 2 ? 'translateY(-7px) rotate(-45deg)' :
      'none',
    opacity: open && index === 1 ? 0 : 1
  }),
  /* Mobile drawer */
  drawer: {
    backgroundColor: 'var(--color-surface)',
    borderTop: '1px solid var(--color-border-subtle)',
    padding: '16px 20px 20px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  drawerLink: {
    color: 'var(--color-text)',
    fontSize: '1rem',
    fontWeight: '600',
    padding: '12px 14px',
    borderRadius: '4px',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    transition: 'background-color 0.18s ease'
  },
  drawerDivider: {
    height: '1px',
    backgroundColor: 'var(--color-border-subtle)',
    margin: '8px 0'
  },
  drawerUserGreeting: {
    fontSize: '0.9rem',
    color: 'var(--color-text-muted)',
    padding: '8px 14px',
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '4px'
  },
  drawerAuthBtn: {
    width: '100%',
    minHeight: '46px',
    justifyContent: 'center',
    textAlign: 'center',
    fontSize: '0.95rem',
    fontWeight: '700',
    borderRadius: '4px',
    marginTop: '4px'
  }
};

export default Navbar;
