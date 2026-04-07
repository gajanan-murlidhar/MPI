const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { db } = require('../config/firebase');

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: 'Username and password required' });

    const usersRef = db.collection('users');
    const snapshot = await usersRef.where('username', '==', username).get();

    if (snapshot.empty)
      return res.status(401).json({ error: 'Invalid credentials' });

    const userDoc = snapshot.docs[0];
    const user = userDoc.data();

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid)
      return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign(
      { id: userDoc.id, role: user.role, vehicle_id: user.vehicle_id || null },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: userDoc.id,
        username: user.username,
        role: user.role,
        vehicle_id: user.vehicle_id || null,
        name: user.name,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const seedAdmin = async (req, res) => {
  try {
    const hashed = await bcrypt.hash('admin123', 10);
    await db.collection('users').doc('admin').set({
      username: 'admin',
      password: hashed,
      role: 'admin',
      name: 'Admin User',
    });
    res.json({ message: 'Admin user created. Username: admin, Password: admin123' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { login, seedAdmin };
