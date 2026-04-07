import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

const statusColor = (status) => {
  if (status === 'overspeeding') return '#f57c00';
  if (status === 'violation') return '#c62828';
  if (status === 'safe') return '#2e7d32';
  return '#888';
};

const makeIcon = (status) => L.divIcon({
  className: '',
  html: `<div style="
    width:14px;height:14px;border-radius:50%;
    background:${statusColor(status)};
    border:2px solid white;
    box-shadow:0 0 4px rgba(0,0,0,0.3);
  "></div>`,
  iconSize: [14, 14],
  iconAnchor: [7, 7],
});

export default function MapView({ vehicles = [], center, zoom = 13, height = 400 }) {
  const defaultCenter = center ||
    (vehicles.length > 0 && vehicles[0].latitude
      ? [vehicles[0].latitude, vehicles[0].longitude]
      : [16.8524, 74.5815]);

  return (
    <MapContainer
      center={defaultCenter}
      zoom={zoom}
      style={{ height, width: '100%', borderRadius: '10px' }}
    >
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {vehicles.map(v => {
        if (!v.latitude || !v.longitude) return null;
        return (
          <Marker
            key={v.id}
            position={[v.latitude, v.longitude]}
            icon={makeIcon(v.status)}
          >
            <Popup>
              <div style={{ fontSize: '13px', minWidth: '140px' }}>
                <strong>{v.name}</strong><br />
                <span style={{ color: '#666' }}>{v.vehicle_number}</span><br />
                Speed: <strong>{v.current_speed} km/h</strong><br />
                Status: <span style={{ color: statusColor(v.status), fontWeight: 500 }}>
                  {v.status}
                </span>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
