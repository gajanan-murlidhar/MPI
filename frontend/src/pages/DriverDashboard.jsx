import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import MapView from '../components/MapView';
import SpeedChart from '../components/SpeedChart';
import ViolationTable from '../components/ViolationTable';

export default function DriverDashboard() {
  const { user } = useAuth();
  const [vehicle, setVehicle] = useState(null);
  const [speedHistory, setSpeedHistory] = useState([]);
  const [violations, setViolations] = useState([]);
  const [loading, setLoading] = useState(true);

  const vehicleId = user?.vehicle_id;

  const fetchData = useCallback(async () => {
    if (!vehicleId) return;
    try {
      const [vRes, sRes, vioRes] = await Promise.all([
        api.get(`/vehicles/${vehicleId}`),
        api.get(`/vehicles/${vehicleId}/speed-history`),
        api.get(`/violations/vehicle/${vehicleId}`),
      ]);
      setVehicle(vRes.data);
      setSpeedHistory(sRes.data);
      setViolations(vioRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [vehicleId]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 8000);
    return () => clearInterval(interval);
  }, [fetchData]);

  if (!vehicleId) return (
    <div className="loading" style={{ flexDirection: 'column', gap: '8px' }}>
      <div>No vehicle assigned to your account.</div>
      <div style={{ fontSize: '13px', color: '#aaa' }}>Contact admin to assign a vehicle.</div>
    </div>
  );

  if (loading) return <div className="loading">Loading your data...</div>;

  const pendingViolations = violations.filter(v => v.penalty_status === 'pending');
  const pendingAmount = pendingViolations.reduce((s, v) => s + (v.penalty_amount || 0), 0);
  const isOverspeed = vehicle?.status === 'overspeeding';
  const isViolation = vehicle?.status === 'violation';
  const speed = Math.round(vehicle?.current_speed || 0);

  return (
    <div className="page">
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 600 }}>My Dashboard</h1>
        <p style={{ fontSize: '13px', color: '#888', marginTop: '2px' }}>
          {vehicle?.vehicle_number} — {vehicle?.vehicle_type} — Live updates every 8s
        </p>
      </div>

      {(isOverspeed || isViolation) && (
        <div style={{
          background: isViolation ? '#ffebee' : '#fff3e0',
          border: `1px solid ${isViolation ? '#ef9a9a' : '#ffcc80'}`,
          borderRadius: '10px', padding: '14px 18px', marginBottom: '16px',
          display: 'flex', alignItems: 'center', gap: '12px',
        }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
            stroke={isViolation ? '#c62828' : '#e65100'} strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <div>
            <div style={{ fontWeight: 600, color: isViolation ? '#c62828' : '#e65100', fontSize: '14px' }}>
              {isViolation ? 'Signal Violation Detected' : 'Overspeeding Alert'}
            </div>
            <div style={{ fontSize: '13px', color: '#666', marginTop: '2px' }}>
              {isViolation
                ? 'You crossed a red signal. A penalty has been recorded.'
                : `You are driving at ${speed} km/h. Please slow down to 60 km/h.`}
            </div>
          </div>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="label">Current Speed</div>
          <div className={`value ${isOverspeed ? 'danger' : 'success'}`}>{speed} km/h</div>
        </div>
        <div className="stat-card">
          <div className="label">Status</div>
          <div style={{ marginTop: '6px' }}>
            <span className={`badge badge-${vehicle?.status || 'inactive'}`} style={{ fontSize: '14px', padding: '4px 12px' }}>
              {vehicle?.status || 'inactive'}
            </span>
          </div>
        </div>
        <div className="stat-card">
          <div className="label">Total Violations</div>
          <div className={`value ${violations.length > 0 ? 'danger' : 'success'}`}>{violations.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">Pending Dues</div>
          <div className={`value ${pendingAmount > 0 ? 'warning' : 'success'}`}>
            ₹{pendingAmount.toLocaleString()}
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-title">My Location</div>
          {vehicle?.latitude && vehicle?.longitude ? (
            <MapView
              vehicles={[vehicle]}
              center={[vehicle.latitude, vehicle.longitude]}
              zoom={15}
              height={240}
            />
          ) : (
            <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: '14px', background: '#f8f9fa', borderRadius: '8px' }}>
              Waiting for GPS signal...
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-title">Speed History</div>
          {speedHistory.length > 0 ? (
            <SpeedChart data={speedHistory} speedLimit={60} />
          ) : (
            <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#aaa', fontSize: '14px', background: '#f8f9fa', borderRadius: '8px' }}>
              No speed data recorded yet
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-title">My Violations ({violations.length})</div>
        <ViolationTable violations={violations} showVehicle={false} />
      </div>
    </div>
  );
}
