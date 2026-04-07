import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function AddVehicle() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    vehicle_id: '',
    name: '',
    phone: '',
    vehicle_number: '',
    vehicle_type: 'Car',
  });
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/vehicles', form);
      toast.success(`Vehicle added! Driver login: ${form.vehicle_number.toLowerCase().replace(/\s/g, '')} / driver123`);
      navigate('/admin');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add vehicle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page" style={{ maxWidth: '520px' }}>
      <span className="back-link" onClick={() => navigate('/admin')}>← Back to Dashboard</span>

      <div className="card" style={{ padding: '28px' }}>
        <h2 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '20px' }}>Add New Vehicle</h2>
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label>Vehicle ID (unique key, e.g. MH09AB1234)</label>
            <input name="vehicle_id" value={form.vehicle_id} onChange={handleChange}
              placeholder="MH09AB1234" required />
          </div>
          <div className="input-group">
            <label>Driver Name</label>
            <input name="name" value={form.name} onChange={handleChange}
              placeholder="Full name" required />
          </div>
          <div className="input-group">
            <label>Phone Number</label>
            <input name="phone" value={form.phone} onChange={handleChange}
              placeholder="+91 9876543210" />
          </div>
          <div className="input-group">
            <label>Vehicle Number Plate</label>
            <input name="vehicle_number" value={form.vehicle_number} onChange={handleChange}
              placeholder="MH 09 AB 1234" required />
          </div>
          <div className="input-group">
            <label>Vehicle Type</label>
            <select name="vehicle_type" value={form.vehicle_type} onChange={handleChange}>
              <option>Car</option>
              <option>Bike</option>
              <option>Truck</option>
              <option>Bus</option>
              <option>Auto</option>
            </select>
          </div>
          <div style={{ background: '#e8f0fe', borderRadius: '8px', padding: '12px', marginBottom: '16px', fontSize: '13px', color: '#1565c0' }}>
            A driver login will be created automatically.
            Username: vehicle number (lowercase, no spaces) | Password: driver123
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn" onClick={() => navigate('/admin')} style={{ flex: 1 }}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 1 }}>
              {loading ? 'Adding...' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
