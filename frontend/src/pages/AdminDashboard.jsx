import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import MapView from '../components/MapView';

const avatarColors = ['#e8f0fe', '#e8f5e9', '#fff3e0', '#fce4ec', '#ede7f6'];
const textColors = ['#1565c0', '#2e7d32', '#e65100', '#c62828', '#4527a0'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [vehicles, setVehicles] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, vehiclesRes] = await Promise.all([
        api.get('/stats/dashboard'),
        api.get('/vehicles'),
      ]);
      setStats(statsRes.data);
      setVehicles(vehiclesRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, [fetchData]);

  const filtered = vehicles.filter(v => {
    const matchFilter = filter === 'all' || v.status === filter;
    const matchSearch = !search ||
      v.name?.toLowerCase().includes(search.toLowerCase()) ||
      v.vehicle_number?.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  if (loading) return <div className="loading">Loading dashboard...</div>;

  return (
    <div className="page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '20px', fontWeight: 600 }}>Dashboard</h1>
          <p style={{ fontSize: '13px', color: '#888', marginTop: '2px' }}>
            Live vehicle monitoring — auto-refreshes every 10s
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/admin/add-vehicle')}>
          + Add Vehicle
        </button>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Total Vehicles', value: stats?.total_vehicles || 0, cls: '' },
          { label: 'Active Now', value: stats?.active_vehicles || 0, cls: 'success' },
          { label: 'Overspeeding', value: stats?.overspeeding_now || 0, cls: 'warning' },
          { label: 'Total Violations', value: stats?.total_violations || 0, cls: 'danger' },
          { label: 'Pending Penalties', value: stats?.pending_penalties || 0, cls: 'warning' },
          { label: 'Penalty Amount', value: `₹${(stats?.total_penalty_amount || 0).toLocaleString()}`, cls: 'danger' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className="label">{s.label}</div>
            <div className={`value ${s.cls}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-title">Live Map — All Vehicles</div>
        <MapView vehicles={vehicles.filter(v => v.latitude && v.longitude)} height={360} />
        <div style={{ display: 'flex', gap: '16px', marginTop: '12px', fontSize: '12px', color: '#666' }}>
          {[['#2e7d32','Safe'],['#f57c00','Overspeeding'],['#c62828','Violation'],['#888','Inactive']].map(([c,l]) => (
            <span key={l} style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: c, display: 'inline-block' }}></span>
              {l}
            </span>
          ))}
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div className="card-title" style={{ margin: 0 }}>All Vehicles ({filtered.length})</div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <input
              placeholder="Search name or plate..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ padding: '6px 12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '13px', width: '200px' }}
            />
            <select
              value={filter}
              onChange={e => setFilter(e.target.value)}
              style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '13px' }}
            >
              <option value="all">All Status</option>
              <option value="safe">Safe</option>
              <option value="overspeeding">Overspeeding</option>
              <option value="violation">Violation</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Driver</th>
                <th>Vehicle No.</th>
                <th>Type</th>
                <th>Speed</th>
                <th>Status</th>
                <th>Last Update</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((v, i) => (
                <tr key={v.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/admin/vehicle/${v.id}`)}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div className="avatar" style={{
                        background: avatarColors[i % avatarColors.length],
                        color: textColors[i % textColors.length],
                        fontSize: '13px',
                      }}>
                        {v.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontWeight: 500, fontSize: '14px' }}>{v.name}</div>
                        <div style={{ fontSize: '12px', color: '#888' }}>{v.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontWeight: 500 }}>{v.vehicle_number}</td>
                  <td style={{ color: '#666' }}>{v.vehicle_type}</td>
                  <td>
                    <span style={{ fontWeight: 600, color: v.current_speed > 60 ? '#e53935' : '#1a1a2e' }}>
                      {Math.round(v.current_speed || 0)} km/h
                    </span>
                  </td>
                  <td><span className={`badge badge-${v.status || 'inactive'}`}>{v.status || 'inactive'}</span></td>
                  <td style={{ fontSize: '12px', color: '#888' }}>
                    {v.last_updated ? new Date(v.last_updated).toLocaleTimeString() : '—'}
                  </td>
                  <td>
                    <button className="btn" style={{ fontSize: '12px', padding: '4px 12px' }}
                      onClick={e => { e.stopPropagation(); navigate(`/admin/vehicle/${v.id}`); }}>
                      View
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr><td colSpan="7" style={{ textAlign: 'center', color: '#888', padding: '32px' }}>No vehicles found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
