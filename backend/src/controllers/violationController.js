const { db } = require('../config/firebase');

const getAllViolations = async (req, res) => {
  try {
    const snapshot = await db.collection('violations')
      .orderBy('timestamp', 'desc')
      .limit(100)
      .get();
    const violations = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(violations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getViolationsByVehicle = async (req, res) => {
  try {
    const snapshot = await db.collection('violations')
      .where('vehicle_id', '==', req.params.id)
      .orderBy('timestamp', 'desc')
      .get();
    const violations = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(violations);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updatePenaltyStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'paid', 'cancelled'].includes(status))
      return res.status(400).json({ error: 'Status must be pending, paid, or cancelled' });

    await db.collection('violations').doc(req.params.id).update({
      penalty_status: status,
      updated_at: new Date().toISOString(),
    });
    res.json({ success: true, message: 'Penalty status updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const [vehiclesSnap, violationsSnap] = await Promise.all([
      db.collection('vehicles').get(),
      db.collection('violations').get(),
    ]);

    const vehicles = vehiclesSnap.docs.map(d => d.data());
    const violations = violationsSnap.docs.map(d => d.data());

    const active = vehicles.filter(v => v.status !== 'inactive').length;
    const overspeeding = vehicles.filter(v => v.status === 'overspeeding').length;
    const pendingPenalties = violations.filter(v => v.penalty_status === 'pending').length;
    const totalPenaltyAmount = violations
      .filter(v => v.penalty_status === 'pending')
      .reduce((sum, v) => sum + (v.penalty_amount || 0), 0);

    res.json({
      total_vehicles: vehicles.length,
      active_vehicles: active,
      overspeeding_now: overspeeding,
      total_violations: violations.length,
      pending_penalties: pendingPenalties,
      total_penalty_amount: totalPenaltyAmount,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getAllViolations, getViolationsByVehicle, updatePenaltyStatus, getDashboardStats };
