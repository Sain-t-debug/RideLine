/**
 * Admin Bookings Management Page
 * Review requested reservations, confirm bookings, mark offline payments as paid,
 * and cancel reservations.
 */

import React, { useState, useEffect } from 'react';
import api from '../../api/client';

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionId, setActionId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (searchQuery.trim()) params.search = searchQuery.trim();

      const res = await api.get('/bookings', { params });
      if (res.data?.success) {
        setBookings(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch bookings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchBookings();
    }, 250);
    return () => clearTimeout(timer);
  }, [statusFilter, searchQuery]);

  const handleConfirm = async (id) => {
    setActionId(id);
    try {
      const res = await api.put(`/bookings/${id}/confirm`);
      if (res.data?.success) {
        setBookings((prev) =>
          prev.map((b) => (b._id === id ? { ...b, status: 'confirmed' } : b))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to confirm booking.');
    } finally {
      setActionId(null);
    }
  };

  const handleMarkPaid = async (id) => {
    setActionId(id);
    try {
      const res = await api.put(`/bookings/${id}/paid`);
      if (res.data?.success) {
        setBookings((prev) =>
          prev.map((b) => (b._id === id ? { ...b, paymentStatus: 'paid' } : b))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update payment status.');
    } finally {
      setActionId(null);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    setActionId(id);
    try {
      const res = await api.put(`/bookings/${id}/cancel`);
      if (res.data?.success) {
        setBookings((prev) =>
          prev.map((b) => (b._id === id ? { ...b, status: 'cancelled' } : b))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setActionId(null);
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1>Bookings & Fares</h1>
          <p className="text-muted">Manage passenger seats, cargo bookings, and offline cash collections</p>
        </div>
        <button onClick={fetchBookings} className="btn btn-secondary btn-sm">
          🔄 Refresh
        </button>
      </div>

      {/* Query Filters: Status & Search */}
      <div style={styles.filterRow}>
        <div style={styles.searchBox}>
          <input
            type="text"
            placeholder="🔍 Search reference, customer name, email, or phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={styles.searchInput}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              style={styles.clearSearchBtn}
              aria-label="Clear search"
            >
              ✕
            </button>
          )}
        </div>

        <div style={styles.filterChips}>
          {[
            { id: 'all', label: 'All Bookings' },
            { id: 'requested', label: '⏳ Pending' },
            { id: 'confirmed', label: '✓ Confirmed' },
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
      </div>

      {loading && (
        <div className="spinner-container">
          <div className="spinner"></div>
          <p className="text-muted">Loading reservations...</p>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && bookings.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p>No customer bookings submitted yet.</p>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Customer</th>
                  <th>Journey Route</th>
                  <th>Seats / Cargo</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => {
                  const isPendingConfirmation = b.status === 'requested';
                  const isPendingPayment = b.paymentStatus === 'pending';

                  return (
                    <tr key={b._id}>
                      <td>
                        <strong style={{ color: 'var(--color-primary)' }}>{b.reference}</strong>
                        <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                          {new Date(b.createdAt).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <strong>{b.customer?.name}</strong>
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                          {b.customer?.email} • {b.customer?.phone}
                        </div>
                      </td>
                      <td>
                        {b.journey ? (
                          <>
                            <div>{b.journey.origin} &rarr; {b.journey.destination}</div>
                            <div className="text-muted" style={{ fontSize: '0.75rem' }}>
                              {new Date(b.journey.departureTime).toLocaleString()}
                            </div>
                          </>
                        ) : (
                          'Journey Deleted'
                        )}
                      </td>
                      <td>
                        {b.seats ? `${b.seats} Seats` : `Freight: ${b.cargoDescription}`}
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            b.status === 'confirmed'
                              ? 'badge-success'
                              : b.status === 'requested'
                              ? 'badge-warning'
                              : b.status === 'completed'
                              ? 'badge-success'
                              : 'badge-danger'
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                          <span
                            className={`badge ${
                              b.paymentStatus === 'paid' ? 'badge-success' : 'badge-warning'
                            }`}
                          >
                            {b.paymentStatus}
                          </span>
                          <span className="text-muted" style={{ fontSize: '0.75rem' }}>
                            {b.paymentMethod === 'pay_on_boarding' ? 'On Boarding' : 'Cash'}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          {isPendingConfirmation && (
                            <button
                              onClick={() => handleConfirm(b._id)}
                              className="btn btn-primary btn-sm"
                              disabled={actionId === b._id}
                            >
                              Confirm
                            </button>
                          )}

                          {isPendingPayment && b.status !== 'cancelled' && (
                            <button
                              onClick={() => handleMarkPaid(b._id)}
                              className="btn btn-secondary btn-sm"
                              disabled={actionId === b._id}
                            >
                              Mark Paid
                            </button>
                          )}

                          {b.status !== 'cancelled' && b.status !== 'completed' && (
                            <button
                              onClick={() => handleCancel(b._id)}
                              className="btn btn-danger btn-sm"
                              disabled={actionId === b._id}
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '12px'
  },
  filterRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginBottom: '20px'
  },
  searchBox: {
    position: 'relative',
    width: '100%'
  },
  searchInput: {
    width: '100%',
    padding: '10px 36px 10px 14px',
    borderRadius: 'var(--radius-input, 4px)',
    backgroundColor: 'var(--color-surface, #23221e)',
    border: '1px solid var(--color-border-subtle, rgba(148, 137, 121, 0.25))',
    color: 'var(--color-text)',
    fontSize: '0.9rem'
  },
  clearSearchBtn: {
    position: 'absolute',
    right: '10px',
    top: '50%',
    transform: 'translateY(-50%)',
    background: 'none',
    border: 'none',
    color: 'var(--color-text-muted)',
    cursor: 'pointer',
    fontSize: '0.9rem',
    padding: '4px'
  },
  filterChips: {
    display: 'flex',
    gap: '8px',
    overflowX: 'auto',
    WebkitOverflowScrolling: 'touch',
    paddingBottom: '4px'
  }
};

export default AdminBookings;
