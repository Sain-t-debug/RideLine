/**
 * Journey Details & Booking Form Page
 * Displays full trip schedule, interactive map of planned route,
 * and handles ticket reservation with seat capacity checks.
 */

import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { JourneyRouteMap } from '../components/MapComponents';

const JourneyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [journey, setJourney] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Booking form state
  const [seats, setSeats] = useState(1);
  const [cargoDescription, setCargoDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('pay_on_boarding');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState(null);
  const [bookingSuccess, setBookingSuccess] = useState(null);

  const fetchJourney = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/journeys/${id}`);
      if (res.data?.success) {
        setJourney(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load journey details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJourney();
  }, [id]);

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setBookingError(null);
    setBookingSuccess(null);

    if (!user) {
      return navigate('/login', { state: { from: { pathname: `/journeys/${id}` } } });
    }

    if (user.role !== 'customer') {
      return setBookingError(`Only customer accounts can place bookings. (Logged in as ${user.role})`);
    }

    const isTruck = journey.vehicle?.type === 'truck';

    if (!isTruck && seats > journey.seatsLeft) {
      return setBookingError(`Requested ${seats} seats, but only ${journey.seatsLeft} are available.`);
    }

    setBookingLoading(true);
    try {
      const payload = {
        journey: journey._id,
        paymentMethod
      };

      if (isTruck) {
        payload.cargoDescription = cargoDescription;
      } else {
        payload.seats = Number(seats);
      }

      const res = await api.post('/api/bookings', payload);
      if (res.data?.success) {
        setBookingSuccess(res.data.data);
        // Refresh journey to recalculate remaining seats
        fetchJourney();
      }
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Failed to submit booking.');
    } finally {
      setBookingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="spinner-container" style={{ minHeight: '60vh' }}>
        <div className="spinner"></div>
        <p className="text-muted">Loading journey information...</p>
      </div>
    );
  }

  if (error || !journey) {
    return (
      <div style={{ maxWidth: '800px', margin: '40px auto', padding: '0 20px' }}>
        <div className="alert alert-danger">{error || 'Journey not found.'}</div>
        <Link to="/" className="btn btn-secondary">
          &larr; Back to all journeys
        </Link>
      </div>
    );
  }

  const isTruck = journey.vehicle?.type === 'truck';
  const departureDate = new Date(journey.departureTime);

  return (
    <div style={styles.container}>
      <Link to="/" style={styles.backLink}>
        &larr; Back to search
      </Link>

      <div style={styles.header}>
        <div>
          <span className="badge badge-secondary" style={{ marginBottom: 8 }}>
            {isTruck ? 'Freight Logistic Service' : 'Intercity Bus Service'}
          </span>
          <h1 style={styles.title}>
            {journey.origin} &rarr; {journey.destination}
          </h1>
        </div>

        <div style={styles.priceContainer}>
          <div style={styles.priceVal}>₦{journey.price.toLocaleString()}</div>
          <div style={styles.priceSub}>{isTruck ? 'Standard cargo fee' : 'Per seat'}</div>
        </div>
      </div>

      <div style={styles.layout}>
        {/* Left Column: Trip Details & Map */}
        <div style={styles.mainCol}>
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '16px' }}>Trip Overview</h3>
            <div style={styles.detailGrid}>
              <div>
                <span className={styles.label}>Departure</span>
                <p style={styles.value}>
                  {departureDate.toLocaleDateString(undefined, {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
                <p style={{ ...styles.value, color: 'var(--color-primary)' }}>
                  {departureDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>

              <div>
                <span className={styles.label}>Vehicle & Plate</span>
                <p style={styles.value}>
                  {journey.vehicle?.plateNumber} ({journey.vehicle?.type})
                </p>
                <p className="text-muted" style={{ fontSize: '0.85rem' }}>
                  Total Capacity: {journey.vehicle?.capacity} {isTruck ? 'kg' : 'passengers'}
                </p>
              </div>

              <div>
                <span className={styles.label}>Availability</span>
                <p style={styles.value}>
                  {isTruck ? (
                    'Available for freight'
                  ) : (
                    <span
                      style={{
                        color: journey.seatsLeft > 0 ? 'var(--color-success)' : 'var(--color-danger)'
                      }}
                    >
                      {journey.seatsLeft} seats remaining
                    </span>
                  )}
                </p>
              </div>

              <div>
                <span className={styles.label}>Trip Status</span>
                <p>
                  <span
                    className={`badge ${
                      journey.status === 'in_transit'
                        ? 'badge-warning'
                        : journey.status === 'completed'
                        ? 'badge-success'
                        : 'badge-secondary'
                    }`}
                  >
                    {journey.status.replace('_', ' ')}
                  </span>
                </p>
              </div>
            </div>

            {journey.stops && journey.stops.length > 0 && (
              <div style={styles.stopsBox}>
                <span className={styles.label}>Intermediate Stops:</span>
                <p style={{ marginTop: '4px' }}>{journey.stops.join(' &rarr; ')}</p>
              </div>
            )}
          </div>

          {/* Planned Route Map */}
          <div className="card">
            <h3 style={{ marginBottom: '16px' }}>Route Map</h3>
            <JourneyRouteMap
              originCoords={journey.originCoords}
              destinationCoords={journey.destinationCoords}
              originName={journey.origin}
              destinationName={journey.destination}
              vehicleType={journey.vehicle?.type}
            />
          </div>
        </div>

        {/* Right Column: Reservation Card */}
        <div style={styles.sideCol}>
          <div className="card" style={styles.bookingCard}>
            <h3>Book Your Journey</h3>
            <p className="text-muted" style={{ fontSize: '0.85rem', marginBottom: '16px' }}>
              Offline payment: pay cash in person or upon boarding.
            </p>

            {bookingSuccess ? (
              <div style={styles.successBox}>
                <div className="badge badge-success" style={{ alignSelf: 'flex-start', marginBottom: 10 }}>
                  Booking Requested
                </div>
                <h4>Reservation Received!</h4>
                <p style={{ fontSize: '0.9rem', margin: '8px 0' }}>
                  Your booking reference code is:
                </p>
                <div style={styles.refBox}>{bookingSuccess.reference}</div>
                <p className="text-muted" style={{ fontSize: '0.8rem', marginTop: '10px' }}>
                  An administrator will review and confirm your reservation shortly.
                </p>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
                  <Link to="/bookings" className="btn btn-primary" style={{ width: '100%' }}>
                    View in My Bookings
                  </Link>
                  <button
                    onClick={() => setBookingSuccess(null)}
                    className="btn btn-secondary"
                    style={{ width: '100%' }}
                  >
                    Book Another Ticket
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} style={styles.bookingForm}>
                {bookingError && <div className="alert alert-danger">{bookingError}</div>}

                {isTruck ? (
                  <div style={styles.field}>
                    <label style={styles.label}>Cargo Description</label>
                    <textarea
                      rows={3}
                      placeholder="Specify goods, estimated weight, dimensions..."
                      value={cargoDescription}
                      onChange={(e) => setCargoDescription(e.target.value)}
                      required
                    />
                  </div>
                ) : (
                  <div style={styles.field}>
                    <label style={styles.label}>Number of Seats</label>
                    <input
                      type="number"
                      min={1}
                      max={journey.seatsLeft || 1}
                      value={seats}
                      onChange={(e) => setSeats(Math.max(1, parseInt(e.target.value) || 1))}
                      required
                    />
                    <small className="text-muted">
                      Max available: {journey.seatsLeft} seats
                    </small>
                  </div>
                )}

                <div style={styles.field}>
                  <label style={styles.label}>Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="pay_on_boarding">Pay on Boarding</option>
                    <option value="cash">Cash at Station</option>
                  </select>
                </div>

                <div style={styles.priceSummary}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Estimated Total:</span>
                    <strong style={{ color: 'var(--color-primary)', fontSize: '1.2rem' }}>
                      ₦{isTruck ? journey.price.toLocaleString() : (journey.price * seats).toLocaleString()}
                    </strong>
                  </div>
                  <small className="text-muted">Payment collected in cash by driver or station manager.</small>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  disabled={bookingLoading || (!isTruck && journey.seatsLeft <= 0)}
                >
                  {bookingLoading
                    ? 'Submitting...'
                    : !isTruck && journey.seatsLeft <= 0
                    ? 'Trip Sold Out'
                    : 'Confirm Reservation'}
                </button>
              </form>
            )}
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
  backLink: {
    display: 'inline-block',
    marginBottom: '16px',
    fontSize: '0.9rem'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '28px',
    flexWrap: 'wrap',
    gap: '16px'
  },
  title: {
    fontSize: '2rem'
  },
  priceContainer: {
    textAlign: 'right'
  },
  priceVal: {
    fontSize: '2.2rem',
    fontWeight: '800',
    color: 'var(--color-primary)'
  },
  priceSub: {
    fontSize: '0.85rem',
    color: 'var(--color-text-muted)'
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '24px',
    alignItems: 'start'
  },
  mainCol: {
    display: 'flex',
    flexDirection: 'column'
  },
  sideCol: {
    position: 'sticky',
    top: '80px'
  },
  detailGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
    gap: '16px',
    marginBottom: '16px'
  },
  label: {
    fontSize: '0.8rem',
    color: 'var(--color-text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px'
  },
  value: {
    fontSize: '1rem',
    fontWeight: '600',
    marginTop: '2px'
  },
  stopsBox: {
    borderTop: '1px solid rgba(148, 137, 121, 0.2)',
    paddingTop: '12px'
  },
  bookingCard: {
    display: 'flex',
    flexDirection: 'column'
  },
  bookingForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px'
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  priceSummary: {
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    padding: '12px',
    borderRadius: 'var(--radius-input)',
    margin: '6px 0'
  },
  successBox: {
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'center',
    padding: '10px 0'
  },
  refBox: {
    fontSize: '1.5rem',
    fontWeight: '800',
    letterSpacing: '2px',
    color: 'var(--color-primary)',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    padding: '12px',
    borderRadius: 'var(--radius-input)',
    border: '1px dashed var(--color-primary)'
  }
};

export default JourneyDetail;
