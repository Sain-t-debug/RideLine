/**
 * Footer Component
 * Rideline application footer with branding, tagline, and navigation links.
 */

import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <div className="footer-top-section" style={styles.topSection}>
          <div style={styles.brandCol}>
            <div style={styles.logoRow}>
              <div style={styles.logoBadge}>RL</div>
              <span style={styles.logo}>Rideline</span>
            </div>
            <p style={styles.tagline}>Book it. Track it. Ride it.</p>
            <p style={styles.desc}>
              Next-generation intercity transport & cargo logistics network powered by live GPS telemetry.
            </p>
          </div>

          <div style={styles.linksCol}>
            <div style={styles.linkHeading}>Quick Links</div>
            <Link to="/" style={styles.footerLink}>Browse Journeys</Link>
            <Link to="/bookings" style={styles.footerLink}>My Bookings</Link>
            <Link to="/login" style={styles.footerLink}>Staff Portal</Link>
          </div>

          <div style={styles.linksCol}>
            <div style={styles.linkHeading}>Fleet & Services</div>
            <span style={styles.footerStatic}>Intercity Passenger Buses</span>
            <span style={styles.footerStatic}>Commercial Freight Trucks</span>
            <span style={styles.footerStatic}>Live OpenStreetMap Telemetry</span>
          </div>
        </div>

        <div className="footer-bottom-bar" style={styles.bottomBar}>
          <p style={styles.copy}>
            &copy; {new Date().getFullYear()} Rideline Transport Systems. All rights reserved.
          </p>
          <div style={styles.securityBadge}>
            <span>🔒</span> Offline Boarding Payments • Zero Online Banking Fees
          </div>
        </div>
      </div>
    </footer>
  );
};

const styles = {
  footer: {
    backgroundColor: 'var(--color-surface)',
    borderTop: '1px solid var(--color-border-subtle)',
    marginTop: 'auto',
    padding: '48px 0 28px 0',
    color: 'var(--color-text-muted)'
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
    display: 'flex',
    flexDirection: 'column',
    gap: '36px'
  },
  topSection: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '32px'
  },
  brandCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  logoBadge: {
    width: '28px',
    height: '28px',
    borderRadius: '6px',
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-text-on-primary)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '900',
    fontSize: '0.8rem'
  },
  logo: {
    fontSize: '1.4rem',
    fontWeight: '800',
    color: 'var(--color-primary)',
    letterSpacing: '-0.5px'
  },
  tagline: {
    fontSize: '0.95rem',
    color: 'var(--color-accent)',
    fontWeight: '600'
  },
  desc: {
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)',
    lineHeight: 1.6,
    maxWidth: '340px'
  },
  linksCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  linkHeading: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: 'var(--color-primary)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    marginBottom: '4px'
  },
  footerLink: {
    fontSize: '0.875rem',
    color: 'var(--color-text)',
    transition: 'color 0.2s ease'
  },
  footerStatic: {
    fontSize: '0.875rem',
    color: 'var(--color-text-muted)'
  },
  bottomBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTop: '1px solid var(--color-border-subtle)',
    paddingTop: '20px',
    flexWrap: 'wrap',
    gap: '12px'
  },
  copy: {
    fontSize: '0.825rem',
    color: 'var(--color-text-muted)'
  },
  securityBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.8rem',
    color: 'var(--color-accent)'
  }
};

export default Footer;
