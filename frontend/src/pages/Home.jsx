/**
 * Standout Public Landing Page & Improved Scheduled Departures
 * Luxury Transit & Freight Platform for South West Nigeria
 * Inspired by global leaders (FlixBus, Trainline, Uber Freight).
 * Utilizes the palette: #41431B, #AEB784, #E3DBBB, #F8F3E1.
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

const Home = () => {
  const { user } = useAuth();
  const [journeys, setJourneys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Search & Filter State
  const [searchParams, setSearchParams] = useState({
    origin: '',
    destination: '',
    date: ''
  });
  const [selectedType, setSelectedType] = useState('all'); // 'all' | 'bus' | 'truck'
  const [activeCorridor, setActiveCorridor] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);

  const terminalMap = {
    Lagos: 'Berger / Ojota Terminal',
    Ibadan: 'Iwo Road / Challenge Hub',
    Abeokuta: 'Kuto Motor Park & Transit Hub',
    Akure: 'Oyemekun Road Central Terminal',
    Osogbo: 'Gbongan Road Transit Interchange',
    'Ado-Ekiti': 'Ajilosun Regional Station'
  };

  const getTerminal = (city) => terminalMap[city] || 'Central Transit Station';

  const getDuration = (origin, destination) => {
    const key = `${origin}-${destination}`.toLowerCase();
    const durations = {
      'lagos-ibadan': '1h 30m',
      'ibadan-lagos': '1h 30m',
      'lagos-abeokuta': '1h 15m',
      'abeokuta-lagos': '1h 15m',
      'ibadan-akure': '2h 45m',
      'akure-ibadan': '2h 45m',
      'ibadan-osogbo': '1h 20m',
      'osogbo-ibadan': '1h 20m'
    };
    return durations[key] || '~2h 00m';
  };

  const corridorData = [
    {
      id: 'lag-ibd',
      origin: 'Lagos',
      destination: 'Ibadan',
      label: 'Lagos ⇄ Ibadan',
      corridorCode: 'SW-CORR-01',
      badge: 'Lagos-Ibadan Express',
      frequency: 'Every 15 Mins',
      type: 'Passenger Buses & Heavy Cargo',
      duration: '~1.5 hrs',
      popular: true
    },
    {
      id: 'lag-abk',
      origin: 'Lagos',
      destination: 'Abeokuta',
      label: 'Lagos ⇄ Abeokuta',
      corridorCode: 'SW-CORR-02',
      badge: 'Ogun Gateway Trunk',
      frequency: 'Hourly Runs',
      type: 'Passenger Buses & Freight',
      duration: '~1 hr 20m',
      popular: true
    },
    {
      id: 'ibd-akr',
      origin: 'Ibadan',
      destination: 'Akure',
      label: 'Ibadan ⇄ Akure',
      corridorCode: 'SW-CORR-03',
      badge: 'Sunshine State Trunk',
      frequency: 'Morning & Evening Runs',
      type: 'Express Buses & Cargo',
      duration: '~2h 45m',
      popular: false
    },
    {
      id: 'ibd-osg',
      origin: 'Ibadan',
      destination: 'Osogbo',
      label: 'Ibadan ⇄ Osogbo',
      corridorCode: 'SW-CORR-04',
      badge: 'Osun Heritage Line',
      frequency: 'High-Frequency Shuttles',
      type: 'Passenger Express',
      duration: '~1h 20m',
      popular: false
    }
  ];

  const fetchJourneys = async (filters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const queryParts = [];
      if (filters.origin) queryParts.push(`origin=${encodeURIComponent(filters.origin)}`);
      if (filters.destination) queryParts.push(`destination=${encodeURIComponent(filters.destination)}`);
      if (filters.date) queryParts.push(`date=${encodeURIComponent(filters.date)}`);

      const queryString = queryParts.length ? `?${queryParts.join('&')}` : '';
      const res = await api.get(`/journeys${queryString}`);
      if (res.data?.success) {
        setJourneys(res.data.data || []);
      }
    } catch (err) {
      setError('Could not load journeys. something went wrong. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJourneys();
  }, []);

  const handleSearchSubmit = (e) => {
    if (e && e.preventDefault) e.preventDefault();
    fetchJourneys(searchParams);
  };

  const handleCorridorSelect = (corridor) => {
    if (activeCorridor === corridor.label) {
      setActiveCorridor(null);
      const cleared = { origin: '', destination: '', date: searchParams.date };
      setSearchParams(cleared);
      fetchJourneys(cleared);
    } else {
      setActiveCorridor(corridor.label);
      const updated = { ...searchParams, origin: corridor.origin, destination: corridor.destination };
      setSearchParams(updated);
      fetchJourneys(updated);
    }
  };

  const handleReset = () => {
    const cleared = { origin: '', destination: '', date: '' };
    setActiveCorridor(null);
    setSearchParams(cleared);
    setSelectedType('all');
    fetchJourneys(cleared);
  };

  const handleSwapRoute = () => {
    setActiveCorridor(null);
    const swapped = {
      ...searchParams,
      origin: searchParams.destination,
      destination: searchParams.origin
    };
    setSearchParams(swapped);
    fetchJourneys(swapped);
  };

  const setQuickDate = (offsetDays) => {
    const target = new Date();
    target.setDate(target.getDate() + offsetDays);
    const dateStr = target.toISOString().split('T')[0];
    const updated = { ...searchParams, date: dateStr };
    setSearchParams(updated);
    fetchJourneys(updated);
  };

  const filteredJourneys = journeys.filter((j) => {
    if (selectedType === 'bus') return j.vehicle?.type === 'bus';
    if (selectedType === 'truck') return j.vehicle?.type === 'truck';
    return true;
  });

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="home-page" style={styles.page}>
      {/* ================= HERO SECTION (STANDOUT PUBLIC WELCOME) ================= */}
      <section className="hero-section" style={styles.heroSection}>
        <div className="hero-container" style={styles.heroContainer}>
          {/* Status Live Indicator Pill */}
          {/* <div className="hero-announcement-pill" style={styles.announcementPill}>
            <span className="live-status-beacon" style={styles.pulseDot}></span>
            <span style={styles.announcementText}>
              <span className="desktop-text">SOUTH WEST NIGERIA INTERCITY TRANSIT &amp; HAULAGE RADAR</span>
              <span className="mobile-text">SW NIGERIA TRANSIT RADAR</span>
            </span>
          </div> */}

          <h1 className="hero-title" style={styles.heroTitle}>
            Book it. Track it. Ride it.
          </h1>

          <p className="hero-subtitle" style={styles.heroSubtitle}>
            <span className="desktop-text">Intercity passenger travel and heavy freight haulage, engineered for South West Nigeria. Direct routes connecting <strong>Lagos, Ibadan, Abeokuta, Akure, and Osogbo</strong> with live 5-second GPS telemetry and 100% Cash-on-Boarding.</span>
            <span className="mobile-text">SW Nigeria transit &amp; freight. <strong>Lagos · Ibadan · Abeokuta · Akure · Osogbo.</strong> 5s GPS. Cash-on-Boarding.</span>
          </p>

          {/* DYNAMIC WELCOME BANNER (GUEST ONBOARDING VS LOGGED-IN CUSTOMER) */}
          {user && user.role === 'customer' ? (
            <div style={styles.customerNoticeBar}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '1.4rem' }}>👋</span>
                <div>
                  <div style={{ fontWeight: 800, color: '#FFFFFF' }}>Welcome back, {user.name}!</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--color-primary-light)' }}>
                    <span className="desktop-text">Your passenger portal is ready. View active boarding passes and live vehicle telemetry.</span>
                    <span className="mobile-text">Your portal is ready. View boarding passes &amp; live GPS.</span>
                  </div>
                </div>
              </div>
              <Link to="/customer" className="btn btn-primary btn-sm" style={{ fontWeight: 800, whiteSpace: 'nowrap' }}>
                Open Customer Dashboard →
              </Link>
            </div>
          ) : !user ? (
            <div style={styles.standoutWelcomeCard}>
              <div style={styles.welcomeCardLeft}>
                <div style={styles.welcomeTag}>✨ NEW VISITOR WELCOME</div>
                <h3 style={styles.welcomeHeading}>No Cards. No Online Banking Hassles. Just Fast Transit.</h3>
                <p style={styles.welcomeText}>
                  <span className="desktop-text">Reserve your bus seat or cargo bay for free in 60 seconds. Receive your <code>RL-XXXXXX</code> pass and simply pay cash directly to the driver upon boarding.</span>
                  <span className="mobile-text">Reserve in 60 sec. Get your <code>RL-XXXXXX</code> pass. Pay cash to driver on boarding.</span>
                </p>
              </div>

              <div style={styles.welcomeCardRight}>
                <Link to="/register" className="btn btn-primary" style={styles.heroPrimaryBtn}>
                  Create Free Account
                </Link>
                <Link to="/login" className="btn btn-secondary" style={styles.heroSecondaryBtn}>
                  Sign In to Account
                </Link>
              </div>
            </div>
          ) : null}

          {/* ================= NETWORK AT-A-GLANCE METRIC STRIP ================= */}
          <div style={styles.metricStrip}>
            <div style={styles.metricItem}>
              <div style={styles.metricIcon}>⏱️</div>
              <div>
                <strong style={styles.metricValue}>15 - 30 Mins</strong>
                <span style={styles.metricLabel}>Peak Corridor Frequency</span>
              </div>
            </div>

            <div style={styles.metricItem}>
              <div style={styles.metricIcon}>📡</div>
              <div>
                <strong style={styles.metricValue}>5-Second GPS</strong>
                <span style={styles.metricLabel}>Real-Time Telemetry Map</span>
              </div>
            </div>

            <div style={styles.metricItem}>
              <div style={styles.metricIcon}>💵</div>
              <div>
                <strong style={styles.metricValue}>₦0 Surcharge</strong>
                <span style={styles.metricLabel}>100% Cash on Boarding</span>
              </div>
            </div>

            <div style={styles.metricItem}>
              <div style={styles.metricIcon}>🛡️</div>
              <div>
                <strong style={styles.metricValue}>Verified Fleets</strong>
                <span style={styles.metricLabel}>Zero Motor Park Touts</span>
              </div>
            </div>
          </div>

          {/* ================= INTERACTIVE ROUTE DISPATCH DECK ================= */}
          <div className="dispatch-command-deck" style={styles.dispatchDeck}>
            {/* Control Bar: Fleet Type Filters */}
            <div className="deck-control-bar" style={styles.deckControlBar}>
              <div className="fleet-pill-group" style={styles.fleetPillGroup}>
                <button
                  type="button"
                  onClick={() => setSelectedType('all')}
                  className={`fleet-selector-pill ${selectedType === 'all' ? 'active' : ''}`}
                >
                  <span className="pill-dot"></span> All Fleets ({journeys.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedType('bus')}
                  className={`fleet-selector-pill ${selectedType === 'bus' ? 'active' : ''}`}
                >
                  🚌 Passenger Buses ({journeys.filter((j) => j.vehicle?.type === 'bus').length})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedType('truck')}
                  className={`fleet-selector-pill ${selectedType === 'truck' ? 'active' : ''}`}
                >
                  🚚 Cargo Freight ({journeys.filter((j) => j.vehicle?.type === 'truck').length})
                </button>
              </div>

              {(searchParams.origin || searchParams.destination || searchParams.date || selectedType !== 'all' || activeCorridor) && (
                <button type="button" onClick={handleReset} className="deck-reset-btn" title="Clear all active filters">
                  ✕ Reset Selection
                </button>
              )}
            </div>

            {/* Fast Dispatch Corridors Selector */}
            <div className="corridor-tiles-header" style={styles.corridorHeader}>
              <span className="corridor-label-title" style={{ fontWeight: 800 }}>⚡ 1-CLICK FAST CORRIDORS (TAP TO FILTER DEPARTURES)</span>
              <span className="corridor-label-hint">Live 5-second GPS telemetry enabled</span>
            </div>

            <div className="corridor-tiles-grid" style={styles.corridorGrid}>
              {corridorData.map((c) => {
                const isSelected = activeCorridor === c.label;
                return (
                  <div
                    key={c.id}
                    onClick={() => handleCorridorSelect(c)}
                    className={`corridor-tile-card ${isSelected ? 'active' : ''}`}
                    role="button"
                    tabIndex={0}
                    style={{
                      ...styles.corridorCard,
                      ...(isSelected ? styles.corridorCardActive : {})
                    }}
                  >
                    <div style={styles.corridorCardTop}>
                      <span className="badge badge-secondary" style={{ fontSize: '0.75rem' }}>{c.badge}</span>
                      <span style={styles.telemetryTag}>
                        <span style={styles.greenDot}>●</span> 5s GPS
                      </span>
                    </div>

                    <div style={styles.corridorRoute}>
                      <span style={styles.corridorCity}>{c.origin}</span>
                      <span style={styles.corridorArrow}>⇄</span>
                      <span style={styles.corridorCity}>{c.destination}</span>
                    </div>

                    <div style={styles.corridorMetaRow}>
                      <span style={styles.corridorFreq}>{c.frequency}</span>
                      <span style={styles.corridorDuration}>⏱️ {c.duration}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Search Input Bar */}
            <div className="deck-search-bar" style={styles.deckSearchBar}>
              <form onSubmit={handleSearchSubmit} className="deck-search-form" style={styles.searchForm}>
                {/* Origin */}
                <div className="deck-input-block" style={styles.inputBlock}>
                  <span className="deck-input-icon">📍</span>
                  <input
                    type="text"
                    value={searchParams.origin}
                    onChange={(e) => setSearchParams({ ...searchParams, origin: e.target.value })}
                    placeholder="Origin (e.g. Lagos, Ibadan)"
                    className="deck-input"
                  />
                </div>

                {/* Swap Button */}
                <button
                  type="button"
                  onClick={handleSwapRoute}
                  className="deck-swap-icon-btn"
                  title="Swap Origin and Destination"
                >
                  ⇄
                </button>

                {/* Destination */}
                <div className="deck-input-block" style={styles.inputBlock}>
                  <span className="deck-input-icon">🏁</span>
                  <input
                    type="text"
                    value={searchParams.destination}
                    onChange={(e) => setSearchParams({ ...searchParams, destination: e.target.value })}
                    placeholder="Destination (e.g. Abeokuta, Akure)"
                    className="deck-input"
                  />
                </div>

                {/* Date Picker */}
                <div className="deck-input-block date-block" style={styles.inputBlock}>
                  <span className="deck-input-icon">📅</span>
                  <input
                    type="date"
                    value={searchParams.date}
                    onChange={(e) => setSearchParams({ ...searchParams, date: e.target.value })}
                    className="deck-input date-picker"
                  />
                  <div className="deck-date-chips" style={{ display: 'flex', gap: '4px' }}>
                    <button type="button" onClick={() => setQuickDate(0)} className="deck-chip">
                      Today
                    </button>
                    <button type="button" onClick={() => setQuickDate(1)} className="deck-chip">
                      Tomorrow
                    </button>
                  </div>
                </div>

                {/* Submit Search */}
                <button type="submit" className="deck-submit-btn" style={styles.searchBtn}>
                  🔍 Find Departures
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* ================= IMPROVED SCHEDULED DEPARTURES CARDS ================= */}
      <section id="departures" className="departures-section" style={styles.listSection}>
        <div className="departures-list-header" style={styles.listHeader}>
          <div>
            <div style={styles.sectionPill}>
              <span>⚡ LIVE SCHEDULED RUNS</span>
            </div>
            <h2 style={styles.sectionHeading}>
              {activeCorridor ? `Scheduled Departures for ${activeCorridor}` : 'Available Scheduled Departures'}
            </h2>
            <p className="text-muted" style={{ margin: '6px 0 0 0', fontSize: '0.95rem' }}>
              <span className="desktop-text">Showing {filteredJourneys.length} live runs across Lagos, Oyo, Ogun, Osun, and Ondo states</span>
              <span className="mobile-text">{filteredJourneys.length} live runs — SW Nigeria</span>
            </p>
          </div>

          <div className="departures-filter-strip" style={styles.filterPillsStrip}>
            <button
              onClick={() => setSelectedType('all')}
              style={{
                ...styles.typeFilterBtn,
                ...(selectedType === 'all' ? styles.typeFilterBtnActive : {})
              }}
            >
              All Runs ({journeys.length})
            </button>
            <button
              onClick={() => setSelectedType('bus')}
              style={{
                ...styles.typeFilterBtn,
                ...(selectedType === 'bus' ? styles.typeFilterBtnActive : {})
              }}
            >
              🚌 Passenger ({journeys.filter((j) => j.vehicle?.type === 'bus').length})
            </button>
            <button
              onClick={() => setSelectedType('truck')}
              style={{
                ...styles.typeFilterBtn,
                ...(selectedType === 'truck' ? styles.typeFilterBtnActive : {})
              }}
            >
              🚚 Heavy Cargo ({journeys.filter((j) => j.vehicle?.type === 'truck').length})
            </button>
          </div>
        </div>

        {/* Loading Spinner */}
        {loading && (
          <div className="spinner-container" style={{ padding: '60px 0' }}>
            <div className="spinner"></div>
            <p className="text-muted" style={{ marginTop: '14px' }}>Querying live South West departure schedules...</p>
          </div>
        )}

        {/* Error Alert */}
        {error && (
          <div className="alert alert-danger" style={{ marginBottom: '24px' }}>
            {error}
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && filteredJourneys.length === 0 && (
          <div className="card" style={styles.emptyCard}>
            <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🛰️</div>
            <h3>No Scheduled Runs Found</h3>
          <p className="text-muted" style={{ maxWidth: '480px', margin: '0 auto 20px auto' }}>
              <span className="desktop-text">We couldn't find any trips for this corridor or date. Try selecting another route or clearing your search filters.</span>
              <span className="mobile-text">No trips found. Try another route or clear filters.</span>
            </p>
            <button onClick={handleReset} className="btn btn-primary" style={{ display: 'inline-flex' }}>
              Show All Available Journeys
            </button>
          </div>
        )}

        {/* IMPROVED DEPARTURE CARDS GRID */}
        <div className="departures-grid" style={styles.grid}>
          {filteredJourneys.map((journey) => {
            const isTruck = journey.vehicle?.type === 'truck';
            const departure = new Date(journey.departureTime);
            const totalCapacity = journey.vehicle?.capacity || 1;
            const seatsLeft = journey.seatsLeft ?? totalCapacity;
            const isSoldOut = !isTruck && seatsLeft <= 0;
            const percentAvailable = isTruck ? 100 : Math.round((seatsLeft / totalCapacity) * 100);
            const estDuration = getDuration(journey.origin, journey.destination);

            return (
              <div key={journey._id} className="card departure-pass-card" style={styles.improvedCard}>
                {/* 1. CARD TOP STATUS & FLEET BAR */}
                <div className="card-header-strip" style={styles.cardHeaderStrip}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <span className="badge badge-secondary" style={styles.vehiclePill}>
                      {isTruck ? '🚚 Heavy Freight Cargo' : '🚌 Luxury AC Coach'}
                    </span>
                    <span
                      style={{
                        ...styles.liveStatusPill,
                        backgroundColor:
                          journey.status === 'in_transit'
                            ? 'rgba(74, 222, 128, 0.15)'
                            : journey.status === 'completed'
                            ? 'rgba(156, 163, 175, 0.15)'
                            : journey.status === 'cancelled'
                            ? 'rgba(239, 68, 68, 0.15)'
                            : 'rgba(174, 183, 132, 0.15)',
                        color:
                          journey.status === 'in_transit'
                            ? '#4ade80'
                            : journey.status === 'completed'
                            ? '#9ca3af'
                            : journey.status === 'cancelled'
                            ? '#ef4444'
                            : 'var(--color-primary-light)',
                        border: `1px solid ${
                          journey.status === 'in_transit'
                            ? '#4ade80'
                            : journey.status === 'completed'
                            ? '#9ca3af'
                            : journey.status === 'cancelled'
                            ? '#ef4444'
                            : 'rgba(174, 183, 132, 0.3)'
                        }`
                      }}
                    >
                      {journey.status === 'in_transit'
                        ? '● Live En Route (5s GPS)'
                        : journey.status === 'completed'
                        ? '✓ Arrived & Completed'
                        : journey.status === 'cancelled'
                        ? '✕ Cancelled'
                        : '⏱️ Scheduled Departure'}
                    </span>
                  </div>

                  <div style={styles.plateBadge}>
                    <span style={styles.plateLabel}>UNIT</span>
                    <strong style={styles.plateText}>{journey.vehicle?.plateNumber || 'ASSIGNED'}</strong>
                  </div>
                </div>

                {/* 2. VISUAL ROUTE TIMELINE & TERMINALS */}
                <div className="timeline-box" style={styles.timelineBox}>
                  <div className="timeline-row" style={styles.timelineRow}>
                    {/* Origin */}
                    <div className="timeline-stop timeline-origin" style={styles.timelineStop}>
                      <span style={styles.departureHour}>
                        {departure.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <strong style={styles.cityTitle}>{journey.origin}</strong>
                      <span style={styles.terminalSubtitle}>{getTerminal(journey.origin)}</span>
                    </div>

                    {/* Central Route Line with Duration */}
                    <div className="transit-center" style={styles.transitCenter}>
                      <span style={styles.durationPill}>⏱️ {estDuration}</span>
                      <div className="transit-line-wrapper" style={styles.transitLineWrapper}>
                        <div style={styles.transitDotStart}></div>
                        <div style={styles.transitLineDashed}></div>
                        <span style={styles.transitVehicleSymbol}>{isTruck ? '🚚' : '🚌'}</span>
                        <div style={styles.transitLineDashed}></div>
                        <div style={styles.transitDotEnd}></div>
                      </div>
                      <span style={styles.directLabel}>
                        {journey.stops?.length > 0 ? `${journey.stops.length} stop(s)` : 'Direct Highway Route'}
                      </span>
                    </div>

                    {/* Destination */}
                    <div className="timeline-stop timeline-dest" style={{ ...styles.timelineStop, alignItems: 'flex-end', textAlign: 'right' }}>
                      <span style={styles.departureDate}>
                        {departure.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                      </span>
                      <strong style={styles.cityTitle}>{journey.destination}</strong>
                      <span style={styles.terminalSubtitle}>{getTerminal(journey.destination)}</span>
                    </div>
                  </div>

                  {/* Route Stops Ribbon */}
                  {journey.stops && journey.stops.length > 0 && (
                    <div className="stops-ribbon" style={styles.stopsRibbon}>
                      <span style={styles.stopsLabel}>En Route Stops:</span>
                      <span style={styles.stopsList}>{journey.stops.join(' • ')}</span>
                    </div>
                  )}
                </div>

                {/* 3. AMENITIES & FLEET SPECIFICATIONS */}
                <div className="perks-row" style={styles.perksRow}>
                  {!isTruck ? (
                    <>
                      <span style={styles.perkChip}>❄️ Air Conditioned</span>
                      <span style={styles.perkChip}>🔌 USB Charging</span>
                      <span style={styles.perkChip}>🧳 20kg Bag Free</span>
                    </>
                  ) : (
                    <>
                      <span style={styles.perkChip}>📦 Dry Box Cargo</span>
                      <span style={styles.perkChip}>⚖️ Pallet & Bulk Loading</span>
                      <span style={styles.perkChip}>🛡️ Enclosed Security</span>
                    </>
                  )}
                  {journey.driver?.name && (
                    <span style={styles.perkChip}>👨‍✈️ Capt. {journey.driver.name}</span>
                  )}
                </div>

                {/* 4. CAPACITY PROGRESS METER */}
                <div className="capacity-wrapper" style={styles.capacityWrapper}>
                  <div style={styles.capacityMeta}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                      {isTruck ? 'Payload Capacity' : 'Seat Availability'}
                    </span>
                    {isTruck ? (
                      <strong style={{ color: 'var(--color-accent)', fontSize: '0.85rem' }}>
                        {journey.vehicle?.capacity?.toLocaleString() || '5,000'} kg Max Payload
                      </strong>
                    ) : (
                      <strong
                        style={{
                          fontSize: '0.85rem',
                          color: isSoldOut ? 'var(--color-danger)' : seatsLeft <= 3 ? 'var(--color-warning)' : 'var(--color-success)'
                        }}
                      >
                        {isSoldOut ? 'Sold Out' : `${seatsLeft} of ${totalCapacity} seats remaining`}
                      </strong>
                    )}
                  </div>

                  {!isTruck && (
                    <div style={styles.capacityTrack}>
                      <div
                        style={{
                          ...styles.capacityBarFill,
                          width: `${percentAvailable}%`,
                          backgroundColor: isSoldOut ? 'var(--color-danger)' : seatsLeft <= 3 ? '#e2ba64' : '#8dbd74'
                        }}
                      />
                    </div>
                  )}
                </div>

                {/* 5. PRICING & CALL-TO-ACTION */}
                <div className="card-footer" style={styles.cardFooter}>
                  <div className="price-container" style={styles.priceContainer}>
                    <span style={styles.priceLabel}>FARED DUE (CASH ON BOARDING)</span>
                    <div style={styles.priceNumber}>
                      ₦{journey.price?.toLocaleString()}
                      <span style={styles.perUnitText}>{isTruck ? ' / full freight' : ' / seat'}</span>
                    </div>
                    <span style={styles.zeroCardGuarantee}>✓ Zero card required • Pay upon boarding</span>
                  </div>

                  <div className="card-action-buttons" style={styles.cardActionButtons}>
                    <Link
                      to={`/journeys/${journey._id}`}
                      className={`btn ${
                        journey.status === 'in_transit' ||
                        journey.status === 'completed' ||
                        journey.status === 'cancelled' ||
                        isSoldOut
                          ? 'btn-secondary'
                          : 'btn-primary'
                      }`}
                      style={styles.bookBtn}
                    >
                      {journey.status === 'in_transit'
                        ? 'In Transit • Details'
                        : journey.status === 'completed'
                        ? 'Completed'
                        : journey.status === 'cancelled'
                        ? 'Cancelled'
                        : isSoldOut
                        ? 'Sold Out'
                        : 'Reserve & Ride →'}
                    </Link>

                    {journey.status === 'in_transit' && (
                      <Link
                        to={`/track/${journey._id}`}
                        className="btn btn-secondary"
                        style={styles.trackShortcutBtn}
                        title="Open real-time 5s GPS tracking map"
                      >
                        📍 Live GPS
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= WHY RIDELINE OUTPERFORMS TRADITIONAL MOTOR PARKS ================= */}
      <section style={styles.comparisonSection}>
        <div style={styles.sectionHeader}>
          <div style={styles.sectionPill}>
            <span>🛡️ THE RIDELINE ADVANTAGE</span>
          </div>
          <h2 style={styles.sectionHeading}>Why Choose Rideline Over Traditional Motor Parks?</h2>
          <p className="text-muted" style={styles.sectionSubText}>
            <span className="desktop-text">We've eliminated tout harassment, endless waiting for vehicles to fill up, and cash disputes.</span>
            <span className="mobile-text">No touts. No waiting. Fixed fares.</span>
          </p>
        </div>

        <div style={styles.comparisonGrid}>
          <div className="card" style={styles.comparisonCardWarning}>
            <div style={styles.comparisonHeaderBad}>❌ Traditional Motor Parks & Shuttles</div>
            <ul style={styles.comparisonList}>
              <li>⚠️ <strong>Unpredictable Delays:</strong> Vehicles sit for 1–3 hours until every single seat is sold.</li>
              <li>⚠️ <strong>Aggressive Touts:</strong> Harassment by park agberos demanding illegal handling fees.</li>
              <li>⚠️ <strong>Zero Live Tracking:</strong> Family members have no way to know where you are on the expressway.</li>
              <li>⚠️ <strong>Unverified Fleets:</strong> Poorly maintained buses with zero mechanical accountability.</li>
              <li>⚠️ <strong>Cash Disputes:</strong> Fares arbitrarily inflated based on rain, fuel, or driver mood.</li>
            </ul>
          </div>

          <div className="card" style={styles.comparisonCardGood}>
            <div style={styles.comparisonHeaderGood}>✅ The Rideline Standard</div>
            <ul style={styles.comparisonList}>
              <li>✨ <strong>Guaranteed Departures:</strong> Vehicles depart on time, regardless of passenger headcount.</li>
              <li>✨ <strong>Zero Park Agberos:</strong> Board peacefully at certified clean transit hubs.</li>
              <li>✨ <strong>5-Second Satellite Radar:</strong> Share live OpenStreetMap telemetry with family or customers.</li>
              <li>✨ <strong>Verified Vehicles & Drivers:</strong> Vetted professional drivers and certified fleet maintenance.</li>
              <li>✨ <strong>Fixed Transparent Fares:</strong> Clear prices in Naira (`₦`) with zero surprise surcharges.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ================= HOW RIDELINE WORKS (3 SIMPLE STEPS) ================= */}
      <section style={styles.howItWorksSection}>
        <div style={styles.sectionHeader}>
          <div style={styles.sectionPill}>
            <span>⚡ EFFORTLESS 3-STEP PROCESS</span>
          </div>
          <h2 style={styles.sectionHeading}>How Rideline Works</h2>
          <p className="text-muted" style={styles.sectionSubText}>
            <span className="desktop-text">Zero debit cards or banking tokens needed. Reserve in 60 seconds and pay cash at the vehicle door.</span>
            <span className="mobile-text">No card needed. Reserve in 60s. Pay cash at the door.</span>
          </p>
        </div>

        <div style={styles.stepsGrid}>
          <div className="card" style={styles.stepCard}>
            <div style={styles.stepNumber}>01</div>
            <div style={styles.stepIcon}>🔍</div>
            <h3 style={styles.stepTitle}>Select Your Route</h3>
            <p className="text-muted" style={styles.stepDesc}>
              <span className="desktop-text">Pick your origin and destination across Lagos, Ibadan, Abeokuta, Akure, or Osogbo. Choose passenger seats or freight cargo space.</span>
              <span className="mobile-text">Pick origin &amp; destination. Passenger or freight.</span>
            </p>
          </div>

          <div className="card" style={styles.stepCard}>
            <div style={styles.stepNumber}>02</div>
            <div style={styles.stepIcon}>🎟️</div>
            <h3 style={styles.stepTitle}>Get Instant Boarding Pass</h3>
            <p className="text-muted" style={styles.stepDesc}>
              <span className="desktop-text">Receive your <code>RL-XXXXXX</code> cryptographic confirmation. No payment needed now — pay exact cash in Naira to the driver upon boarding.</span>
              <span className="mobile-text">Get your <code>RL-XXXXXX</code> pass. Pay cash in Naira on boarding.</span>
            </p>
          </div>

          <div className="card" style={styles.stepCard}>
            <div style={styles.stepNumber}>03</div>
            <div style={styles.stepIcon}>📡</div>
            <h3 style={styles.stepTitle}>Track Live & Ride</h3>
            <p className="text-muted" style={styles.stepDesc}>
              <span className="desktop-text">Watch your vehicle broadcast GPS telemetry every 5 seconds on the live map. Board peacefully and arrive safely at your destination.</span>
              <span className="mobile-text">Watch live GPS every 5s. Board &amp; arrive safely.</span>
            </p>
          </div>
        </div>
      </section>

      {/* ================= LIVE GPS SPOTLIGHT ================= */}
      <section style={styles.spotlightSection}>
        <div className="card" style={styles.spotlightCard}>
          <div style={styles.spotlightContent}>
            <div style={styles.sectionPill}>
              <span>📡 REAL-TIME TELEMETRY ENGINE</span>
            </div>
            <h2 style={{ fontSize: '2.2rem', margin: '14px 0 12px 0', color: 'var(--color-primary)' }}>
              Live OpenStreetMap GPS Tracking
            </h2>
            <p style={{ color: 'var(--color-text)', marginBottom: '24px', lineHeight: 1.65 }}>
              <span className="desktop-text">Every active bus and freight truck broadcasts precise satellite coordinates directly to our telemetry engine every 5 seconds. View vehicle speed, route checkpoints, and estimated time of arrival with zero page refreshes.</span>
              <span className="mobile-text">Every vehicle sends GPS coordinates every 5 seconds. View speed, checkpoints, and ETA — no page reloads.</span>
            </p>

            <div style={styles.spotlightFeatures}>
              <div style={styles.spotFeatureItem}>
                <span style={{ color: 'var(--color-success)', fontWeight: 'bold', fontSize: '1.2rem' }}>✓</span>
                <span>Automatic 5-second polling updates without reloading your screen</span>
              </div>
              <div style={styles.spotFeatureItem}>
                <span style={{ color: 'var(--color-success)', fontWeight: 'bold', fontSize: '1.2rem' }}>✓</span>
                <span>OpenStreetMap dark mode with olive and linen route polyline rendering</span>
              </div>
              <div style={styles.spotFeatureItem}>
                <span style={{ color: 'var(--color-success)', fontWeight: 'bold', fontSize: '1.2rem' }}>✓</span>
                <span>Shareable tracking links for family members, logistics teams, and consignees</span>
              </div>
            </div>

            <div style={{ marginTop: '28px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary" style={{ padding: '12px 24px', fontWeight: 700 }}>
                Start Riding with Rideline
              </Link>
              <a href="#departures" className="btn btn-secondary" style={{ padding: '12px 20px', fontWeight: 600 }}>
                Explore Departures
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FREQUENTLY ASKED QUESTIONS ================= */}
      <section style={styles.faqSection}>
        <div style={styles.sectionHeader}>
          <div style={styles.sectionPill}>
            <span>💬 FREQUENTLY ASKED QUESTIONS</span>
          </div>
          <h2 style={styles.sectionHeading}>Got Questions? We Have Answers.</h2>
          <p className="text-muted" style={styles.sectionSubText}>
            Everything you need to know about booking, payments, tracking, and luggage.
          </p>
        </div>

        <div style={styles.faqAccordion}>
          {[
            {
              q: 'Do I need a credit card or debit card to book with Rideline?',
              a: 'No! All Rideline reservations operate on 100% Cash-on-Boarding. You reserve your seat or cargo space online for free, receive your RL-XXXXXX pass, and pay via transfer or cash to the directly to the driver at the vehicle door.'
            },
            {
              q: 'How does the live 5-second GPS tracking work?',
              a: 'Every Rideline vehicle is equipped with a dedicated telemetry beacon that streams its latitude and longitude coordinates every 5 seconds to our Leaflet OpenStreetMap server. You can watch your vehicle move smoothly in real time.'
            },
            {
              q: 'Can I send heavy cargo or commercial freight?',
              a: 'Yes! Select the "Cargo Freight" tab on our dispatch deck to view scheduled haulage trucks. You can ship agricultural produce, FMCG goods, machinery, or boxed cargo across all South West states.'
            },
            {
              q: 'Where are the terminals located in Lagos, Ibadan, and Abeokuta?',
              a: 'Our primary departure hubs are located at Berger/Ojota in Lagos, Iwo Road Interchange and Challenge in Ibadan, and Kuto Motor Park in Abeokuta. Each scheduled departure card lists the exact terminal.'
            },
            {
              q: 'Can I cancel my booking if my plans change?',
              a: 'Yes. You can cancel your reservation anytime from your dashboard free of charge before vehicle departure.'
            }
          ].map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={idx} className="card" style={styles.faqCard}>
                <div
                  onClick={() => toggleFaq(idx)}
                  style={styles.faqQuestionRow}
                  role="button"
                  tabIndex={0}
                  aria-expanded={isOpen}
                >
                  <strong style={styles.faqQuestionText}>{item.q}</strong>
                  <span
                    style={{
                      ...styles.faqPlusIcon,
                      transform: isOpen ? 'rotate(45deg)' : 'rotate(0deg)',
                      backgroundColor: isOpen ? 'var(--color-primary)' : 'rgba(174, 183, 132, 0.18)',
                      color: isOpen ? 'var(--color-text-on-primary)' : 'var(--color-primary)'
                    }}
                    title={isOpen ? 'Collapse answer' : 'Expand answer'}
                  >
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                  </span>
                </div>
                <div
                  style={{
                    ...styles.faqAnswerWrapper,
                    maxHeight: isOpen ? '300px' : '0px',
                    opacity: isOpen ? 1 : 0,
                    paddingTop: isOpen ? '14px' : '0px',
                    paddingBottom: isOpen ? '18px' : '0px',
                    borderTop: isOpen ? '1px solid rgba(174, 183, 132, 0.15)' : '1px solid transparent'
                  }}
                >
                  <p style={{ margin: 0, color: 'var(--color-surface-soft)', lineHeight: 1.65 }}>{item.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ================= FINAL CALL TO ACTION ================= */}
      <section style={styles.ctaSection}>
        <div style={styles.ctaCard}>
          <h2 style={styles.ctaTitle}>Ready for Seamless South West Travel?</h2>
          <p style={styles.ctaSubtitle}>
            <span className="desktop-text">Join thousands of daily commuters and freight shippers. Zero card risk, guaranteed departures, and live GPS tracking.</span>
            <span className="mobile-text">Zero card risk. Guaranteed departures. Live GPS.</span>
          </p>
          <div style={styles.ctaButtons}>
            <Link to="/register" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: '1.05rem', fontWeight: 800 }}>
              Create Your Free Account
            </Link>
            <Link to="/login" className="btn btn-secondary" style={{ padding: '14px 28px', fontSize: '1.05rem', fontWeight: 700 }}>
              Passenger Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

const styles = {
  page: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    backgroundColor: 'var(--color-bg)'
  },
  heroSection: {
    padding: '48px 20px 40px 20px',
    background: 'radial-gradient(ellipse at 50% -20%, rgba(174, 183, 132, 0.18) 0%, rgba(28, 30, 11, 0.98) 75%)',
    borderBottom: '1px solid var(--color-border-subtle)'
  },
  heroContainer: {
    maxWidth: '1200px',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center'
  },
  announcementPill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: 'rgba(65, 67, 27, 0.85)',
    border: '1px solid rgba(174, 183, 132, 0.35)',
    padding: '6px 14px',
    borderRadius: '4px',
    marginBottom: '18px'
  },
  pulseDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#4ade80',
    display: 'inline-block',
    boxShadow: '0 0 10px #4ade80'
  },
  announcementText: {
    fontSize: '0.75rem',
    fontWeight: 800,
    letterSpacing: '0.06em',
    color: 'var(--color-primary-light)'
  },
  heroTitle: {
    fontSize: 'clamp(2.2rem, 4.5vw, 3.6rem)',
    fontWeight: 900,
    color: 'var(--color-primary)',
    lineHeight: 1.18,
    maxWidth: '960px',
    margin: '0 auto 16px auto',
    letterSpacing: '-0.03em'
  },
  heroHighlight: {
    background: 'linear-gradient(135deg, #F8F3E1 20%, #AEB784 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent'
  },
  heroSubtitle: {
    fontSize: 'clamp(1rem, 1.8vw, 1.2rem)',
    color: 'var(--color-text-muted)',
    maxWidth: '820px',
    margin: '0 auto 28px auto',
    lineHeight: 1.6
  },
  customerNoticeBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '16px',
    width: '100%',
    maxWidth: '980px',
    backgroundColor: 'rgba(65, 67, 27, 0.95)',
    border: '2px solid var(--color-primary-light)',
    borderRadius: '6px',
    padding: '16px 24px',
    margin: '0 auto 28px auto',
    textAlign: 'left',
    boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
  },
  standoutWelcomeCard: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '24px',
    width: '100%',
    maxWidth: '980px',
    background: 'linear-gradient(135deg, rgba(65, 67, 27, 0.9) 0%, rgba(30, 32, 12, 0.95) 100%)',
    border: '1px solid rgba(174, 183, 132, 0.4)',
    borderRadius: '6px',
    padding: '24px 28px',
    margin: '0 auto 28px auto',
    textAlign: 'left',
    boxShadow: '0 12px 32px rgba(0,0,0,0.35)'
  },
  welcomeCardLeft: {
    flex: '1 1 500px',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  welcomeTag: {
    fontSize: '0.72rem',
    fontWeight: 800,
    letterSpacing: '0.08em',
    color: 'var(--color-primary-light)'
  },
  welcomeHeading: {
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#FFFFFF',
    margin: 0
  },
  welcomeText: {
    fontSize: '0.9rem',
    color: 'var(--color-surface-soft)',
    lineHeight: 1.5,
    margin: 0
  },
  welcomeCardRight: {
    display: 'flex',
    gap: '12px',
    flexWrap: 'wrap'
  },
  heroPrimaryBtn: {
    padding: '12px 24px',
    fontWeight: 800,
    fontSize: '0.95rem'
  },
  heroSecondaryBtn: {
    padding: '12px 20px',
    fontWeight: 700,
    fontSize: '0.95rem'
  },
  metricStrip: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '14px',
    width: '100%',
    maxWidth: '980px',
    marginBottom: '28px'
  },
  metricItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    backgroundColor: 'rgba(28, 30, 11, 0.65)',
    border: '1px solid rgba(174, 183, 132, 0.2)',
    borderRadius: '4px',
    padding: '12px 16px',
    textAlign: 'left'
  },
  metricIcon: {
    fontSize: '1.6rem'
  },
  metricValue: {
    display: 'block',
    fontSize: '1.05rem',
    fontWeight: 800,
    color: 'var(--color-primary)'
  },
  metricLabel: {
    display: 'block',
    fontSize: '0.75rem',
    color: 'var(--color-text-muted)'
  },
  dispatchDeck: {
    width: '100%',
    maxWidth: '1020px',
    backgroundColor: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: '6px',
    overflow: 'hidden',
    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)',
    textAlign: 'left'
  },
  deckControlBar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '14px 20px',
    borderBottom: '1px solid var(--color-border-subtle)',
    flexWrap: 'wrap',
    gap: '10px'
  },
  fleetPillGroup: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap'
  },
  corridorHeader: {
    padding: '16px 20px 10px 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '8px'
  },
  corridorGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '12px',
    padding: '0 20px 16px 20px'
  },
  corridorCard: {
    backgroundColor: 'rgba(28, 30, 11, 0.6)',
    border: '1px solid rgba(174, 183, 132, 0.25)',
    borderRadius: '6px',
    padding: '14px 16px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px'
  },
  corridorCardActive: {
    backgroundColor: 'rgba(65, 67, 27, 0.95)',
    borderColor: 'var(--color-primary)',
    boxShadow: '0 4px 16px rgba(248, 243, 225, 0.15)'
  },
  corridorCardTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  telemetryTag: {
    fontSize: '0.72rem',
    color: '#4ade80',
    fontWeight: 700,
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px'
  },
  greenDot: {
    fontSize: '0.8rem'
  },
  corridorRoute: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    margin: '2px 0'
  },
  corridorCity: {
    fontSize: '1.15rem',
    fontWeight: 800,
    color: 'var(--color-primary)'
  },
  corridorArrow: {
    color: 'var(--color-primary-light)',
    fontSize: '1rem'
  },
  corridorMetaRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: '0.78rem',
    color: 'var(--color-text-muted)',
    borderTop: '1px solid rgba(174, 183, 132, 0.15)',
    paddingTop: '6px'
  },
  corridorFreq: {
    color: 'var(--color-primary-light)'
  },
  corridorDuration: {
    fontWeight: 600
  },
  deckSearchBar: {
    padding: '16px 20px 20px 20px',
    borderTop: '1px solid rgba(174, 183, 132, 0.2)',
    backgroundColor: 'rgba(18, 20, 8, 0.7)'
  },
  searchForm: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flexWrap: 'wrap'
  },
  inputBlock: {
    flex: '1 1 180px',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    backgroundColor: '#181a07',
    border: '1px solid rgba(174, 183, 132, 0.35)',
    borderRadius: '4px',
    padding: '8px 14px'
  },
  searchBtn: {
    minHeight: '44px',
    padding: '0 24px',
    fontWeight: 800,
    borderRadius: '4px'
  },

  /* ================= LIST & IMPROVED DEPARTURE CARDS ================= */
  listSection: {
    maxWidth: '1200px',
    margin: '48px auto',
    padding: '0 20px',
    width: '100%'
  },
  listHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: '28px',
    flexWrap: 'wrap',
    gap: '16px'
  },
  sectionPill: {
    display: 'inline-flex',
    alignItems: 'center',
    backgroundColor: 'rgba(174, 183, 132, 0.15)',
    border: '1px solid rgba(174, 183, 132, 0.3)',
    color: 'var(--color-primary-light)',
    padding: '4px 12px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: 800,
    letterSpacing: '0.06em',
    marginBottom: '8px'
  },
  sectionHeading: {
    fontSize: '2rem',
    fontWeight: 800,
    color: 'var(--color-primary)',
    margin: 0
  },
  filterPillsStrip: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap'
  },
  typeFilterBtn: {
    padding: '8px 16px',
    borderRadius: '4px',
    border: '1px solid var(--color-border-subtle)',
    backgroundColor: 'var(--color-surface)',
    color: 'var(--color-text)',
    fontSize: '0.85rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease'
  },
  typeFilterBtnActive: {
    backgroundColor: 'var(--color-primary)',
    color: 'var(--color-text-on-primary)',
    borderColor: 'var(--color-primary)'
  },
  emptyCard: {
    textAlign: 'center',
    padding: '60px 20px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 340px), 1fr))',
    gap: '24px'
  },

  /* Upgraded Departure Card */
  improvedCard: {
    backgroundColor: 'var(--color-surface)',
    border: '1px solid rgba(174, 183, 132, 0.3)',
    borderRadius: '6px',
    padding: '22px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease'
  },
  cardHeaderStrip: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '8px'
  },
  vehiclePill: {
    fontSize: '0.8rem',
    fontWeight: 700
  },
  liveStatusPill: {
    fontSize: '0.72rem',
    fontWeight: 700,
    padding: '3px 8px',
    borderRadius: '4px'
  },
  plateBadge: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-end'
  },
  plateLabel: {
    fontSize: '0.65rem',
    color: 'var(--color-text-muted)',
    letterSpacing: '0.05em'
  },
  plateText: {
    fontSize: '0.85rem',
    fontFamily: 'monospace',
    color: 'var(--color-primary)'
  },
  timelineBox: {
    backgroundColor: 'rgba(28, 30, 11, 0.55)',
    border: '1px solid rgba(174, 183, 132, 0.2)',
    borderRadius: '4px',
    padding: '16px'
  },
  timelineRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px'
  },
  timelineStop: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
    flex: '1 1 90px',
    minWidth: 0
  },
  departureHour: {
    fontSize: '1.25rem',
    fontWeight: 900,
    color: 'var(--color-primary)',
    letterSpacing: '-0.02em'
  },
  departureDate: {
    fontSize: '0.75rem',
    color: 'var(--color-primary-light)',
    fontWeight: 700
  },
  cityTitle: {
    fontSize: '1.15rem',
    fontWeight: 800,
    color: '#FFFFFF'
  },
  terminalSubtitle: {
    fontSize: '0.72rem',
    color: 'var(--color-text-muted)',
    lineHeight: 1.2
  },
  transitCenter: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    flex: '1 1 90px',
    minWidth: 0
  },
  durationPill: {
    fontSize: '0.72rem',
    backgroundColor: 'rgba(174, 183, 132, 0.15)',
    padding: '2px 8px',
    borderRadius: '10px',
    color: 'var(--color-primary-light)',
    fontWeight: 700
  },
  transitLineWrapper: {
    display: 'flex',
    alignItems: 'center',
    width: '100%',
    gap: '4px'
  },
  transitDotStart: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: '#8dbd74'
  },
  transitDotEnd: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    backgroundColor: 'var(--color-primary)'
  },
  transitLineDashed: {
    flex: 1,
    height: '2px',
    borderTop: '2px dashed rgba(174, 183, 132, 0.4)'
  },
  transitVehicleSymbol: {
    fontSize: '0.85rem'
  },
  directLabel: {
    fontSize: '0.68rem',
    color: 'var(--color-text-muted)'
  },
  stopsRibbon: {
    marginTop: '10px',
    paddingTop: '8px',
    borderTop: '1px solid rgba(174, 183, 132, 0.15)',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '0.75rem'
  },
  stopsLabel: {
    color: 'var(--color-primary-light)',
    fontWeight: 700
  },
  stopsList: {
    color: 'var(--color-text)'
  },
  perksRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px'
  },
  perkChip: {
    fontSize: '0.74rem',
    backgroundColor: 'rgba(28, 30, 11, 0.4)',
    border: '1px solid rgba(174, 183, 132, 0.2)',
    padding: '3px 8px',
    borderRadius: '6px',
    color: 'var(--color-surface-soft)'
  },
  capacityWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  capacityMeta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  capacityTrack: {
    width: '100%',
    height: '6px',
    backgroundColor: 'rgba(28, 30, 11, 0.7)',
    borderRadius: '4px',
    overflow: 'hidden'
  },
  capacityBarFill: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.3s ease'
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: '14px',
    paddingTop: '12px',
    borderTop: '1px solid rgba(174, 183, 132, 0.2)'
  },
  priceContainer: {
    display: 'flex',
    flexDirection: 'column'
  },
  priceLabel: {
    fontSize: '0.65rem',
    fontWeight: 800,
    color: 'var(--color-text-muted)',
    letterSpacing: '0.05em'
  },
  priceNumber: {
    fontSize: '1.6rem',
    fontWeight: 900,
    color: 'var(--color-primary)',
    lineHeight: 1.1
  },
  perUnitText: {
    fontSize: '0.8rem',
    fontWeight: 400,
    color: 'var(--color-text-muted)'
  },
  zeroCardGuarantee: {
    fontSize: '0.7rem',
    color: 'var(--color-primary-light)',
    marginTop: '2px'
  },
  cardActionButtons: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center'
  },
  bookBtn: {
    padding: '10px 18px',
    fontWeight: 800,
    fontSize: '0.88rem'
  },
  trackShortcutBtn: {
    padding: '10px 14px',
    fontSize: '0.85rem'
  },

  /* ================= COMPARISON SECTION ================= */
  comparisonSection: {
    maxWidth: '1200px',
    margin: '40px auto 60px auto',
    padding: '0 20px',
    width: '100%'
  },
  sectionHeader: {
    textAlign: 'center',
    marginBottom: '36px'
  },
  sectionSubText: {
    maxWidth: '650px',
    margin: '8px auto 0 auto',
    fontSize: '1rem',
    lineHeight: 1.6
  },
  comparisonGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '24px'
  },
  comparisonCardWarning: {
    backgroundColor: 'rgba(40, 20, 20, 0.55)',
    border: '1px solid rgba(217, 105, 95, 0.4)',
    borderRadius: '6px',
    padding: '28px'
  },
  comparisonHeaderBad: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: '#f87171',
    marginBottom: '16px'
  },
  comparisonCardGood: {
    backgroundColor: 'rgba(30, 42, 20, 0.65)',
    border: '2px solid var(--color-primary-light)',
    borderRadius: '6px',
    padding: '28px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.3)'
  },
  comparisonHeaderGood: {
    fontSize: '1.2rem',
    fontWeight: 800,
    color: 'var(--color-primary)',
    marginBottom: '16px'
  },
  comparisonList: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    fontSize: '0.92rem',
    lineHeight: 1.55
  },

  /* ================= HOW IT WORKS ================= */
  howItWorksSection: {
    maxWidth: '1200px',
    margin: '30px auto 60px auto',
    padding: '0 20px',
    width: '100%'
  },
  stepsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '24px'
  },
  stepCard: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'flex-start',
    gap: '12px',
    padding: '30px'
  },
  stepNumber: {
    position: 'absolute',
    top: '20px',
    right: '24px',
    fontSize: '2rem',
    fontWeight: 900,
    color: 'rgba(227, 219, 187, 0.15)'
  },
  stepIcon: {
    fontSize: '2.4rem'
  },
  stepTitle: {
    fontSize: '1.25rem',
    margin: 0
  },
  stepDesc: {
    fontSize: '0.92rem',
    lineHeight: 1.6,
    margin: 0
  },

  /* ================= SPOTLIGHT ================= */
  spotlightSection: {
    maxWidth: '1200px',
    margin: '0 auto 60px auto',
    padding: '0 20px',
    width: '100%'
  },
  spotlightCard: {
    padding: '40px',
    backgroundColor: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: '6px'
  },
  spotlightContent: {
    maxWidth: '800px'
  },
  spotlightFeatures: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  spotFeatureItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    fontSize: '0.95rem'
  },

  /* ================= FAQ ================= */
  faqSection: {
    maxWidth: '980px',
    margin: '0 auto 60px auto',
    padding: '0 20px',
    width: '100%'
  },
  faqAccordion: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  faqCard: {
    padding: 0,
    overflow: 'hidden',
    border: '1px solid var(--color-border-subtle)',
    borderRadius: '6px',
    transition: 'border-color 0.25s ease, box-shadow 0.25s ease'
  },
  faqQuestionRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '18px 22px',
    cursor: 'pointer',
    backgroundColor: 'var(--color-surface)',
    userSelect: 'none',
    transition: 'background-color 0.2s ease'
  },
  faqQuestionText: {
    fontSize: '1rem',
    color: 'var(--color-primary)',
    fontWeight: 700
  },
  faqPlusIcon: {
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    transition: 'transform 0.35s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.25s ease, color 0.25s ease',
    boxShadow: '0 2px 6px rgba(0,0,0,0.2)'
  },
  faqAnswerWrapper: {
    paddingLeft: '22px',
    paddingRight: '22px',
    backgroundColor: 'rgba(28, 30, 11, 0.45)',
    overflow: 'hidden',
    transition: 'max-height 0.35s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.3s ease, padding 0.35s ease, border-color 0.35s ease'
  },

  /* ================= CTA ================= */
  ctaSection: {
    maxWidth: '1200px',
    margin: '0 auto 70px auto',
    padding: '0 20px',
    width: '100%'
  },
  ctaCard: {
    background: 'linear-gradient(135deg, rgba(65, 67, 27, 0.95) 0%, rgba(28, 30, 11, 0.98) 100%)',
    border: '2px solid var(--color-primary-light)',
    borderRadius: '6px',
    padding: '48px 32px',
    textAlign: 'center',
    boxShadow: '0 16px 40px rgba(0, 0, 0, 0.45)'
  },
  ctaTitle: {
    fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)',
    fontWeight: 900,
    color: '#FFFFFF',
    margin: '0 0 14px 0'
  },
  ctaSubtitle: {
    fontSize: '1.05rem',
    color: 'var(--color-surface-soft)',
    maxWidth: '640px',
    margin: '0 auto 28px auto',
    lineHeight: 1.6
  },
  ctaButtons: {
    display: 'flex',
    justifyContent: 'center',
    gap: '16px',
    flexWrap: 'wrap'
  }
};

export default Home;
