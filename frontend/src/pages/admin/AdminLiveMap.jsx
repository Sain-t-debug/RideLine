/**
 * Admin Live Fleet Map Page
 * Displays all active in-transit journeys simultaneously on one map,
 * automatically polling telemetry positions every 5 seconds.
 */

import React, { useState, useEffect, useRef } from 'react';
import api from '../../api/client';
import { FleetOverviewMap } from '../../components/MapComponents';

const AdminLiveMap = () => {
  const [activeTrips, setActiveTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const pollRef = useRef(null);

  const fetchLiveFleet = async (isInitial = false) => {
    try {
      if (isInitial) setLoading(true);
      const res = await api.get('/admin/live-fleet');
      if (res.data?.success) {
        setActiveTrips(res.data.data || []);
        setLastUpdated(new Date());
      }
      setError(null);
    } catch (err) {
      if (isInitial) {
        setError(err.response?.data?.message || 'Failed to load live fleet coordinates.');
      }
    } finally {
      if (isInitial) setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveFleet(true);

    // Poll active fleet every 5 seconds
    pollRef.current = setInterval(() => {
      fetchLiveFleet(false);
    }, 5000);

    return () => {
      if (pollRef.current) clearInterval(pollRef.current);
    };
  }, []);

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1>Live Fleet Telemetry</h1>
          <p className="text-muted">
            Tracking all {activeTrips.length} active in-transit journeys in real-time
          </p>
        </div>

        <div style={styles.statusBox}>
          <span className="badge badge-success" style={{ padding: '6px 12px' }}>
            ● {activeTrips.length} In-Transit
          </span>
          <small className="text-muted" style={{ marginTop: '4px' }}>
            {lastUpdated ? `Refreshed ${lastUpdated.toLocaleTimeString()}` : 'Connecting...'}
          </small>
        </div>
      </div>

      {loading && (
        <div className="spinner-container">
          <div className="spinner"></div>
          <p className="text-muted">Connecting to fleet tracking satellite stream...</p>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && (
        <div style={styles.contentLayout}>
          <div className="card" style={{ padding: '12px', flex: 1 }}>
            <FleetOverviewMap trips={activeTrips} style={{ height: '600px', width: '100%' }} />
          </div>

          <div style={styles.sidebarList}>
            <div className="card" style={{ height: '100%' }}>
              <h3 style={{ marginBottom: '14px' }}>Active Vehicles</h3>

              {activeTrips.length === 0 ? (
                <p className="text-muted">
                  No vehicles are currently in transit. Journeys will appear here as soon as drivers initiate trips.
                </p>
              ) : (
                <div style={styles.tripList}>
                  {activeTrips.map((trip) => (
                    <div key={trip._id} style={styles.tripItem}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <strong>{trip.origin} &rarr; {trip.destination}</strong>
                        <span className="badge badge-secondary">{trip.vehicle?.type}</span>
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.85rem', marginTop: '4px' }}>
                        Vehicle: {trip.vehicle?.plateNumber} • Driver: {trip.driver?.name || 'Assigned'}
                      </div>
                      {trip.currentLocation?.lat && (
                        <div style={{ fontSize: '0.8rem', color: 'var(--color-primary)', marginTop: '4px' }}>
                          GPS: {trip.currentLocation.lat.toFixed(4)}, {trip.currentLocation.lng.toFixed(4)}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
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
  statusBox: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end'
  },
  contentLayout: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '20px',
    alignItems: 'start'
  },
  sidebarList: {
    display: 'flex',
    flexDirection: 'column'
  },
  tripList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    maxHeight: '520px',
    overflowY: 'auto'
  },
  tripItem: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    padding: '12px',
    borderRadius: 'var(--radius-input)',
    borderLeft: '3px solid var(--color-primary)'
  }
};

export default AdminLiveMap;
