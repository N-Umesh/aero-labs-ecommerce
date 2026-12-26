const express = require('express');
const jwt = require('jsonwebtoken');
const Order = require('../models/Order');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'aerolabs_super_secret_key';

const requireStaff = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Unauthorized.' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (!['admin', 'delivery'].includes(decoded.role)) {
      return res.status(403).json({ message: 'Staff access required.' });
    }
    req.user = decoded;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

// GET /api/orders (optional ?q= trackingCode or email)
router.get('/', async (req, res) => {
  try {
    const { q } = req.query;
    const filter = q
      ? {
          $or: [
            { trackingCode: new RegExp(q, 'i') },
            { 'customer.email': new RegExp(q, 'i') }
          ]
        }
      : {};
    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch orders', error: err.message });
  }
});

// POST /api/orders
router.post('/', async (req, res) => {
  try {
    const { customer, items, totalAmount } = req.body;
    const trackingCode = `AERO-${Math.floor(100000 + Math.random() * 900000)}`;
    const order = await Order.create({
      trackingCode,
      customer,
      items,
      totalAmount,
      status: 'Processing'
    });
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: 'Failed to create order', error: err.message });
  }
});

// PATCH /api/orders/:id/status (Admin & Delivery ONLY)
router.patch('/:id/status', requireStaff, async (req, res) => {
  try {
    const { status } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!order) return res.status(404).json({ message: 'Order not found.' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Failed to update status', error: err.message });
  }
});

module.exports = router;
