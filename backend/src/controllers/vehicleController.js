const { db } = require('../config/firebase');

const getAllVehicles = async (req, res) => {
  try {
    const snapshot = await db.collection('vehicles').get();
    const vehicles = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(vehicles);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getVehicleById = async (req, res) => {
  try {
    const doc = await db.collection('vehicles').doc(req.params.id).get();
    if (!doc.exists) return res.status(404).json({ error: 'Vehicle not found' });
    res.json({ id: doc.id, ...doc.data() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const addVehicle = async (req, res) => {
  try {
    const { vehicle_id, name, phone, vehicle_number, vehicle_type, photo } = req.body;
    if (!vehicle_id || !name || !vehicle_number)
      return res.status(400).json({ error: 'vehicle_id, name, vehicle_number required' });

    await db.collection('vehicles').doc(vehicle_id).set({
      name,
      phone: phone || '',
      vehicle_number,
      vehicle_type: vehicle_type || 'Car',
      photo: photo || '',
      current_speed: 0,
      latitude: 0,
      longitude: 0,
      status: 'inactive',
      last_updated: new Date().toISOString(),
    });

    const hashed = require('bcryptjs').hashSync('driver123', 10);
    await db.collection('users').add({
      username: vehicle_number.toLowerCase().replace(/\s/g, ''),
      password: hashed,
      role: 'driver',
      vehicle_id,
      name,
    });

    res.json({ message: 'Vehicle and driver account created', vehicle_id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getSpeedHistory = async (req, res) => {
  try {
    const snapshot = await db.collection('speed_logs')
      .where('vehicle_id', '==', req.params.id)
      .orderBy('timestamp', 'desc')
      .limit(50)
      .get();
    const logs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getAllVehicles, getVehicleById, addVehicle, getSpeedHistory };
