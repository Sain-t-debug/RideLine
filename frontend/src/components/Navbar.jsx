/**
 * Navigation Bar Component
 * Displays Rideline branding and role-aware navigation links
 * using the olive, sage, and linen design system.
 * Features a mobile hamburger menu with backdrop blur, active state indicators,
 * escape-key closing, body scroll locking, and smooth transitions.
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate('/login');
  };

  const closeMenu = () => setMenuOpen(false);

  // Close menu on route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <nav className="navbar" style={styles.nav}>
        <div className="navbar-container" style={styles.container}>
          {/* Brand Group */}
          <div className="navbar-brand-group" style={styles.brandGroup}>
            <Link to="/" className="navbar-logo-link" style={styles.logoLink} onClick={closeMenu}>
              <div style={styles.logoIcon}>RL</div>
              <span style={styles.logoText}>Rideline</span>
            </Link>

            {/* Hamburger Button (shown on mobile queries) */}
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

          {/* Desktop Nav Links (hidden on mobile queries) */}
          <div className="navbar-desktop-links" style={styles.desktopLinks}>
            {/* Customer links */}
            {user && user.role === 'customer' && (
              <>
                <Link
                  to="/customer"
                  style={{
                    ...styles.link,
                    ...(isActive('/customer') ? styles.activeLink : {})
                  }}
                >
                  Dashboard
                </Link>
                <Link
                  to="/bookings"
                  style={{
                    ...styles.link,
                    ...(isActive('/bookings') ? styles.activeLink : {})
                  }}
                >
                  My Bookings
                </Link>
              </>
            )}

            {/* Public / Discovery link */}
            <Link
              to="/"
              style={{
                ...styles.link,
                ...(isActive('/') ? styles.activeLink : {})
              }}
            >
              Browse Trips
            </Link>

            {/* Driver links */}
            {user && user.role === 'driver' && (
              <Link
                to="/driver"
                style={{
                  ...styles.link,
                  ...(isActive('/driver') ? styles.activeLink : {})
                }}
              >
                Driver Console
              </Link>
            )}

            {/* Admin links */}
            {user && user.role === 'admin' && (
              <>
                <Link
                  to="/admin"
                  style={{
                    ...styles.link,
                    ...(isActive('/admin') && location.pathname === '/admin' ? styles.activeLink : {})
                  }}
                >
                  Dashboard
                </Link>
                <Link
                  to="/admin/journeys"
                  style={{
                    ...styles.link,
                    ...(isActive('/admin/journeys') ? styles.activeLink : {})
                  }}
                >
                  Journeys
                </Link>
                <Link
                  to="/admin/bookings"
                  style={{
                    ...styles.link,
                    ...(isActive('/admin/bookings') ? styles.activeLink : {})
                  }}
                >
                  Bookings
                </Link>
                <Link
                  to="/admin/fleet"
                  style={{
                    ...styles.link,
                    ...(isActive('/admin/fleet') ? styles.activeLink : {})
                  }}
                >
                  Fleet
                </Link>
                <Link
                  to="/admin/map"
                  style={{
                    ...styles.link,
                    ...(isActive('/admin/map') ? styles.activeLink : {})
                  }}
                >
                  Live Fleet
                </Link>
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
            <div style={styles.drawerHeader}>
              <span className="text-muted" style={{ fontSize: '0.8rem', fontWeight: '700', textTransform: 'uppercase' }}>
                Navigation
              </span>
              <button
                onClick={closeMenu}
                style={styles.drawerCloseBtn}
                aria-label="Close menu"
              >
                ✕
              </button>
            </div>

            {/* Public / Discovery */}
            <Link
              to="/"
              style={{
                ...styles.drawerLink,
                ...(isActive('/') ? styles.drawerActiveLink : {})
              }}
              onClick={closeMenu}
            >
              🗺️ Browse Trips
            </Link>

            {/* Customer links */}
            {user && user.role === 'customer' && (
              <>
                <Link
                  to="/customer"
                  style={{
                    ...styles.drawerLink,
                    ...(isActive('/customer') ? styles.drawerActiveLink : {})
                  }}
                  onClick={closeMenu}
                >
                  📋 Dashboard
                </Link>
                <Link
                  to="/bookings"
                  style={{
                    ...styles.drawerLink,
                    ...(isActive('/bookings') ? styles.drawerActiveLink : {})
                  }}
                  onClick={closeMenu}
                >
                  🎟️ My Bookings
                </Link>
              </>
            )}

            {/* Driver links */}
            {user && user.role === 'driver' && (
              <Link
                to="/driver"
                style={{
                  ...styles.drawerLink,
                  ...(isActive('/driver') ? styles.drawerActiveLink : {})
                }}
                onClick={closeMenu}
              >
                🚌 Driver Console
              </Link>
            )}

            {/* Admin links */}
            {user && user.role === 'admin' && (
              <>
                <Link
                  to="/admin"
                  style={{
                    ...styles.drawerLink,
                    ...(isActive('/admin') && location.pathname === '/admin' ? styles.drawerActiveLink : {})
                  }}
                  onClick={closeMenu}
                >
                  📊 Admin Dashboard
                </Link>
                <Link
                  to="/admin/journeys"
                  style={{
                    ...styles.drawerLink,
                    ...(isActive('/admin/journeys') ? styles.drawerActiveLink : {})
                  }}
                  onClick={closeMenu}
                >
                  🛣️ Journeys & Routes
                </Link>
                <Link
                  to="/admin/bookings"
                  style={{
                    ...styles.drawerLink,
                    ...(isActive('/admin/bookings') ? styles.drawerActiveLink : {})
                  }}
                  onClick={closeMenu}
                >
                  📋 Bookings & Fares
                </Link>
                <Link
                  to="/admin/fleet"
                  style={{
                    ...styles.drawerLink,
                    ...(isActive('/admin/fleet') ? styles.drawerActiveLink : {})
                  }}
                  onClick={closeMenu}
                >
                  🚗 Fleet & Drivers
                </Link>
                <Link
                  to="/admin/map"
                  style={{
                    ...styles.drawerLink,
                    ...(isActive('/admin/map') ? styles.drawerActiveLink : {})
                  }}
                  onClick={closeMenu}
                >
                  📍 Live Fleet Telemetry
                </Link>
              </>
            )}

            {/* Divider */}
            <div style={styles.drawerDivider}></div>

            {/* Auth actions */}
            {user ? (
              <div style={styles.drawerUserBox}>
                <div style={styles.drawerUserGreeting}>
                  <span>Signed in as <strong>{user.name}</strong></span>
                  <span className="badge badge-secondary">{user.role}</span>
                </div>
                <button onClick={handleLogout} className="btn btn-secondary" style={styles.drawerAuthBtn}>
                  Sign Out
                </button>
              </div>
            ) : (
              <div style={styles.drawerAuthGroup}>
                <Link to="/register" className="btn btn-primary" style={styles.drawerAuthBtn} onClick={closeMenu}>
                  Create Free Account
                </Link>
                <Link to="/login" className="btn btn-secondary" style={styles.drawerAuthBtn} onClick={closeMenu}>
                  Sign In
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Backdrop overlay for mobile drawer */}
      {menuOpen && (
        <div
          className="navbar-backdrop"
          style={styles.backdrop}
          onClick={closeMenu}
          aria-hidden="true"
        />
      )}
    </>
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
    gap: '12px',
    width: '100%'
  },
  brandGroup: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '16px'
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
    gap: '14px',
    flexWrap: 'wrap'
  },
  link: {
    color: 'var(--color-text)',
    fontSize: '0.925rem',
    fontWeight: '600',
    padding: '6px 12px',
    borderRadius: '4px',
    transition: 'color 0.2s ease, background-color 0.2s ease',
    textDecoration: 'none'
  },
  activeLink: {
    color: 'var(--color-primary)',
    backgroundColor: 'rgba(174, 183, 132, 0.15)'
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
  /* Hamburger button */
  hamburgerBtn: {
    display: 'none',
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
    padding: '8px',
    transition: 'background-color 0.2s ease'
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
    padding: '16px 20px 24px 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    maxHeight: 'calc(100vh - 65px)',
    overflowY: 'auto',
    position: 'absolute',
    top: '100%',
    left: 0,
    right: 0,
    zIndex: 1001,
    boxShadow: '0 12px 30px rgba(0, 0, 0, 0.45)',
    animation: 'drawerSlideDown 0.22s ease-out'
  },
  drawerHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '0 4px 8px 4px',
    borderBottom: '1px solid var(--color-border-subtle)',
    marginBottom: '4px'
  },
  drawerCloseBtn: {
    background: 'transparent',
    border: 'none',
    color: 'var(--color-text-muted)',
    fontSize: '1.2rem',
    cursor: 'pointer',
    padding: '4px 8px'
  },
  drawerLink: {
    color: 'var(--color-text)',
    fontSize: '0.98rem',
    fontWeight: '600',
    padding: '12px 14px',
    borderRadius: '6px',
    textDecoration: 'none',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    minHeight: '46px',
    transition: 'background-color 0.18s ease'
  },
  drawerActiveLink: {
    backgroundColor: 'rgba(174, 183, 132, 0.18)',
    color: 'var(--color-primary)',
    fontWeight: '700'
  },
  drawerDivider: {
    height: '1px',
    backgroundColor: 'var(--color-border-subtle)',
    margin: '10px 0'
  },
  drawerUserBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: '8px 4px'
  },
  drawerUserGreeting: {
    fontSize: '0.9rem',
    color: 'var(--color-text-muted)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '8px'
  },
  drawerAuthGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    paddingTop: '6px'
  },
  drawerAuthBtn: {
    width: '100%',
    minHeight: '46px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    fontSize: '0.95rem',
    fontWeight: '700',
    borderRadius: '6px'
  },
  backdrop: {
    position: 'fixed',
    top: '65px',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    backdropFilter: 'blur(3px)',
    zIndex: 999
  }
};

export default Navbar;
