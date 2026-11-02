/**
 * Admin Layout Component
 * Provides a responsive sidebar layout for administrative management pages.
 */

import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const AdminLayout = () => {
  return (
    <div className="admin-container" style={styles.container}>
      <aside className="admin-sidebar" style={styles.sidebar}>
        <div style={styles.sidebarTitle}>Admin Console</div>
        <nav className="admin-nav-menu" style={styles.navMenu}>
          <NavLink
            to="/admin"
            end
            style={({ isActive }) => (isActive ? styles.activeLink : styles.navLink)}
          >
            📊 Dashboard
          </NavLink>
          <NavLink
            to="/admin/journeys"
            style={({ isActive }) => (isActive ? styles.activeLink : styles.navLink)}
          >
            🚌 Journeys & Routes
          </NavLink>
          <NavLink
            to="/admin/bookings"
            style={({ isActive }) => (isActive ? styles.activeLink : styles.navLink)}
          >
            📋 Bookings & Fares
          </NavLink>
          <NavLink
            to="/admin/fleet"
            style={({ isActive }) => (isActive ? styles.activeLink : styles.navLink)}
          >
            🚚 Vehicles & Drivers
          </NavLink>
          <NavLink
            to="/admin/map"
            style={({ isActive }) => (isActive ? styles.activeLink : styles.navLink)}
          >
            🗺️ Live Fleet Map
          </NavLink>
        </nav>
      </aside>

      <main className="admin-content" style={styles.content}>
        <Outlet />
      </main>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    minHeight: 'calc(100vh - 130px)',
    flexDirection: 'row',
    width: '100%'
  },
  sidebar: {
    width: '240px',
    backgroundColor: 'var(--color-surface)',
    borderRight: '1px solid rgba(148, 137, 121, 0.25)',
    padding: '24px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    flexShrink: 0
  },
  sidebarTitle: {
    fontSize: '0.85rem',
    fontWeight: '700',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    paddingLeft: '12px',
    marginBottom: '8px'
  },
  navMenu: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  navLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 14px',
    borderRadius: 'var(--radius-input)',
    color: 'var(--color-text)',
    fontSize: '0.95rem',
    fontWeight: '500',
    transition: 'background-color 0.2s ease, color 0.2s ease'
  },
  activeLink: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 14px',
    borderRadius: 'var(--radius-input)',
    backgroundColor: 'rgba(223, 208, 184, 0.15)',
    color: 'var(--color-primary)',
    fontWeight: '700',
    borderLeft: '3px solid var(--color-primary)'
  },
  content: {
    flex: 1,
    padding: '30px',
    overflowX: 'auto',
    backgroundColor: 'var(--color-bg)'
  }
};

export default AdminLayout;
