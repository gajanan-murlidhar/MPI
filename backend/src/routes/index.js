const express = require('express');
const router = express.Router();
const { authMiddleware, adminOnly } = require('../middleware/auth');
const { login, seedAdmin } = require('../controllers/authController');
const { getAllVehicles, getVehicleById, addVehicle, getSpeedHistory } = require('../controllers/vehicleController');
const { receiveData, recordSignalViolation } = require('../controllers/dataController');
const { getAllViolations, getViolationsByVehicle, updatePenaltyStatus, getDashboardStats } = require('../controllers/violationController');

router.post('/auth/login', login);
router.post('/auth/seed-admin', seedAdmin);

router.post('/data', receiveData);
router.post('/data/signal-violation', recordSignalViolation);

router.get('/vehicles', authMiddleware, getAllVehicles);
router.get('/vehicles/:id', authMiddleware, getVehicleById);
router.post('/vehicles', authMiddleware, adminOnly, addVehicle);
router.get('/vehicles/:id/speed-history', authMiddleware, getSpeedHistory);

router.get('/violations', authMiddleware, adminOnly, getAllViolations);
router.get('/violations/vehicle/:id', authMiddleware, getViolationsByVehicle);
router.patch('/violations/:id/penalty', authMiddleware, adminOnly, updatePenaltyStatus);
router.get('/stats/dashboard', authMiddleware, adminOnly, getDashboardStats);

module.exports = router;
