/**
 * Track Journey Page
 * Customer & Admin real-time tracking interface.
 * Polls GET /api/tracking/:journeyId/latest every 5 seconds to update the vehicle marker.
 */

import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/client';
import { JourneyRouteMap } from '../components/MapComponents';

const TrackJourney = () => {
  const { journeyId } = useParams();

  const [trackingData, setTrackingData] = useState(null);
  const [journeyDetails, setJourneyDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastPollTime, setLastPollTime] = useState(null);

  const pollIntervalRef = useRef(null);

  const fetchTracking = async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true);

      const [trackingRes, journeyRes] = await Promise.all([
        api.get(`/tracking/${journeyId}/latest`),
        api.get(`/journeys/${journeyId}`)
      ]);

      if (trackingRes.data?.success) {
        setTrackingData(trackingRes.data);
      }

      if (journeyRes.data?.success) {
        setJourneyDetails(journeyRes.data.data);
      }

      setLastPollTime(new Date());
      setError(null);
    } catch (err) {
      if (isInitial) {
        setError(err.response?.data?.message || 'Access denied or journey tracking unavailable.');
      }
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  useEffect(() => {
    fetchTracking(true);

    // Poll every 5 seconds as specified in requirements
    pollIntervalRef.current = setInterval(() => {
      fetchTracking(false);
    }, 5000);

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [journeyId]);

  if (loading) {
    return (
      <div className="spinner-container" style={{ minHeight: '60vh' }}>
        <div className="spinner"></div>
        <p className="text-muted">Connecting to GPS telemetry stream...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
        <div className="alert alert-danger">{error}</div>
        <Link to="/bookings" className="btn btn-secondary">
          &larr; Back to my bookings
        </Link>
      </div>
    );
  }

  const currentLoc = trackingData?.data ? { lat: trackingData.data.lat, lng: trackingData.data.lng } : null;
  const status = trackingData?.journeyStatus || journeyDetails?.status || 'scheduled';

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <Link to="/bookings" style={styles.backLink}>
            &larr; Back to bookings
          </Link>
          <h1 style={styles.title}>
            {journeyDetails?.origin} &rarr; {journeyDetails?.destination}
          </h1>
          <p className="text-muted">
            Vehicle: {journeyDetails?.vehicle?.plateNumber} ({journeyDetails?.vehicle?.type}) • Driver:{' '}
            {journeyDetails?.driver?.name || 'Assigned Driver'}
          </p>
        </div>

        <div style={styles.statusBox}>
          <span
            className={`badge ${
              status === 'in_transit'
                ? 'badge-success'
                : status === 'completed'
                ? 'badge-secondary'
                : 'badge-warning'
            }`}
            style={{ fontSize: '0.85rem', padding: '6px 14px' }}
          >
            {status === 'in_transit' ? '● LIVE IN TRANSIT' : status.toUpperCase()}
          </span>

          <small className="text-muted" style={{ marginTop: '4px' }}>
            Polling every 5s • {lastPollTime ? `Updated ${lastPollTime.toLocaleTimeString()}` : ''}
          </small>
        </div>
      </div>

      {status !== 'in_transit' && (
        <div className="alert alert-info">
          {status === 'scheduled' || status === 'accepted'
            ? 'The trip has not departed yet. The vehicle GPS pin will appear and move once the driver initiates the journey.'
            : 'This journey has completed its scheduled route.'}
        </div>
      )}

      {/* Map Container */}
      <div className="card" style={{ padding: '12px', marginBottom: '24px' }}>
        <JourneyRouteMap
          originCoords={trackingData?.originCoords || journeyDetails?.originCoords}
          destinationCoords={trackingData?.destinationCoords || journeyDetails?.destinationCoords}
          originName={journeyDetails?.origin}
          destinationName={journeyDetails?.destination}
          stops={trackingData?.stops || journeyDetails?.stops}
          currentLocation={currentLoc}
          vehicleType={journeyDetails?.vehicle?.type || 'bus'}
          style={{ height: '500px', width: '100%' }}
        />
      </div>

      {/* Telemetry info card */}
      <div className="card" style={styles.telemetryCard}>
        <h3>Telemetry Status</h3>
        <div style={styles.telemetryGrid}>
          <div>
            <span className={styles.telemetryLabel}>GPS Coordinates</span>
            <div style={styles.telemetryVal}>
              {currentLoc
                ? `${currentLoc.lat.toFixed(5)}, ${currentLoc.lng.toFixed(5)}`
                : 'Awaiting Driver Signal'}
            </div>
          </div>

          <div>
            <span className={styles.telemetryLabel}>Signal Quality</span>
            <div style={styles.telemetryVal}>
              {currentLoc ? '🟢 Connected (Active)' : '⚪ Standby'}
            </div>
          </div>

          <div>
            <span className={styles.telemetryLabel}>Vehicle Status</span>
            <div style={styles.telemetryVal}>
              {status === 'in_transit' ? 'Moving to Destination' : status.replace('_', ' ')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '30px 20px',
    width: '100%'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '16px'
  },
  backLink: {
    fontSize: '0.85rem',
    marginBottom: '6px',
    display: 'inline-block'
  },
  title: {
    fontSize: '1.8rem'
  },
  statusBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end'
  },
  telemetryCard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  telemetryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    padding: '16px',
    borderRadius: 'var(--radius-input)'
  },
  telemetryLabel: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase'
  },
  telemetryVal: {
    fontSize: '1rem',
    fontWeight: '700',
    marginTop: '4px'
  }
};

export default TrackJourney;
