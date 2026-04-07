import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import MapView from '../components/MapView';
import SpeedChart from '../components/SpeedChart';
import ViolationTable from '../components/ViolationTable';

export default function DriverProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [violations, setViolations] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      const [vRes, sRes, vioRes] = await Promise.all([
        api.get(`/vehicles/${id}`),
        api.get(`/vehicles/${id}/speed-history`),
        api.get(`/violations/vehicle/${id}`),
      ]);
      setVehicle(vRes.data);
      setSpeedHistory(sRes.data);
      setViolations(vioRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [fetchData]);

  if (loading) return <div className="loading">Loading profile...</div>;
  if (!vehicle) return <div className="loading">Vehicle not found</div>;

  const totalPenalty = violations
    .filter(v => v.penalty_status === 'pending')
    .reduce((s, v) => s + (v.penalty_amount || 0), 0);

  return (
    <div className="page">
      <span className="back-link" onClick={() => navigate('/admin')}>← Back to Dashboard</span>

      <div className="card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px' }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: '#e8f0fe', display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontSize: '22px', fontWeight: 600, color: '#1565c0',
            flexShrink: 0,
          }}>
            {vehicle.name?.charAt(0).toUpperCase()}
          </div>
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: '18px', fontWeight: 600 }}>{vehicle.name}</h2>
            <p style={{ fontSize: '13px', color: '#888' }}>{vehicle.phone}</p>
          </div>
          <span className={`badge badge-${vehicle.status || 'inactive'}`} style={{ fontSize: '13px', padding: '5px 14px' }}>
            {vehicle.status || 'inactive'}
          </span>
        </div>

        <div className="grid-3" style={{ gap: '12px' }}>
          {[
            ['Vehicle Number', vehicle.vehicle_number],
            ['Vehicle Type', vehicle.vehicle_type],
            ['Current Speed', `${Math.round(vehicle.current_speed || 0)} km/h`],
            ['Total Violations', violations.length],
            ['Pending Penalty', `₹${totalPenalty.toLocaleString()}`],
            ['Last Updated', vehicle.last_updated ? new Date(vehicle.last_updated).toLocaleString() : '—'],
          ].map(([label, value]) => (
            <div key={label} style={{ background: '#f8f9fa', borderRadius: '8px', padding: '12px 14px' }}>
              <div style={{ fontSize: '11px', color: '#888', marginBottom: '4px' }}>{label}</div>
              <div style={{ fontSize: '15px', fontWeight: 500 }}>{value}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">Live Location</div>
          {vehicle.latitude && vehicle.longitude ? (
            <MapView
              vehicles={[vehicle]}
              center={[vehicle.latitude, vehicle.longitude]}
              zoom={15}
              height={260}
            />
          ) : (
            <div style={{ height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: '14px', background: '#f8f9fa', borderRadius: '8px' }}>
              No GPS data yet
            </div>
          )}
          {vehicle.latitude && (
            <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
              Lat: {vehicle.latitude.toFixed(6)}, Lng: {vehicle.longitude.toFixed(6)}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-title">Speed History</div>
          {speedHistory.length > 0 ? (
            <SpeedChart data={speedHistory} speedLimit={60} />
          ) : (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: '14px', background: '#f8f9fa', borderRadius: '8px' }}>
              No speed data yet
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-title">Violation History ({violations.length})</div>
        <ViolationTable violations={violations} onRefresh={fetchData} showVehicle={false} />
      </div>
    </div>
  );
}
