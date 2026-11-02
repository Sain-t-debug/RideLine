/**
 * Admin Dashboard Page
 * High-level counts: pending bookings, active trips, drivers, and recent operational audit log.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/stats');
      if (res.data?.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="spinner-container">
        <div className="spinner"></div>
        <p className="text-muted">Loading metrics...</p>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-danger">{error}</div>;
  }

  return (
    <div className="admin-dashboard-container">
      <div className="admin-header" style={styles.header}>
        <div>
          <h1>Operations Overview</h1>
          <p className="text-muted">Real-time status of Rideline transport operations</p>
        </div>
        <button onClick={fetchStats} className="btn btn-secondary btn-sm">
          🔄 Refresh
        </button>
      </div>

      {/* Metrics Row */}
      <div className="admin-metrics-grid" style={styles.metricsGrid}>
        <div className="card admin-metric-card" style={styles.metricCard}>
          <div style={styles.metricLabel}>Pending Bookings</div>
          <div style={{ ...styles.metricValue, color: 'var(--color-warning)' }}>
            {stats?.pendingBookings ?? 0}
          </div>
          <Link to="/admin/bookings" className="text-muted" style={{ fontSize: '0.85rem' }}>
            Review requested tickets &rarr;
          </Link>
        </div>

        <div className="card" style={styles.metricCard}>
          <div style={styles.metricLabel}>Active Trips (In Transit)</div>
          <div style={{ ...styles.metricValue, color: 'var(--color-success)' }}>
            {stats?.activeTrips ?? 0}
          </div>
          <Link to="/admin/map" className="text-muted" style={{ fontSize: '0.85rem' }}>
            View live GPS map &rarr;
          </Link>
        </div>

        <div className="card" style={styles.metricCard}>
          <div style={styles.metricLabel}>Registered Drivers</div>
          <div style={{ ...styles.metricValue, color: 'var(--color-primary)' }}>
            {stats?.totalDrivers ?? 0}
          </div>
          <Link to="/admin/fleet" className="text-muted" style={{ fontSize: '0.85rem' }}>
            Manage staff accounts &rarr;
          </Link>
        </div>

        <div className="card" style={styles.metricCard}>
          <div style={styles.metricLabel}>Fleet Vehicles</div>
          <div style={{ ...styles.metricValue, color: 'var(--color-text)' }}>
            {stats?.totalVehicles ?? 0}
          </div>
          <Link to="/admin/fleet" className="text-muted" style={{ fontSize: '0.85rem' }}>
            Inspect buses & trucks &rarr;
          </Link>
        </div>
      </div>

      {/* Recent Administrative Audit Logs */}
      <div className="card" style={{ marginTop: '24px' }}>
        <h3 style={{ marginBottom: '16px' }}>Operational Audit Trail</h3>
        <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '14px' }}>
          Logged administrative actions (confirmations, driver assignments, payments).
        </p>

        {stats?.recentLogs && stats.recentLogs.length > 0 ? (
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Staff Member</th>
                  <th>Action</th>
                  <th>Target ID</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentLogs.map((log) => (
                  <tr key={log._id}>
                    <td>{new Date(log.createdAt).toLocaleString()}</td>
                    <td>
                      <strong>{log.user?.name || 'Staff'}</strong> ({log.user?.role})
                    </td>
                    <td>
                      <span className="badge badge-secondary">{log.action}</span>
                    </td>
                    <td>
                      <code style={{ fontSize: '0.8rem' }}>{log.targetId || '-'}</code>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-muted">No recent administrative logs recorded.</p>
        )}
      </div>
    </div>
  );
};

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '24px'
  },
  metricsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '20px'
  },
  metricCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  metricLabel: {
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  metricValue: {
    fontSize: '2.5rem',
    fontWeight: '800'
  }
};

export default AdminDashboard;
