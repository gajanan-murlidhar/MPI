import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import ViolationTable from '../components/ViolationTable';

export default function ViolationLog() {
  const [violations, setViolations] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const fetchViolations = useCallback(async () => {
    try {
      const res = await api.get('/violations');
      setViolations(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchViolations();
  }, [fetchViolations]);

  const filtered = violations.filter(v =>
    filter === 'all' ? true : v.type === filter
  );

  const totalPending = violations
    .filter(v => v.penalty_status === 'pending')
    .reduce((s, v) => s + (v.penalty_amount || 0), 0);

  if (loading) return <div className="loading">Loading violations...</div>;

  return (
    <div className="page">
      <div style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '20px', fontWeight: 600 }}>Violation Log</h1>
        <p style={{ fontSize: '13px', color: '#888', marginTop: '2px' }}>All recorded violations across all vehicles</p>
      </div>

      <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <div className="stat-card">
          <div className="label">Total Violations</div>
          <div className="value">{violations.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">Pending Penalties</div>
          <div className="value warning">{violations.filter(v => v.penalty_status === 'pending').length}</div>
        </div>
        <div className="stat-card">
          <div className="label">Total Pending Amount</div>
          <div className="value danger">₹{totalPending.toLocaleString()}</div>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
          <div className="card-title" style={{ margin: 0 }}>All Violations ({filtered.length})</div>
          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
            style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '13px' }}
          >
            <option value="all">All Types</option>
            <option value="overspeed">Overspeeding</option>
            <option value="signal_violation">Signal Violation</option>
          </select>
        </div>
        <ViolationTable violations={filtered} onRefresh={fetchViolations} showVehicle={true} />
      </div>
    </div>
  );
}
