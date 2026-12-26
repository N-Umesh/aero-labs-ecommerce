const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'aerolabs_super_secret_key';

// Middleware: verify JWT + Admin role
const requireAdmin = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized.' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access required.' });
    }
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

// POST /api/auth/signup (Customers ONLY)
router.post('/signup', async (req, res) => {
  try {
    const { fullName, email, password } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'Email is already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      role: 'customer'
    });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: 'Signup failed', error: err.message });
  }
});

// POST /api/auth/login (All roles)
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid email or password.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid email or password.' });

    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: { id: user._id, fullName: user.fullName, email: user.email, role: user.role }
    });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
});

// POST /api/auth/create-staff (Admin ONLY)
router.post('/create-staff', requireAdmin, async (req, res) => {
  try {
    const { fullName, email, password, role } = req.body;
    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'All fields are required.' });
    }
    if (!['delivery', 'admin'].includes(role)) {
      return res.status(400).json({ message: 'Invalid staff role.' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: 'Email is already registered.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const staff = await User.create({ fullName, email, password: hashedPassword, role });

    res.status(201).json({
      message: `${role} account created successfully.`,
      user: { id: staff._id, fullName: staff.fullName, email: staff.email, role: staff.role }
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create staff', error: err.message });
  }
});

// GET /api/auth/addresses/:userId
router.get('/addresses/:userId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId).select('addresses');
    if (!user) return res.status(404).json({ message: 'User not found.' });
    res.json(user.addresses || []);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load addresses', error: err.message });
  }
});

// POST /api/auth/addresses/:userId
router.post('/addresses/:userId', async (req, res) => {
  try {
    const { label, address, city, postalCode } = req.body;
    if (!address || !city || !postalCode) {
      return res.status(400).json({ message: 'Address, city, and postal code are required.' });
    }
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.addresses.push({ label: label || 'Home', address, city, postalCode });
    await user.save();
    res.status(201).json(user.addresses);
  } catch (err) {
    res.status(500).json({ message: 'Failed to save address', error: err.message });
  }
});

// DELETE /api/auth/addresses/:userId/:addressId
router.delete('/addresses/:userId/:addressId', async (req, res) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.addresses = user.addresses.filter(
      (a) => a._id.toString() !== req.params.addressId
    );
    await user.save();
    res.json(user.addresses);
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete address', error: err.message });
  }
});

module.exports = router;
