import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import DriverProfile from './pages/DriverProfile';
import ViolationLog from './pages/ViolationLog';
import DriverDashboard from './pages/DriverDashboard';
import AddVehicle from './pages/AddVehicle';
import Navbar from './components/Navbar';
import './index.css';

const ProtectedRoute = ({ children, adminOnly }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/driver" />;
  return children;
};

const AppRoutes = () => {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/admin" element={
          <ProtectedRoute adminOnly>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/vehicle/:id" element={
          <ProtectedRoute adminOnly>
            <DriverProfile />
          </ProtectedRoute>
        } />
        <Route path="/admin/violations" element={
          <ProtectedRoute adminOnly>
            <ViolationLog />
          </ProtectedRoute>
        } />
        <Route path="/admin/add-vehicle" element={
          <ProtectedRoute adminOnly>
            <AddVehicle />
          </ProtectedRoute>
        } />
        <Route path="/driver" element={
          <ProtectedRoute>
            <DriverDashboard />
          </ProtectedRoute>
        } />
        <Route path="/" element={
          user
            ? <Navigate to={user.role === 'admin' ? '/admin' : '/driver'} />
            : <Navigate to="/login" />
        } />
      </Routes>
    </>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
