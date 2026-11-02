/**
 * Admin Journeys Management Page
 * CRUD operations for journeys, route coordinates configuration,
 * and driver assignments.
 */

import React, { useState, useEffect } from 'react';
import api from '../../api/client';

const AdminJourneys = () => {
  const [journeys, setJourneys] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingJourney, setEditingJourney] = useState(null);

  // Form State
  const initialForm = {
    origin: '',
    destination: '',
    stops: '',
    originLat: '',
    originLng: '',
    destLat: '',
    destLng: '',
    departureTime: '',
    price: '',
    vehicle: '',
    driver: ''
  };
  const [form, setForm] = useState(initialForm);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [jRes, vRes, dRes] = await Promise.all([
        api.get('/journeys'),
        api.get('/vehicles'),
        api.get('/users/drivers')
      ]);

      if (jRes.data?.success) setJourneys(jRes.data.data);
      if (vRes.data?.success) setVehicles(vRes.data.data);
      if (dRes.data?.success) setDrivers(dRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load journey data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingJourney(null);
    setForm(initialForm);
    setFormError(null);
    setShowModal(true);
  };

  const openEditModal = (j) => {
    setEditingJourney(j);
    setForm({
      origin: j.origin,
      destination: j.destination,
      stops: (j.stops || []).join(', '),
      originLat: j.originCoords?.lat ?? '',
      originLng: j.originCoords?.lng ?? '',
      destLat: j.destinationCoords?.lat ?? '',
      destLng: j.destinationCoords?.lng ?? '',
      departureTime: j.departureTime ? new Date(j.departureTime).toISOString().slice(0, 16) : '',
      price: j.price ?? '',
      vehicle: j.vehicle?._id || j.vehicle || '',
      driver: j.driver?._id || j.driver || ''
    });
    setFormError(null);
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError(null);

    const payload = {
      origin: form.origin,
      destination: form.destination,
      stops: form.stops ? form.stops.split(',').map((s) => s.trim()).filter(Boolean) : [],
      originCoords: { lat: parseFloat(form.originLat), lng: parseFloat(form.originLng) },
      destinationCoords: { lat: parseFloat(form.destLat), lng: parseFloat(form.destLng) },
      departureTime: new Date(form.departureTime).toISOString(),
      price: parseFloat(form.price),
      vehicle: form.vehicle,
      driver: form.driver || null
    };

    try {
      if (editingJourney) {
        await api.put(`/journeys/${editingJourney._id}`, payload);
      } else {
        await api.post('/journeys', payload);
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to save journey.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (journeyId) => {
    if (!window.confirm('Are you sure you want to delete this journey?')) return;

    try {
      await api.delete(`/journeys/${journeyId}`);
      setJourneys((prev) => prev.filter((j) => j._id !== journeyId));
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete journey.');
    }
  };

  const handleAssignDriver = async (journeyId, driverId) => {
    if (!driverId) return;
    try {
      const res = await api.put(`/journeys/${journeyId}/assign-driver`, { driverId });
      if (res.data?.success) {
        fetchData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Driver assignment failed.');
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1>Transport Journeys</h1>
          <p className="text-muted">Create routes, set schedules, and dispatch drivers</p>
        </div>
        <button onClick={openCreateModal} className="btn btn-primary">
          + Add New Journey
        </button>
      </div>

      {loading && (
        <div className="spinner-container">
          <div className="spinner"></div>
          <p className="text-muted">Loading journey schedules...</p>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      {!loading && journeys.length === 0 && (
        <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
          <p>No journeys configured yet.</p>
        </div>
      )}

      {!loading && journeys.length > 0 && (
        <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
          <div className="table-responsive">
            <table>
              <thead>
                <tr>
                  <th>Route</th>
                  <th>Departure</th>
                  <th>Vehicle</th>
                  <th>Price</th>
                  <th>Assigned Driver</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {journeys.map((j) => (
                  <tr key={j._id}>
                    <td>
                      <strong>{j.origin} &rarr; {j.destination}</strong>
                      {j.stops && j.stops.length > 0 && (
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                          Stops: {j.stops.join(', ')}
                        </div>
                      )}
                    </td>
                    <td>{new Date(j.departureTime).toLocaleString()}</td>
                    <td>
                      {j.vehicle?.plateNumber} ({j.vehicle?.type})
                    </td>
                    <td>₦{j.price.toLocaleString()}</td>
                    <td>
                      <select
                        value={j.driver?._id || j.driver || ''}
                        onChange={(e) => handleAssignDriver(j._id, e.target.value)}
                        style={{ minHeight: '34px', padding: '4px 8px', fontSize: '0.85rem' }}
                      >
                        <option value="">-- Unassigned --</option>
                        {drivers.map((d) => (
                          <option key={d._id} value={d._id}>
                            {d.name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          j.status === 'in_transit'
                            ? 'badge-warning'
                            : j.status === 'completed'
                            ? 'badge-success'
                            : 'badge-secondary'
                        }`}
                      >
                        {j.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button
                          onClick={() => openEditModal(j)}
                          className="btn btn-secondary btn-sm"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(j._id)}
                          className="btn btn-danger btn-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal for Create / Edit Journey */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div className="card" style={styles.modalCard}>
            <div style={styles.modalHeader}>
              <h3>{editingJourney ? 'Edit Journey' : 'Create New Journey'}</h3>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: 'transparent', border: 'none', color: '#DFD0B8', fontSize: '1.2rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>

            {formError && <div className="alert alert-danger">{formError}</div>}

            <form onSubmit={handleFormSubmit} style={styles.modalForm}>
              <div style={styles.formRow}>
                <div style={styles.field}>
                  <label>Origin</label>
                  <input
                    type="text"
                    required
                    value={form.origin}
                    onChange={(e) => setForm({ ...form, origin: e.target.value })}
                    placeholder="e.g. Lagos Berger Terminal"
                  />
                </div>
                <div style={styles.field}>
                  <label>Destination</label>
                  <input
                    type="text"
                    required
                    value={form.destination}
                    onChange={(e) => setForm({ ...form, destination: e.target.value })}
                    placeholder="e.g. Ibadan Iwo Road"
                  />
                </div>
              </div>

              <div style={styles.field}>
                <label>Intermediate Stops (comma separated)</label>
                <input
                  type="text"
                  value={form.stops}
                  onChange={(e) => setForm({ ...form, stops: e.target.value })}
                  placeholder="e.g. Sagamu Interchange, Ogere"
                />
              </div>

              <div style={styles.formRow}>
                <div style={styles.field}>
                  <label>Origin Coordinates (Lat, Lng)</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="Lat (-1.286)"
                      value={form.originLat}
                      onChange={(e) => setForm({ ...form, originLat: e.target.value })}
                    />
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="Lng (36.817)"
                      value={form.originLng}
                      onChange={(e) => setForm({ ...form, originLng: e.target.value })}
                    />
                  </div>
                </div>

                <div style={styles.field}>
                  <label>Destination Coordinates (Lat, Lng)</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="Lat (-4.043)"
                      value={form.destLat}
                      onChange={(e) => setForm({ ...form, destLat: e.target.value })}
                    />
                    <input
                      type="number"
                      step="any"
                      required
                      placeholder="Lng (39.668)"
                      value={form.destLng}
                      onChange={(e) => setForm({ ...form, destLng: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.field}>
                  <label>Departure Date & Time</label>
                  <input
                    type="datetime-local"
                    required
                    value={form.departureTime}
                    onChange={(e) => setForm({ ...form, departureTime: e.target.value })}
                  />
                </div>

                <div style={styles.field}>
                  <label>Fare (₦ Naira)</label>
                  <input
                    type="number"
                    step="1"
                    min="0"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    placeholder="5000"
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div style={styles.field}>
                  <label>Assign Vehicle</label>
                  <select
                    required
                    value={form.vehicle}
                    onChange={(e) => setForm({ ...form, vehicle: e.target.value })}
                  >
                    <option value="">-- Choose Vehicle --</option>
                    {vehicles.map((v) => (
                      <option key={v._id} value={v._id}>
                        {v.plateNumber} ({v.type} - cap: {v.capacity})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={styles.field}>
                  <label>Assign Driver (Optional)</label>
                  <select
                    value={form.driver}
                    onChange={(e) => setForm({ ...form, driver: e.target.value })}
                  >
                    <option value="">-- Unassigned --</option>
                    {drivers.map((d) => (
                      <option key={d._id} value={d._id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={formLoading}>
                  {formLoading ? 'Saving...' : editingJourney ? 'Update Journey' : 'Create Journey'}
                </button>
              </div>
            </form>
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
    marginBottom: '24px'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
    padding: '20px'
  },
  modalCard: {
    maxWidth: '680px',
    width: '100%',
    maxHeight: '90vh',
    overflowY: 'auto'
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    borderBottom: '1px solid rgba(148, 137, 121, 0.25)',
    paddingBottom: '10px'
  },
  modalForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px'
  },
  formRow: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '12px'
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  }
};

export default AdminJourneys;
