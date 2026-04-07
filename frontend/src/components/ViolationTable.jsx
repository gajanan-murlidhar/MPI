import React from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const typeLabel = (type) => {
  if (type === 'overspeed') return 'Overspeeding';
  if (type === 'signal_violation') return 'Signal Violation';
  return type;
};

export default function ViolationTable({ violations = [], onRefresh, showVehicle = true }) {
  const markPaid = async (id) => {
    try {
      await api.patch(`/violations/${id}/penalty`, { status: 'paid' });
      toast.success('Marked as paid');
      if (onRefresh) onRefresh();
    } catch {
      toast.error('Failed to update');
    }
  };

  if (violations.length === 0) {
    return (
      <div style={{ padding: '32px', textAlign: 'center', color: '#888', fontSize: '14px' }}>
        No violations found
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {showVehicle && <th>Vehicle</th>}
            <th>Type</th>
            <th>Speed</th>
            <th>Date & Time</th>
            <th>Penalty</th>
            <th>Status</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {violations.map(v => (
            <tr key={v.id}>
              {showVehicle && (
                <td style={{ fontWeight: 500 }}>{v.vehicle_id}</td>
              )}
              <td>
                <span className={`badge ${v.type === 'signal_violation' ? 'badge-violation' : 'badge-overspeed'}`}>
                  {typeLabel(v.type)}
                </span>
              </td>
              <td>
                {v.speed ? (
                  <span style={{ color: v.speed > 60 ? '#e53935' : '#1a1a2e' }}>
                    {Math.round(v.speed)} km/h
                  </span>
                ) : '—'}
              </td>
              <td style={{ color: '#666', fontSize: '13px' }}>
                {new Date(v.timestamp).toLocaleString()}
              </td>
              <td style={{ fontWeight: 500 }}>
                ₹{v.penalty_amount?.toLocaleString() || '—'}
              </td>
              <td>
                <span className={`badge badge-${v.penalty_status}`}>
                  {v.penalty_status}
                </span>
              </td>
              <td>
                {v.penalty_status === 'pending' && onRefresh && (
                  <button
                    className="btn"
                    style={{ fontSize: '12px', padding: '4px 10px' }}
                    onClick={() => markPaid(v.id)}
                  >
                    Mark Paid
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
