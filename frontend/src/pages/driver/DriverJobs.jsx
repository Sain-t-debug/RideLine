/**
 * Driver Jobs List Page (Mobile-First)
 * Displays all journeys assigned to the authenticated driver.
 * Includes status badges and quick Accept button.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';

const DriverJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchJobs = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;

      const res = await api.get('/driver/journeys', { params });
      if (res.data?.success) {
        setJobs(res.data.data || []);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to retrieve assigned jobs.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [statusFilter]);

  const handleAcceptJob = async (journeyId) => {
    setProcessingId(journeyId);
    try {
      const res = await api.put(`/driver/journeys/${journeyId}/status`, { action: 'accept' });
      if (res.data?.success) {
        setJobs((prev) =>
          prev.map((j) => (j._id === journeyId ? { ...j, status: 'accepted' } : j))
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to accept job.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="driver-jobs-container" style={styles.container}>
      <div style={styles.header}>
        <div>
          <h1>Driver Dashboard</h1>
          <p className="text-muted">Assigned transport shifts and driving routes</p>
        </div>
        <button onClick={fetchJobs} className="btn btn-secondary btn-sm">
          🔄 Refresh
        </button>
      </div>

      {/* Driver Job Status Query Filter */}
      <div style={styles.filterBar}>
        {[
          { id: 'all', label: 'All Shifts' },
          { id: 'active', label: '⚡ Active & Ready' },
          { id: 'in_transit', label: '📍 In Transit' },
          { id: 'scheduled', label: '🕒 Scheduled' },
          { id: 'completed', label: '🏁 Completed' }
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
          <p className="text-muted">Loading assigned shifts...</p>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && !error && jobs.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
          <h3>No Shifts Assigned</h3>
          <p className="text-muted" style={{ marginTop: '8px' }}>
            You do not have any transport journeys assigned at this moment.
          </p>
        </div>
      )}

      <div className="driver-jobs-list" style={styles.jobsList}>
        {jobs.map((job) => {
          const departure = new Date(job.departureTime);
          const isScheduled = job.status === 'scheduled';
          const isInTransit = job.status === 'in_transit';

          return (
            <div key={job._id} className="card driver-job-card" style={styles.jobCard}>
              <div style={styles.jobHeader}>
                <div>
                  <span className="badge badge-secondary" style={{ marginBottom: 4 }}>
                    {job.vehicle?.type?.toUpperCase()} • {job.vehicle?.plateNumber}
                  </span>
                  <h2 style={styles.jobRoute}>
                    {job.origin} &rarr; {job.destination}
                  </h2>
                </div>

                <span
                  className={`badge ${
                    job.status === 'in_transit'
                      ? 'badge-warning'
                      : job.status === 'completed'
                      ? 'badge-success'
                      : 'badge-secondary'
                  }`}
                  style={{ alignSelf: 'flex-start' }}
                >
                  {job.status.replace('_', ' ')}
                </span>
              </div>

              <div className="driver-meta-box" style={styles.metaBox}>
                <div>
                  <div className="text-muted" style={styles.metaTitle}>Departure</div>
                  <div style={styles.metaData}>
                    {departure.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })},{' '}
                    {departure.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>

                <div>
                  <div className="text-muted" style={styles.metaTitle}>Load / Bookings</div>
                  <div style={styles.metaData}>
                    {job.activeBookingsCount} bookings ({job.totalSeatsBooked} seats booked)
                  </div>
                </div>
              </div>

              <div className="driver-action-row" style={styles.actionRow}>
                {isScheduled && (
                  <button
                    onClick={() => handleAcceptJob(job._id)}
                    className="btn btn-primary"
                    style={{ flex: 1 }}
                    disabled={processingId === job._id}
                  >
                    {processingId === job._id ? 'Accepting...' : 'Accept Assignment'}
                  </button>
                )}

                <Link
                  to={`/driver/job/${job._id}`}
                  className={`btn ${isScheduled ? 'btn-secondary' : 'btn-primary'}`}
                  style={{ flex: 1 }}
                >
                  {isInTransit ? '⚡ Resume Trip Screen' : 'Open Job Console'}
                </Link>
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
    maxWidth: '650px',
    margin: '0 auto',
    padding: '24px 16px',
    width: '100%'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    flexWrap: 'wrap',
    gap: '12px'
  },
  filterBar: {
    display: 'flex',
    gap: '8px',
    overflowX: 'auto',
    WebkitOverflowScrolling: 'touch',
    paddingBottom: '4px',
    marginBottom: '20px'
  },
  jobsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  jobCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  jobHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: '10px'
  },
  jobRoute: {
    fontSize: '1.25rem',
    marginTop: '4px'
  },
  metaBox: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    padding: '12px',
    borderRadius: 'var(--radius-input)'
  },
  metaTitle: {
    fontSize: '0.75rem',
    textTransform: 'uppercase'
  },
  metaData: {
    fontSize: '0.95rem',
    fontWeight: '600',
    marginTop: '2px'
  },
  actionRow: {
    display: 'flex',
    gap: '10px',
    marginTop: '4px'
  }
};

export default DriverJobs;
