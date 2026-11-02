/**
 * Driver Job Screen (Mobile-First)
 * Fullscreen mobile UI featuring large "Start Trip" and "Arrived" buttons,
 * GPS telemetry broadcasting (navigator.geolocation + simulation mode),
 * and passenger fare collection.
 */

import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/client';
import { JourneyRouteMap } from '../../components/MapComponents';

const DriverJobScreen = () => {
  const { id: journeyId } = useParams();
  const navigate = useNavigate();

  const [journey, setJourney] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);

  // Live GPS tracking state
  const [trackingActive, setTrackingActive] = useState(false);
  const [lastCoords, setLastCoords] = useState(null);
  const [gpsError, setGpsError] = useState(null);
  const [simulationActive, setSimulationActive] = useState(false);

  const watchIdRef = useRef(null);
  const intervalRef = useRef(null);
  const simStepRef = useRef(0);

  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      const [jRes, bRes] = await Promise.all([
        api.get(`/journeys/${journeyId}`),
        api.get('/bookings/mine').catch(() => ({ data: { data: [] } }))
      ]);

      if (jRes.data?.success) {
        setJourney(jRes.data.data);
        if (jRes.data.data.status === 'in_transit') {
          setTrackingActive(true);
        }
      }
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load journey details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobDetails();
  }, [journeyId]);

  // Transmit GPS coordinates to backend
  const sendCoordinates = async (lat, lng) => {
    try {
      await api.post(`/tracking/${journeyId}`, {
        lat: Number(lat),
        lng: Number(lng)
      });
      setLastCoords({ lat: Number(lat), lng: Number(lng), time: new Date() });
      setGpsError(null);
    } catch (err) {
      // Non-blocking telemetry warning
      console.warn('Telemetry post failed:', err.response?.data?.message || err.message);
    }
  };

  // Start Trip Handler
  const handleStartTrip = async () => {
    setActionLoading(true);
    try {
      const res = await api.put(`/driver/journeys/${journeyId}/status`, { action: 'start' });
      if (res.data?.success) {
        setJourney((prev) => ({ ...prev, status: 'in_transit' }));
        setTrackingActive(true);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to start trip.');
    } finally {
      setActionLoading(false);
    }
  };

  // Arrived / Complete Trip Handler
  const handleArriveTrip = async () => {
    if (!window.confirm('Confirm trip completion? GPS tracking will stop.')) return;

    setActionLoading(true);
    try {
      const res = await api.put(`/driver/journeys/${journeyId}/status`, { action: 'arrive' });
      if (res.data?.success) {
        setJourney((prev) => ({ ...prev, status: 'completed' }));
        setTrackingActive(false);
        setSimulationActive(false);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to record arrival.');
    } finally {
      setActionLoading(false);
    }
  };

  // Geolocation broadcasting loop (every 5 seconds)
  useEffect(() => {
    if (!trackingActive) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (watchIdRef.current) navigator.geolocation?.clearWatch(watchIdRef.current);
      return;
    }

    // High accuracy GPS watching
    if ('geolocation' in navigator) {
      watchIdRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          sendCoordinates(pos.coords.latitude, pos.coords.longitude);
        },
        (err) => {
          setGpsError(`Browser GPS error: ${err.message}. You can enable Simulation Mode below.`);
        },
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
      );
    } else {
      setGpsError('Geolocation is not supported by this browser. Use simulation mode.');
    }

    // Interval ticker to ensure updates every 5 seconds
    intervalRef.current = setInterval(() => {
      if (simulationActive && journey?.originCoords && journey?.destinationCoords) {
        // Interpolate along route for testing
        const steps = 30;
        simStepRef.current = (simStepRef.current + 1) % steps;
        const progress = simStepRef.current / steps;
        const lat = journey.originCoords.lat + (journey.destinationCoords.lat - journey.originCoords.lat) * progress;
        const lng = journey.originCoords.lng + (journey.destinationCoords.lng - journey.originCoords.lng) * progress;
        sendCoordinates(lat, lng);
      }
    }, 5000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (watchIdRef.current) navigator.geolocation?.clearWatch(watchIdRef.current);
    };
  }, [trackingActive, simulationActive, journey]);

  if (loading) {
    return (
      <div className="spinner-container" style={{ minHeight: '60vh' }}>
        <div className="spinner"></div>
        <p className="text-muted">Loading route console...</p>
      </div>
    );
  }

  if (error || !journey) {
    return (
      <div style={{ maxWidth: '600px', margin: '40px auto', padding: '0 16px' }}>
        <div className="alert alert-danger">{error || 'Job not found.'}</div>
        <Link to="/driver" className="btn btn-secondary">
          &larr; Back to My Jobs
        </Link>
      </div>
    );
  }

  const isScheduled = journey.status === 'scheduled';
  const isAccepted = journey.status === 'accepted';
  const isInTransit = journey.status === 'in_transit';
  const isCompleted = journey.status === 'completed';

  return (
    <div className="driver-job-screen" style={styles.container}>
      <Link to="/driver" style={styles.backLink}>
        &larr; Return to Shifts
      </Link>

      <div style={styles.cardHeader}>
        <div>
          <span className="badge badge-secondary" style={{ marginBottom: 6 }}>
            {journey.vehicle?.type?.toUpperCase()} • {journey.vehicle?.plateNumber}
          </span>
          <h1 style={styles.title}>
            {journey.origin} &rarr; {journey.destination}
          </h1>
        </div>

        <span
          className={`badge ${
            isInTransit
              ? 'badge-success'
              : isCompleted
              ? 'badge-secondary'
              : 'badge-warning'
          }`}
          style={{ fontSize: '0.85rem', padding: '6px 12px' }}
        >
          {isInTransit ? '⚡ TRIP IN TRANSIT' : journey.status.toUpperCase()}
        </span>
      </div>

      {gpsError && (
        <div className="alert alert-warning" style={{ fontSize: '0.85rem' }}>
          {gpsError}
        </div>
      )}

      {/* Main Big Control Action Button */}
      <div className="card" style={styles.bigControlCard}>
        {isScheduled && (
          <div style={{ textAlign: 'center' }}>
            <p className="text-muted" style={{ marginBottom: 16 }}>
              You must accept this assignment before starting the trip.
            </p>
            <button
              onClick={async () => {
                setActionLoading(true);
                try {
                  await api.put(`/driver/journeys/${journeyId}/status`, { action: 'accept' });
                  setJourney((p) => ({ ...p, status: 'accepted' }));
                } catch (e) {
                  alert(e.message);
                } finally {
                  setActionLoading(false);
                }
              }}
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={actionLoading}
            >
              Accept Shift Assignment
            </button>
          </div>
        )}

        {isAccepted && (
          <div style={{ textAlign: 'center' }}>
            <p style={{ marginBottom: 12, fontSize: '1rem', fontWeight: 600 }}>
              Ready to depart? Tap below to broadcast live GPS telemetry.
            </p>
            <button
              onClick={handleStartTrip}
              className="btn btn-primary btn-lg"
              style={styles.bigStartBtn}
              disabled={actionLoading}
            >
              🚀 START TRIP
            </button>
          </div>
        )}

        {isInTransit && (
          <div style={{ textAlign: 'center' }}>
            <div style={styles.broadcastingIndicator}>
              <span style={styles.pulseDot}></span>
              <strong>Live Telemetry Broadcasting Every 5s</strong>
            </div>

            {lastCoords && (
              <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: 16 }}>
                Last sent: {lastCoords.lat.toFixed(5)}, {lastCoords.lng.toFixed(5)} at{' '}
                {lastCoords.time.toLocaleTimeString()}
              </p>
            )}

            <button
              onClick={handleArriveTrip}
              className="btn btn-danger btn-lg"
              style={styles.bigArriveBtn}
              disabled={actionLoading}
            >
              🏁 ARRIVED (COMPLETE TRIP)
            </button>

            {/* Simulated GPS toggle for development */}
            <div style={{ marginTop: 16 }}>
              <button
                type="button"
                onClick={() => setSimulationActive(!simulationActive)}
                className="btn btn-secondary btn-sm"
              >
                {simulationActive ? 'Disable GPS Simulation' : 'Enable GPS Simulation (Test Mode)'}
              </button>
            </div>
          </div>
        )}

        {isCompleted && (
          <div style={{ textAlign: 'center', padding: '10px 0' }}>
            <div className="badge badge-success" style={{ marginBottom: 8 }}>
              COMPLETED
            </div>
            <h3>Journey Completed!</h3>
            <p className="text-muted" style={{ marginTop: 6 }}>
              Thank you for completing this route safely.
            </p>
          </div>
        )}
      </div>

      {/* Map View */}
      <div className="card" style={{ padding: '12px', marginBottom: '20px' }}>
        <h3 style={{ marginBottom: '12px' }}>Route Progress Map</h3>
        <JourneyRouteMap
          originCoords={journey.originCoords}
          destinationCoords={journey.destinationCoords}
          originName={journey.origin}
          destinationName={journey.destination}
          currentLocation={lastCoords || (isInTransit ? journey.originCoords : null)}
          vehicleType={journey.vehicle?.type}
          style={{ height: '360px', width: '100%' }}
        />
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '650px',
    margin: '0 auto',
    padding: '20px 16px',
    width: '100%'
  },
  backLink: {
    display: 'inline-block',
    marginBottom: '12px',
    fontSize: '0.85rem'
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '20px',
    gap: '12px'
  },
  title: {
    fontSize: '1.5rem',
    marginTop: '2px'
  },
  bigControlCard: {
    padding: '24px',
    marginBottom: '20px',
    backgroundColor: 'var(--color-surface)',
    border: '2px solid var(--color-primary)'
  },
  bigStartBtn: {
    width: '100%',
    height: '64px',
    fontSize: '1.3rem',
    letterSpacing: '1px',
    boxShadow: '0 6px 20px rgba(223, 208, 184, 0.3)'
  },
  bigArriveBtn: {
    width: '100%',
    height: '64px',
    fontSize: '1.25rem',
    letterSpacing: '1px'
  },
  broadcastingIndicator: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    color: 'var(--color-success)',
    marginBottom: '12px'
  },
  pulseDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-success)',
    boxShadow: '0 0 10px var(--color-success)'
  }
};

export default DriverJobScreen;
