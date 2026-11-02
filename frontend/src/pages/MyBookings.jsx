/**
 * Customer My Bookings Page
 * Displays customer's reservations with reference codes (RL-XXXXXX),
 * status badges, cancellation options, and tracking shortcuts.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;

      const res = await api.get('/bookings/mine', { params });
      if (res.data?.success) {
        setBookings(res.data.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load your reservations.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const handleCancel = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    setCancellingId(bookingId);
    try {
      const res = await api.put(`/bookings/${bookingId}/cancel`);
      if (res.data?.success) {
        // Update local status
        setBookings((prev) =>
          prev.map((b) => (b._id === bookingId ? { ...b, status: 'cancelled' } : b))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setCancellingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <span className="badge badge-success">Confirmed</span>;
      case 'completed':
        return <span className="badge badge-success">Completed</span>;
      case 'requested':
        return <span className="badge badge-warning">Requested</span>;
      case 'cancelled':
        return <span className="badge badge-danger">Cancelled</span>;
      case 'no_show':
        return <span className="badge badge-danger">No Show</span>;
      default:
        return <span className="badge badge-secondary">{status}</span>;
    }
  };

  const getPaymentBadge = (status) => {
    return status === 'paid' ? (
      <span className="badge badge-success">Paid</span>
    ) : (
      <span className="badge badge-warning">Pending Payment</span>
    );
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1>My Bookings</h1>
          <p className="text-muted">Track your journeys and manage ticket reservations</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button onClick={fetchBookings} className="btn btn-secondary btn-sm">
            🔄 Refresh
          </button>
          <Link to="/" className="btn btn-primary btn-sm">
            Book New Trip
          </Link>
        </div>
      </div>

      {/* Customer Status Query Filters */}
      <div style={styles.filterBar}>
        {[
          { id: 'all', label: 'All Bookings' },
          { id: 'active', label: '🎟️ Active & Upcoming' },
          { id: 'completed', label: '🏁 Completed' },
          { id: 'cancelled', label: '✕ Cancelled' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setStatusFilter(tab.id)}
            className={`btn btn-sm ${statusFilter === tab.id ? 'btn-primary' : 'btn-secondary'}`}
            style={{
              borderRadius: '20px',
              padding: '6px 14px',
              fontSize: '0.82rem',
              whiteSpace: 'nowrap',
              fontWeight: statusFilter === tab.id ? '700' : '500'
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="spinner-container">
          <div className="spinner"></div>
          <p className="text-muted">Fetching your booking history...</p>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && bookings.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '50px 20px' }}>
          <h3>No bookings found</h3>
          <p className="text-muted" style={{ margin: '10px 0 20px 0' }}>
            You haven't reserved any transport journeys yet.
          </p>
          <Link to="/" className="btn btn-primary" style={{ display: 'inline-flex' }}>
            Browse Scheduled Trips
          </Link>
        </div>
      )}

      <div style={styles.grid}>
        {bookings.map((b) => {
          const journey = b.journey;
          const isTruck = journey?.vehicle?.type === 'truck';
          const departure = journey?.departureTime ? new Date(journey.departureTime) : null;
          const canTrack = b.status === 'confirmed' || b.status === 'completed';

          return (
            <div key={b._id} className="card" style={styles.card}>
              <div style={styles.cardHeader}>
                <div>
                  <div style={styles.refText}>
                    REF: <strong>{b.reference}</strong>
                  </div>
                  <h3 style={styles.routeTitle}>
                    {journey ? `${journey.origin} → ${journey.destination}` : 'Journey Details'}
                  </h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '6px' }}>
                  {getStatusBadge(b.status)}
                  {getPaymentBadge(b.paymentStatus)}
                </div>
              </div>

              <div style={styles.detailsGrid}>
                <div>
                  <span className={styles.label}>Departure</span>
                  <div style={styles.val}>
                    {departure
                      ? `${departure.toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric'
                        })} at ${departure.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                      : 'N/A'}
                  </div>
                </div>

                <div>
                  <span className={styles.label}>Booking Details</span>
                  <div style={styles.val}>
                    {isTruck ? (
                      <span>Freight Cargo: {b.cargoDescription || 'General'}</span>
                    ) : (
                      <span>{b.seats} {b.seats === 1 ? 'Seat' : 'Seats'}</span>
                    )}
                  </div>
                </div>

                <div>
                  <span className={styles.label}>Vehicle / Plate</span>
                  <div style={styles.val}>
                    {journey?.vehicle?.plateNumber || 'TBD'} ({journey?.vehicle?.type || 'Standard'})
                  </div>
                </div>

                <div>
                  <span className={styles.label}>Payment Method</span>
                  <div style={styles.val}>
                    {b.paymentMethod === 'pay_on_boarding' ? 'Pay on Boarding' : 'Cash at Counter'}
                  </div>
                </div>

                <div>
                  <span className={styles.label}>Fare (Cash on Boarding)</span>
                  <div style={{ ...styles.val, color: 'var(--color-primary)', fontWeight: 700 }}>
                    {b.totalPrice ? `₦${b.totalPrice.toLocaleString()}` : 'TBD'}
                  </div>
                </div>
              </div>

              <div style={styles.cardActions}>
                {canTrack && journey && (
                  <Link
                    to={`/track/${journey._id}`}
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                  >
                    📍 Live GPS Tracking
                  </Link>
                )}

                {b.status === 'requested' && (
                  <button
                    onClick={() => handleCancel(b._id)}
                    className="btn btn-secondary btn-sm"
                    disabled={cancellingId === b._id}
                  >
                    {cancellingId === b._id ? 'Cancelling...' : 'Cancel Reservation'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '30px 20px',
    width: '100%'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '12px'
  },
  filterBar: {
    display: 'flex',
    gap: '8px',
    overflowX: 'auto',
    WebkitOverflowScrolling: 'touch',
    paddingBottom: '4px',
    marginBottom: '24px'
  },
  grid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: '10px'
  },
  refText: {
    fontSize: '0.85rem',
    color: 'var(--color-primary)',
    letterSpacing: '1px'
  },
  routeTitle: {
    fontSize: '1.3rem',
    marginTop: '2px'
  },
  detailsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '14px',
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    padding: '14px',
    borderRadius: 'var(--radius-input)'
  },
  label: {
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  val: {
    fontSize: '0.95rem',
    fontWeight: '600',
    marginTop: '2px'
  },
  cardActions: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
    justifyContent: 'flex-end',
    borderTop: '1px solid rgba(148, 137, 121, 0.2)',
    paddingTop: '14px'
  }
};

export default MyBookings;
