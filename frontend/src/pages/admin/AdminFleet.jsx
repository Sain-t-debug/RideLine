/**
 * Admin Fleet & Staff Management Page
 * CRUD for vehicles (buses/trucks) and creation of driver accounts
 * (with permanent email validation).
 */

import React, { useState, useEffect } from 'react';
import api from '../../api/client';

const AdminFleet = () => {
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Add Vehicle form
  const [vehicleForm, setVehicleForm] = useState({ type: 'bus', plateNumber: '', capacity: '' });
  const [vehicleSubmitting, setVehicleSubmitting] = useState(false);
  const [vehicleError, setVehicleError] = useState(null);
  const [vehicleSuccess, setVehicleSuccess] = useState(null);

  // Add Driver form
  const [driverForm, setDriverForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [driverSubmitting, setDriverSubmitting] = useState(false);
  const [driverError, setDriverError] = useState(null);
  const [driverSuccess, setDriverSuccess] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [vRes, dRes] = await Promise.all([
        api.get('/vehicles'),
        api.get('/users/drivers')
      ]);

      if (vRes.data?.success) setVehicles(vRes.data.data);
      if (dRes.data?.success) setDrivers(dRes.data.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load fleet data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateVehicle = async (e) => {
    e.preventDefault();
    setVehicleSubmitting(true);
    setVehicleError(null);
    setVehicleSuccess(null);

    try {
      const res = await api.post('/vehicles', {
        type: vehicleForm.type,
        plateNumber: vehicleForm.plateNumber,
        capacity: Number(vehicleForm.capacity)
      });

      if (res.data?.success) {
        setVehicleSuccess(`Vehicle ${res.data.data.plateNumber} added.`);
        setVehicleForm({ type: 'bus', plateNumber: '', capacity: '' });
        fetchData();
      }
    } catch (err) {
      setVehicleError(err.response?.data?.message || 'Failed to add vehicle.');
    } finally {
      setVehicleSubmitting(false);
    }
  };

  const handleDeleteVehicle = async (id) => {
    if (!window.confirm('Delete this vehicle from fleet?')) return;
    try {
      await api.delete(`/vehicles/${id}`);
      setVehicles((prev) => prev.filter((v) => v._id !== id));
    } catch (err) {
      alert(err.response?.data?.message || 'Could not delete vehicle.');
    }
  };

  const handleCreateDriver = async (e) => {
    e.preventDefault();
    setDriverSubmitting(true);
    setDriverError(null);
    setDriverSuccess(null);

    try {
      const res = await api.post('/users/drivers', driverForm);
      if (res.data?.success) {
        setDriverSuccess(`Driver ${res.data.driver.name} enrolled.`);
        setDriverForm({ name: '', email: '', phone: '', password: '' });
        fetchData();
      }
    } catch (err) {
      setDriverError(err.response?.data?.message || 'Failed to create driver account.');
    } finally {
      setDriverSubmitting(false);
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1>Fleet & Drivers</h1>
          <p className="text-muted">Register transport vehicles and provision driver credentials</p>
        </div>
      </div>

      {loading && (
        <div className="spinner-container">
          <div className="spinner"></div>
          <p className="text-muted">Loading fleet inventory...</p>
        </div>
      )}

      {error && <div className="alert alert-danger">{error}</div>}

      <div style={styles.sectionsGrid}>
        {/* Vehicles Section */}
        <div style={styles.col}>
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3>Add New Vehicle</h3>
            <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '14px' }}>
              Add buses or freight trucks to your operations.
            </p>

            {vehicleSuccess && <div className="alert alert-success">{vehicleSuccess}</div>}
            {vehicleError && <div className="alert alert-danger">{vehicleError}</div>}

            <form onSubmit={handleCreateVehicle} style={styles.form}>
              <div style={styles.field}>
                <label>Vehicle Type</label>
                <select
                  value={vehicleForm.type}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, type: e.target.value })}
                >
                  <option value="bus">Bus (Passenger Transport)</option>
                  <option value="truck">Truck (Freight Cargo)</option>
                </select>
              </div>

              <div style={styles.field}>
                <label>License Plate Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. KDD 123A"
                  value={vehicleForm.plateNumber}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, plateNumber: e.target.value })}
                />
              </div>

              <div style={styles.field}>
                <label>Capacity ({vehicleForm.type === 'bus' ? 'Seats' : 'Kg'})</label>
                <input
                  type="number"
                  min="1"
                  required
                  placeholder={vehicleForm.type === 'bus' ? '45' : '15000'}
                  value={vehicleForm.capacity}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, capacity: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={vehicleSubmitting}>
                {vehicleSubmitting ? 'Registering...' : '+ Add Vehicle'}
              </button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '12px' }}>Fleet Inventory ({vehicles.length})</h3>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Plate</th>
                    <th>Type</th>
                    <th>Capacity</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {vehicles.map((v) => (
                    <tr key={v._id}>
                      <td><strong>{v.plateNumber}</strong></td>
                      <td>
                        <span className="badge badge-secondary">{v.type}</span>
                      </td>
                      <td>{v.capacity} {v.type === 'bus' ? 'seats' : 'kg'}</td>
                      <td>
                        <button
                          onClick={() => handleDeleteVehicle(v._id)}
                          className="btn btn-danger btn-sm"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {vehicles.length === 0 && (
                    <tr>
                      <td colSpan="4" className="text-muted" style={{ textAlign: 'center' }}>
                        No vehicles registered yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Drivers Section */}
        <div style={styles.col}>
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3>Provision Driver Account</h3>
            <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '14px' }}>
              Create verified accounts for transport drivers. Permanent email required.
            </p>

            {driverSuccess && <div className="alert alert-success">{driverSuccess}</div>}
            {driverError && <div className="alert alert-danger">{driverError}</div>}

            <form onSubmit={handleCreateDriver} style={styles.form}>
              <div style={styles.field}>
                <label>Driver Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Mwangi"
                  value={driverForm.name}
                  onChange={(e) => setDriverForm({ ...driverForm, name: e.target.value })}
                />
              </div>

              <div style={styles.field}>
                <label>Driver Email (Permanent)</label>
                <input
                  type="email"
                  required
                  placeholder="driver@rideline.com"
                  value={driverForm.email}
                  onChange={(e) => setDriverForm({ ...driverForm, email: e.target.value })}
                />
              </div>

              <div style={styles.field}>
                <label>Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="+15550002222"
                  value={driverForm.phone}
                  onChange={(e) => setDriverForm({ ...driverForm, phone: e.target.value })}
                />
              </div>

              <div style={styles.field}>
                <label>Initial Password</label>
                <input
                  type="password"
                  required
                  placeholder="Min. 6 characters"
                  minLength={6}
                  value={driverForm.password}
                  onChange={(e) => setDriverForm({ ...driverForm, password: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={driverSubmitting}>
                {driverSubmitting ? 'Creating Driver...' : '+ Create Driver Account'}
              </button>
            </form>
          </div>

          <div className="card">
            <h3 style={{ marginBottom: '12px' }}>Registered Drivers ({drivers.length})</h3>
            <div className="table-responsive">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                  </tr>
                </thead>
                <tbody>
                  {drivers.map((d) => (
                    <tr key={d._id}>
                      <td><strong>{d.name}</strong></td>
                      <td>{d.email}</td>
                      <td>{d.phone}</td>
                    </tr>
                  ))}
                  {drivers.length === 0 && (
                    <tr>
                      <td colSpan="3" className="text-muted" style={{ textAlign: 'center' }}>
                        No drivers created yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  header: {
    marginBottom: '24px'
  },
  sectionsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
    gap: '24px'
  },
  col: {
    display: 'flex',
    flexDirection: 'column'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  }
};

export default AdminFleet;
