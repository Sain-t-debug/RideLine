/**
 * Leaflet Map Utilities & Components
 * OpenStreetMap integration styled with Rideline's olive, sage, and linen color palette.
 */

import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// Custom DivIcons using palette colors (#F8F3E1, #AEB784, #41431B)
export const createPinIcon = (label, color = '#F8F3E1', bg = '#41431B') => {
  return L.divIcon({
    className: 'custom-map-pin',
    html: `
      <div style="
        background-color: ${bg};
        border: 2px solid ${color};
        color: ${color};
        width: 34px;
        height: 34px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        font-size: 13px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.5);
      ">
        ${label}
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17],
    popupAnchor: [0, -17]
  });
};

export const createVehicleIcon = (type = 'bus') => {
  return L.divIcon({
    className: 'custom-vehicle-pin',
    html: `
      <div style="
        background-color: #F8F3E1;
        border: 2px solid #41431B;
        color: #41431B;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        font-size: 17px;
        box-shadow: 0 0 16px rgba(248, 243, 225, 0.7);
      ">
        ${type === 'truck' ? '🚚' : '🚌'}
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });
};

// Component to dynamically fit map bounds to all coordinates
const ChangeView = ({ points }) => {
  const map = useMap();
  useEffect(() => {
    if (points && points.length > 0) {
      const bounds = L.latLngBounds(points);
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14 });
    }
  }, [points, map]);
  return null;
};

/**
 * JourneyRouteMap
 * Displays route with origin, destination, intermediate stops, connecting polyline,
 * and current moving vehicle marker.
 */
export const JourneyRouteMap = ({
  originCoords,
  destinationCoords,
  originName = 'Origin',
  destinationName = 'Destination',
  stops = [],
  currentLocation = null,
  vehicleType = 'bus',
  style = { height: '420px', width: '100%' }
}) => {
  const points = [];
  if (originCoords?.lat && originCoords?.lng) {
    points.push([originCoords.lat, originCoords.lng]);
  }
  if (destinationCoords?.lat && destinationCoords?.lng) {
    points.push([destinationCoords.lat, destinationCoords.lng]);
  }
  if (currentLocation?.lat && currentLocation?.lng) {
    points.push([currentLocation.lat, currentLocation.lng]);
  }

  const defaultCenter = points.length > 0 ? points[0] : [-1.286389, 36.817223];

  return (
    <div style={{ position: 'relative', width: '100%', height: style.height || '420px' }}>
      <MapContainer
        center={defaultCenter}
        zoom={11}
        scrollWheelZoom={true}
        style={{ width: '100%', height: '100%', borderRadius: 'var(--radius-card)' }}
      >
        <ChangeView points={points} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Origin Marker */}
        {originCoords?.lat && originCoords?.lng && (
          <Marker
            position={[originCoords.lat, originCoords.lng]}
            icon={createPinIcon('A', '#8dbd74', '#41431B')}
          >
            <Popup>
              <strong>Departure:</strong> {originName}
            </Popup>
          </Marker>
        )}

        {/* Destination Marker */}
        {destinationCoords?.lat && destinationCoords?.lng && (
          <Marker
            position={[destinationCoords.lat, destinationCoords.lng]}
            icon={createPinIcon('B', '#F8F3E1', '#41431B')}
          >
            <Popup>
              <strong>Arrival:</strong> {destinationName}
            </Popup>
          </Marker>
        )}

        {/* Planned Route Polyline (Primary Linen token #F8F3E1) */}
        {originCoords?.lat && destinationCoords?.lat && (
          <Polyline
            positions={[
              [originCoords.lat, originCoords.lng],
              [destinationCoords.lat, destinationCoords.lng]
            ]}
            color="#F8F3E1"
            weight={4}
            opacity={0.85}
            dashArray="8, 6"
          />
        )}

        {/* Live Vehicle Location Marker */}
        {currentLocation?.lat && currentLocation?.lng && (
          <Marker
            position={[currentLocation.lat, currentLocation.lng]}
            icon={createVehicleIcon(vehicleType)}
          >
            <Popup>
              <strong>Live Position:</strong> {vehicleType.toUpperCase()}
              <br />
              <small>Last updated: {new Date().toLocaleTimeString()}</small>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
};

/**
 * FleetOverviewMap
 * Used in Admin Live Map to monitor all in-transit vehicles simultaneously.
 */
export const FleetOverviewMap = ({
  trips = [],
  style = { height: '550px', width: '100%' }
}) => {
  const points = trips
    .filter((t) => t.currentLocation?.lat && t.currentLocation?.lng)
    .map((t) => [t.currentLocation.lat, t.currentLocation.lng]);

  const defaultCenter = points.length > 0 ? points[0] : [-1.286389, 36.817223];

  return (
    <div style={{ position: 'relative', width: '100%', height: style.height || '550px' }}>
      <MapContainer
        center={defaultCenter}
        zoom={7}
        scrollWheelZoom={true}
        style={{ width: '100%', height: '100%', borderRadius: 'var(--radius-card)' }}
      >
        {points.length > 0 && <ChangeView points={points} />}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {trips.map((trip) => {
          if (!trip.currentLocation?.lat || !trip.currentLocation?.lng) return null;
          return (
            <React.Fragment key={trip._id}>
              <Marker
                position={[trip.currentLocation.lat, trip.currentLocation.lng]}
                icon={createVehicleIcon(trip.vehicle?.type)}
              >
                <Popup>
                  <div>
                    <strong>{trip.origin} &rarr; {trip.destination}</strong>
                    <br />
                    <span>Vehicle: {trip.vehicle?.plateNumber} ({trip.vehicle?.type})</span>
                    <br />
                    <span>Driver: {trip.driver?.name || 'Unassigned'}</span>
                    <br />
                    <span className="badge badge-success" style={{ marginTop: 4 }}>IN TRANSIT</span>
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};
