/**
 * Customer Welcome Dashboard Page
 * Dedicated landing screen for authenticated customers.
 * Displays personalized greeting, active journey telemetry shortcuts,
 * 1-click fast corridor dispatch, booking status summary, and cash-on-boarding pass.
 */

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [bookings, setBookings] = useState([]);
  const [journeys, setJourneys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCorridor, setSelectedCorridor] = useState('All');

  // SW Nigeria corridors
  const corridors = [
    { id: 'all', label: 'All Routes', origin: '', destination: '' },
    { id: 'lag-ibd', label: 'Lagos ⇄ Ibadan', origin: 'Lagos', destination: 'Ibadan' },
    { id: 'lag-abk', label: 'Lagos ⇄ Abeokuta', origin: 'Lagos', destination: 'Abeokuta' },
    { id: 'ibd-akr', label: 'Ibadan ⇄ Akure', origin: 'Ibadan', destination: 'Akure' },
    { id: 'ibd-osg', label: 'Ibadan ⇄ Osogbo', origin: 'Ibadan', destination: 'Osogbo' }
  ];

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [bookingsRes, journeysRes] = await Promise.all([
          api.get('/bookings/mine'),
          api.get('/journeys')
        ]);

        if (bookingsRes.data?.success) {
          setBookings(bookingsRes.data.data || []);
        }
        if (journeysRes.data?.success) {
          setJourneys(journeysRes.data.data || []);
        }
      } catch (err) {
        setError('Could not load dashboard information. Please verify your connection.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filter journeys by corridor
  const filteredJourneys = journeys.filter((j) => {
    if (selectedCorridor === 'All') return true;
    const corr = corridors.find((c) => c.label === selectedCorridor);
    if (!corr) return true;
    return (
      (j.origin === corr.origin && j.destination === corr.destination) ||
      (j.origin === corr.destination && j.destination === corr.origin)
    );
  });

  // Active or upcoming booking (confirmed or requested, newest first)
  const activeBookings = bookings.filter(
    (b) => b.status === 'confirmed' || b.status === 'requested'
  );
  const nextTrip = activeBookings.length > 0 ? activeBookings[0] : null;
  const completedCount = bookings.filter((b) => b.status === 'completed').length;

  return (
    <div className="customer-dashboard-container" style={styles.container}>
      {/* ================= WELCOME BANNER ================= */}
      <section className="customer-welcome-banner" style={styles.welcomeBanner}>
        <div style={styles.bannerContent}>
          <div style={styles.statusPill}>
            <span style={styles.pulseDot}></span>
            <span>CUSTOMER TRANSIT TERMINAL • SOUTH WEST CORRIDORS ACTIVE</span>
          </div>

          <h1 className="customer-welcome-title" style={styles.welcomeTitle}>
            Welcome back, {user?.name || 'Passenger'}! 👋
          </h1>
          <p className="customer-welcome-subtitle" style={styles.welcomeSubtitle}>
            Your verified Rideline passenger portal. Track active trips live every 5 seconds, reserve seats or cargo, and pay cash at the vehicle door upon boarding.
          </p>

          <div className="customer-meta-row" style={styles.metaRow}>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>Account Email</span>
              <strong style={styles.metaVal}>{user?.email}</strong>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>Verified Phone</span>
              <strong style={styles.metaVal}>{user?.phone || 'Not Provided'}</strong>
            </div>
            <div style={styles.metaItem}>
              <span style={styles.metaLabel}>Payment Guarantee</span>
              <strong style={{ ...styles.metaVal, color: 'var(--color-primary-light)' }}>
                Cash on Boarding (No Card Required)
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* ================= STAT METRIC CARDS ================= */}
      <section className="customer-stats-grid" style={styles.statsGrid}>
        <div className="card customer-stat-card" style={styles.statCard}>
          <div style={styles.statIcon}>🎫</div>
          <div>
            <div style={styles.statNumber}>{bookings.length}</div>
            <div style={styles.statLabel}>Total Reservations</div>
          </div>
        </div>

        <div className="card customer-stat-card" style={styles.statCard}>
          <div style={styles.statIcon}>🚀</div>
          <div>
            <div style={styles.statNumber}>{activeBookings.length}</div>
            <div style={styles.statLabel}>Active / Upcoming Trips</div>
          </div>
        </div>

        <div className="card customer-stat-card" style={styles.statCard}>
          <div style={styles.statIcon}>✅</div>
          <div>
            <div style={styles.statNumber}>{completedCount}</div>
            <div style={styles.statLabel}>Completed Journeys</div>
          </div>
        </div>

        <div className="card customer-stat-card" style={styles.statCard}>
          <div style={styles.statIcon}>📡</div>
          <div>
            <div style={styles.statNumber}>5s GPS</div>
            <div style={styles.statLabel}>Live Telemetry Radar</div>
          </div>
        </div>
      </section>

      {/* ================= NEXT UPCOMING TRIP SPOTLIGHT ================= */}
      {nextTrip && (
        <section className="customer-spotlight-section" style={styles.spotlightSection}>
          <div className="customer-spotlight-card" style={styles.spotlightCard}>
            <div style={styles.spotlightHeader}>
              <div style={styles.spotlightTag}>
                <span style={styles.radarDot}>●</span> NEXT SCHEDULED TRIP
              </div>
              <div style={styles.refBadge}>
                BOARDING CODE: <strong>{nextTrip.reference}</strong>
              </div>
            </div>

            <div style={styles.spotlightBody}>
              <div className="customer-spotlight-route" style={styles.spotlightRoute}>
                <div style={styles.cityBlock}>
                  <span style={styles.cityLabel}>Origin Departure</span>
                  <span style={styles.cityName}>{nextTrip.journey?.origin || 'Origin'}</span>
                </div>
                <div style={styles.routeDivider}>
                  <span style={styles.routeArrow}>➔</span>
                  <span style={styles.statusPillSmall}>{nextTrip.status.toUpperCase()}</span>
                </div>
                <div style={styles.cityBlock}>
                  <span style={styles.cityLabel}>Destination Terminal</span>
                  <span style={styles.cityName}>{nextTrip.journey?.destination || 'Destination'}</span>
                </div>
              </div>

              <div className="customer-spotlight-details" style={styles.spotlightDetails}>
                <div>
                  <span style={styles.detailLabel}>Departure Schedule</span>
                  <strong style={styles.detailValue}>
                    {nextTrip.journey?.departureTime
                      ? new Date(nextTrip.journey.departureTime).toLocaleString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : 'Scheduled Run'}
                  </strong>
                </div>

                <div>
                  <span style={styles.detailLabel}>Vehicle Fleet & Plate</span>
                  <strong style={styles.detailValue}>
                    {nextTrip.journey?.vehicle?.plateNumber || 'En Route'} (
                    {nextTrip.journey?.vehicle?.type === 'truck' ? 'Cargo Truck' : 'Passenger Bus'})
                  </strong>
                </div>

                <div>
                  <span style={styles.detailLabel}>Cash Fare Due</span>
                  <strong style={{ ...styles.detailValue, color: 'var(--color-primary-light)' }}>
                    {nextTrip.totalPrice ? `₦${nextTrip.totalPrice.toLocaleString()}` : 'Cash on Boarding'}
                  </strong>
                </div>
              </div>

              <div className="customer-spotlight-actions" style={styles.spotlightActions}>
                {nextTrip.journey?._id && (
                  <Link
                    to={`/track/${nextTrip.journey._id}`}
                    className="btn btn-primary"
                    style={{ flex: 1, textAlign: 'center', fontWeight: 600 }}
                  >
                    📡 Open Live GPS Radar Tracking (5s Telemetry)
                  </Link>
                )}
                <Link to="/bookings" className="btn btn-secondary">
                  View Full Booking Details
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ================= 1-CLICK FAST DISPATCH CORRIDORS ================= */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>⚡ 1-Click Fast Corridors</h2>
            <p className="text-muted" style={styles.sectionSub}>
              Select a South West transit route to instantly view scheduled departures
            </p>
          </div>
          <Link to="/" className="btn btn-secondary btn-sm">
            Open Full Search & Interactive Matrix
          </Link>
        </div>

        <div className="customer-corridor-pills" style={styles.corridorPills}>
          {corridors.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedCorridor(c.label)}
              style={{
                ...styles.corridorButton,
                ...(selectedCorridor === c.label ? styles.corridorButtonActive : {})
              }}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Departures Grid */}
        <div className="customer-departures-grid" style={styles.departuresGrid}>
          {loading && (
            <div className="spinner-container" style={{ gridColumn: '1 / -1', padding: '40px 0' }}>
              <div className="spinner"></div>
              <p className="text-muted">Loading available departures...</p>
            </div>
          )}

          {!loading && filteredJourneys.length === 0 && (
            <div className="card" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 20px' }}>
              <h3>No scheduled runs currently for this corridor</h3>
              <p className="text-muted" style={{ margin: '8px 0 20px 0' }}>
                Try selecting "All Routes" or browse the general landing page for upcoming schedules.
              </p>
              <button onClick={() => setSelectedCorridor('All')} className="btn btn-secondary btn-sm">
                View All Routes
              </button>
            </div>
          )}

          {!loading &&
            filteredJourneys.slice(0, 6).map((j) => {
              const isTruck = j.vehicle?.type === 'truck';
              const departureDate = new Date(j.departureTime);
              return (
                <div key={j._id} className="card" style={styles.journeyCard}>
                  <div style={styles.journeyCardHeader}>
                    <span className="badge badge-secondary">
                      {isTruck ? '🚚 Freight Truck' : '🚌 Intercity Bus'}
                    </span>
                    <span style={styles.fareTag}>₦{j.price?.toLocaleString()}</span>
                  </div>

                  <div style={styles.journeyRouteRow}>
                    <strong>{j.origin}</strong>
                    <span style={styles.routeArrowSmall}>➔</span>
                    <strong>{j.destination}</strong>
                  </div>

                  <div style={styles.journeyMeta}>
                    <span className="text-muted">
                      🕒 {departureDate.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}{' '}
                      at {departureDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-muted">
                      {isTruck
                        ? `📦 ${j.availableCargoSpace ?? 0} kg cargo remaining`
                        : `💺 ${j.availableSeats ?? 0} seats remaining`}
                    </span>
                    <span className="text-muted">
                      🚘 Plate: <code>{j.vehicle?.plateNumber || 'Assigned'}</code>
                    </span>
                  </div>

                  <Link
                    to={`/journeys/${j._id}`}
                    className={`btn ${
                      j.status === 'in_transit' ||
                      j.status === 'completed' ||
                      j.status === 'cancelled'
                        ? 'btn-secondary'
                        : 'btn-primary'
                    } btn-sm`}
                    style={{ width: '100%', marginTop: '12px', textAlign: 'center' }}
                  >
                    {j.status === 'in_transit'
                      ? 'In Transit • View Details'
                      : j.status === 'completed'
                      ? 'Trip Completed'
                      : j.status === 'cancelled'
                      ? 'Trip Cancelled'
                      : 'Reserve Now (Pay on Boarding)'}
                  </Link>
                </div>
              );
            })}
        </div>
      </section>

      {/* ================= RECENT BOOKING HISTORY PREVIEW ================= */}
      <section style={styles.section}>
        <div style={styles.sectionHeader}>
          <div>
            <h2 style={styles.sectionTitle}>📋 Recent Reservations</h2>
            <p className="text-muted" style={styles.sectionSub}>
              Your recently reserved tickets and cargo manifests
            </p>
          </div>
          <Link to="/bookings" className="btn btn-secondary btn-sm">
            View All ({bookings.length})
          </Link>
        </div>

        {bookings.length === 0 && !loading && (
          <div className="card" style={{ textAlign: 'center', padding: '36px 20px' }}>
            <h4>No bookings on your profile yet</h4>
            <p className="text-muted" style={{ margin: '8px 0 16px 0' }}>
              Book your first seat or freight shipment across Lagos, Ibadan, Abeokuta, or Akure.
            </p>
            <Link to="/" className="btn btn-primary btn-sm">
              Explore Available Trips
            </Link>
          </div>
        )}

        {bookings.length > 0 && (
          <div style={styles.recentList}>
            {bookings.slice(0, 3).map((b) => (
              <div key={b._id} className="card" style={styles.recentItem}>
                <div style={styles.recentItemLeft}>
                  <div style={styles.recentRef}>REF: {b.reference}</div>
                  <strong style={styles.recentRoute}>
                    {b.journey ? `${b.journey.origin} → ${b.journey.destination}` : 'Trip'}
                  </strong>
                  <div className="text-muted" style={{ fontSize: '0.85rem', marginTop: '4px' }}>
                    {b.journey?.departureTime
                      ? new Date(b.journey.departureTime).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })
                      : 'Scheduled'}
                  </div>
                </div>

                <div style={styles.recentItemRight}>
                  <span className={`badge badge-${b.status === 'confirmed' ? 'success' : b.status === 'requested' ? 'warning' : 'secondary'}`}>
                    {b.status}
                  </span>
                  <div style={styles.recentPrice}>
                    {b.totalPrice ? `₦${b.totalPrice.toLocaleString()}` : 'Cash on Boarding'}
                  </div>
                  {b.journey?._id && (b.status === 'confirmed' || b.status === 'completed') && (
                    <Link
                      to={`/track/${b.journey._id}`}
                      className="btn btn-secondary btn-sm"
                      style={{ fontSize: '0.8rem', padding: '4px 10px' }}
                    >
                      📍 Track
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* ================= HOW BOARDING WORKS REMINDER ================= */}
      <section style={styles.guidelinesCard}>
        <h3 style={styles.guidelinesTitle}>💡 How Boarding Works with Rideline</h3>
        <div style={styles.guidelinesGrid}>
          <div style={styles.guidelineCol}>
            <div style={styles.guidelineNumber}>1</div>
            <strong style={styles.guidelineHead}>Keep Your Booking Code</strong>
            <p className="text-muted" style={styles.guidelineText}>
              Keep your <code>RL-XXXXXX</code> reservation code handy on your phone when arriving at the transit terminal or pickup hub.
            </p>
          </div>

          <div style={styles.guidelineCol}>
            <div style={styles.guidelineNumber}>2</div>
            <strong style={styles.guidelineHead}>Pay Cash on Boarding</strong>
            <p className="text-muted" style={styles.guidelineText}>
              No online debit or credit card required. Hand your exact cash fare in Naira directly to the verified driver before vehicle departure.
            </p>
          </div>

          <div style={styles.guidelineCol}>
            <div style={styles.guidelineNumber}>3</div>
            <strong style={styles.guidelineHead}>Share Live GPS Tracking</strong>
            <p className="text-muted" style={styles.guidelineText}>
              Every vehicle streams its GPS coordinates every 5 seconds. Send your tracking link to loved ones or business partners to follow along in real time.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '30px 20px 60px 20px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    gap: '32px'
  },
  welcomeBanner: {
    background: 'linear-gradient(135deg, rgba(65, 67, 27, 0.95) 0%, rgba(35, 37, 15, 0.98) 100%)',
    borderRadius: '6px',
    padding: '36px 32px',
    color: 'var(--color-surface-soft)',
    border: '1px solid var(--color-primary-light)',
    boxShadow: '0 12px 36px rgba(0, 0, 0, 0.35)',
    position: 'relative',
    overflow: 'hidden'
  },
  bannerContent: {
    position: 'relative',
    zIndex: 2,
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  statusPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(174, 183, 132, 0.15)',
    border: '1px solid rgba(174, 183, 132, 0.4)',
    color: 'var(--color-primary-light)',
    padding: '6px 14px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: 700,
    letterSpacing: '0.06em',
    width: 'fit-content'
  },
  pulseDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#4ade80',
    display: 'inline-block',
    boxShadow: '0 0 10px #4ade80'
  },
  welcomeTitle: {
    fontSize: '2.1rem',
    fontWeight: 800,
    color: '#FFFFFF',
    margin: '4px 0 0 0',
    letterSpacing: '-0.02em'
  },
  welcomeSubtitle: {
    fontSize: '1.05rem',
    color: 'var(--color-surface-soft)',
    maxWidth: '800px',
    lineHeight: 1.6,
    margin: 0
  },
  metaRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '24px',
    marginTop: '16px',
    paddingTop: '20px',
    borderTop: '1px solid rgba(255, 255, 255, 0.1)'
  },
  metaItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  metaLabel: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    color: 'var(--color-primary-light)'
  },
  metaVal: {
    fontSize: '0.95rem',
    color: '#FFFFFF'
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '16px'
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    padding: '20px'
  },
  statIcon: {
    fontSize: '2rem',
    backgroundColor: 'rgba(65, 67, 27, 0.08)',
    width: '52px',
    height: '52px',
    borderRadius: '4px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  statNumber: {
    fontSize: '1.6rem',
    fontWeight: 800,
    color: 'var(--color-primary)'
  },
  statLabel: {
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)'
  },
  spotlightSection: {
    display: 'flex',
    flexDirection: 'column'
  },
  spotlightCard: {
    backgroundColor: 'var(--color-surface)',
    border: '2px solid var(--color-primary)',
    borderRadius: '6px',
    padding: '28px',
    boxShadow: '0 8px 24px rgba(65, 67, 27, 0.12)'
  },
  spotlightHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '20px',
    paddingBottom: '16px',
    borderBottom: '1px solid var(--color-border-subtle)'
  },
  spotlightTag: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.8rem',
    fontWeight: 800,
    letterSpacing: '0.05em',
    color: 'var(--color-primary)'
  },
  radarDot: {
    color: '#16a34a',
    fontSize: '1.2rem',
    animation: 'pulse 1.5s infinite'
  },
  refBadge: {
    backgroundColor: 'rgba(65, 67, 27, 0.08)',
    padding: '6px 14px',
    borderRadius: '4px',
    fontSize: '0.85rem',
    color: 'var(--color-primary)'
  },
  spotlightBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  spotlightRoute: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '16px',
    backgroundColor: 'rgba(174, 183, 132, 0.12)',
    padding: '20px 24px',
    borderRadius: '4px'
  },
  cityBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  cityLabel: {
    fontSize: '0.75rem',
    textTransform: 'uppercase',
    color: 'var(--color-text-muted)'
  },
  cityName: {
    fontSize: '1.5rem',
    fontWeight: 800,
    color: 'var(--color-primary)'
  },
  routeDivider: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '6px'
  },
  routeArrow: {
    fontSize: '1.8rem',
    color: 'var(--color-primary-light)'
  },
  statusPillSmall: {
    fontSize: '0.7rem',
    fontWeight: 700,
    padding: '2px 8px',
    backgroundColor: 'var(--color-primary)',
    color: '#FFFFFF',
    borderRadius: '4px'
  },
  spotlightDetails: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    padding: '16px 0',
    borderBottom: '1px solid var(--color-border-subtle)'
  },
  detailLabel: {
    display: 'block',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    marginBottom: '4px'
  },
  detailValue: {
    fontSize: '1rem',
    color: 'var(--color-text)'
  },
  spotlightActions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px'
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '12px'
  },
  sectionTitle: {
    fontSize: '1.4rem',
    fontWeight: 700,
    margin: 0,
    color: 'var(--color-primary)'
  },
  sectionSub: {
    margin: '4px 0 0 0',
    fontSize: '0.9rem'
  },
  corridorPills: {
    display: 'flex',
    gap: '8px',
    overflowX: 'auto',
    paddingBottom: '6px'
  },
  corridorButton: {
    padding: '8px 16px',
    borderRadius: '4px',
    border: '1px solid var(--color-border-subtle)',
    backgroundColor: 'var(--color-surface)',
    color: 'var(--color-text)',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    transition: 'all 0.2s ease'
  },
  corridorButtonActive: {
    backgroundColor: 'var(--color-primary)',
    color: '#FFFFFF',
    borderColor: 'var(--color-primary)'
  },
  departuresGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '16px'
  },
  journeyCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    padding: '18px'
  },
  journeyCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  fareTag: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: 'var(--color-primary)'
  },
  journeyRouteRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '1.1rem',
    color: 'var(--color-primary)'
  },
  routeArrowSmall: {
    color: 'var(--color-primary-light)'
  },
  journeyMeta: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    fontSize: '0.85rem',
    marginTop: '4px'
  },
  recentList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  recentItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
    padding: '16px 20px'
  },
  recentItemLeft: {
    display: 'flex',
    flexDirection: 'column'
  },
  recentRef: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--color-text-muted)',
    letterSpacing: '0.05em'
  },
  recentRoute: {
    fontSize: '1.1rem',
    color: 'var(--color-primary)',
    marginTop: '2px'
  },
  recentItemRight: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    flexWrap: 'wrap'
  },
  recentPrice: {
    fontWeight: 700,
    color: 'var(--color-primary)',
    fontSize: '1rem'
  },
  guidelinesCard: {
    backgroundColor: 'var(--color-surface)',
    border: '1px solid var(--color-border-subtle)',
    borderRadius: '6px',
    padding: '28px',
    marginTop: '10px'
  },
  guidelinesTitle: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: 'var(--color-primary)',
    margin: '0 0 20px 0'
  },
  guidelinesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: '24px'
  },
  guidelineCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  guidelineNumber: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-primary)',
    color: '#FFFFFF',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: '0.9rem'
  },
  guidelineHead: {
    fontSize: '1rem',
    color: 'var(--color-primary)'
  },
  guidelineText: {
    fontSize: '0.85rem',
    lineHeight: 1.5,
    margin: 0
  }
};

export default CustomerDashboard;
