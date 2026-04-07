const { db } = require('../config/firebase');

const SPEED_LIMIT = parseInt(process.env.SPEED_LIMIT) || 60;

const receiveData = async (req, res) => {
  try {
    const { vehicle_id, speed, lat, lng, timestamp } = req.body;

    if (!vehicle_id || speed === undefined || !lat || !lng)
      return res.status(400).json({ error: 'vehicle_id, speed, lat, lng required' });

    const ts = timestamp || new Date().toISOString();
    const spd = parseFloat(speed);
    const isOverspeed = spd > SPEED_LIMIT;

    await db.collection('vehicles').doc(vehicle_id).set({
      current_speed: spd,
      latitude: parseFloat(lat),
      longitude: parseFloat(lng),
      status: isOverspeed ? 'overspeeding' : 'safe',
      last_updated: ts,
    }, { merge: true });

    await db.collection('speed_logs').add({
      vehicle_id,
      speed: spd,
      latitude: parseFloat(lat),
      longitude: parseFloat(lng),
      timestamp: ts,
    });

    if (isOverspeed) {
      await db.collection('violations').add({
        vehicle_id,
        type: 'overspeed',
        speed: spd,
        speed_limit: SPEED_LIMIT,
        latitude: parseFloat(lat),
        longitude: parseFloat(lng),
        timestamp: ts,
        penalty_status: 'pending',
        penalty_amount: calculatePenalty(spd),
      });
    }

    res.json({
      success: true,
      violation: isOverspeed,
      message: isOverspeed ? `Overspeed violation! ${spd} km/h in ${SPEED_LIMIT} km/h zone` : 'Data recorded',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const calculatePenalty = (speed) => {
  if (speed > 100) return 2000;
  if (speed > 80) return 1000;
  if (speed > 60) return 500;
  return 300;
};

const recordSignalViolation = async (req, res) => {
  try {
    const { vehicle_id, lat, lng, signal_id } = req.body;
    if (!vehicle_id || !lat || !lng)
      return res.status(400).json({ error: 'vehicle_id, lat, lng required' });

    const ts = new Date().toISOString();

    await db.collection('violations').add({
      vehicle_id,
      type: 'signal_violation',
      signal_id: signal_id || 'unknown',
      latitude: parseFloat(lat),
      longitude: parseFloat(lng),
      timestamp: ts,
      penalty_status: 'pending',
      penalty_amount: 1000,
    });

    await db.collection('vehicles').doc(vehicle_id).set({
      status: 'violation',
      last_updated: ts,
    }, { merge: true });

    res.json({ success: true, message: 'Signal violation recorded' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { receiveData, recordSignalViolation };
