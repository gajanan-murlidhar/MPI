import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'admin';

  const navLinks = isAdmin
    ? [
        { to: '/admin', label: 'Dashboard' },
        { to: '/admin/violations', label: 'Violations' },
        { to: '/admin/add-vehicle', label: 'Add Vehicle' },
      ]
    : [{ to: '/driver', label: 'My Dashboard' }];

  return (
    <nav style={{
      background: 'white',
      borderBottom: '1px solid #e8e8f0',
      padding: '0 24px',
      display: 'flex',
      alignItems: 'center',
      height: '56px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginRight: '32px' }}>
        <div style={{
          width: 28, height: 28, borderRadius: '8px',
          background: '#1565c0', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><path d="M12 8v4l3 3"/>
          </svg>
        </div>
        <span style={{ fontWeight: 600, fontSize: '15px', color: '#1a1a2e' }}>VehicleTrack</span>
      </div>

      <div style={{ display: 'flex', gap: '4px', flex: 1 }}>
        {navLinks.map(link => (
          <Link
            key={link.to}
            to={link.to}
            style={{
              padding: '6px 14px',
              borderRadius: '8px',
              fontSize: '14px',
              textDecoration: 'none',
              fontWeight: 500,
              background: location.pathname === link.to ? '#e8f0fe' : 'transparent',
              color: location.pathname === link.to ? '#1565c0' : '#555',
            }}
          >
            {link.label}
          </Link>
        ))}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '13px', fontWeight: 500, color: '#1a1a2e' }}>{user?.name}</div>
          <div style={{ fontSize: '11px', color: '#888', textTransform: 'capitalize' }}>{user?.role}</div>
        </div>
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: isAdmin ? '#e8f0fe' : '#e8f5e9',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '13px', fontWeight: 600,
          color: isAdmin ? '#1565c0' : '#2e7d32',
        }}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <button className="btn" onClick={handleLogout} style={{ fontSize: '13px', padding: '6px 12px' }}>
          Logout
        </button>
      </div>
    </nav>
  );
}
