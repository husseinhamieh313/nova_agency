const express = require('express');
const pool = require('../config/db');
const router = express.Router();

// Get all services
router.get('/services', async (req, res) => {
  try {
    const [services] = await pool.execute(
      'SELECT id, title, slug, description, long_description, icon, features, price_range, image FROM services WHERE is_active = TRUE'
    );
    // Parse JSON features
    services.forEach(s => {
      try { s.features = JSON.parse(s.features); } catch(e) { s.features = []; }
    });
    res.json(services);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single service
router.get('/services/:slug', async (req, res) => {
  try {
    const [services] = await pool.execute(
      'SELECT * FROM services WHERE slug = ? AND is_active = TRUE',
      [req.params.slug]
    );
    if (services.length === 0) {
      return res.status(404).json({ message: 'Service not found' });
    }
    try { services[0].features = JSON.parse(services[0].features); } catch(e) { services[0].features = []; }
    res.json(services[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get portfolio
router.get('/portfolio', async (req, res) => {
  try {
    const [portfolio] = await pool.execute(
      'SELECT * FROM portfolio ORDER BY is_featured DESC, created_at DESC'
    );
    res.json(portfolio);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Contact form submission
router.post('/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO contact_messages (name, email, phone, subject, message) VALUES (?, ?, ?, ?, ?)',
      [name, email, phone, subject, message]
    );

    res.status(201).json({ message: 'Message sent successfully', id: result.insertId });
  } catch (error) {
    console.error('Contact error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;