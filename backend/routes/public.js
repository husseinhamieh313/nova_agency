const express = require('express');
const pool = require('../config/db');
const fields = require('../lib/fields');
const { handle, insert } = require('../lib/table');
const { toService, readSettings, SERVICE_ORDER, PORTFOLIO_ORDER } = require('../lib/content');
const router = express.Router();

const serviceColumns = 'id, title, slug, description, long_description, icon, features, price_range, delivery_time, image';

// Get all services
router.get('/services', handle(async (req, res) => {
  const [services] = await pool.execute(`SELECT ${serviceColumns} FROM services WHERE is_active = TRUE ${SERVICE_ORDER}`);
  res.json(services.map(toService));
}));

// Get single service
router.get('/services/:slug', handle(async (req, res) => {
  const [services] = await pool.execute(
    `SELECT ${serviceColumns} FROM services WHERE slug = ? AND is_active = TRUE`,
    [req.params.slug]
  );
  if (!services.length) return res.status(404).json({ message: 'Service not found' });
  res.json(toService(services[0]));
}));

// Get portfolio
router.get('/portfolio', handle(async (req, res) => {
  const [portfolio] = await pool.execute(
    `SELECT id, title, description, category, image, client_name, project_url, is_concept
     FROM portfolio WHERE is_visible = TRUE ${PORTFOLIO_ORDER}`
  );
  res.json(portfolio);
}));

// Contact details, team and figures, as saved in the dashboard
router.get('/site', handle(async (req, res) => {
  res.json(await readSettings(pool));
}));

// Contact form submission
const messageRules = {
  name: fields.text('Name', 100, { required: true }),
  email: fields.email('Email'),
  phone: fields.text('Phone', 20),
  subject: fields.text('Subject', 200),
  message: fields.text('Message', 10000, { required: true }),
};

router.post('/contact', handle(async (req, res) => {
  const id = await insert(pool, 'contact_messages', fields.read(messageRules, req.body, { all: true }));
  res.status(201).json({ message: 'Message sent successfully', id });
}));

module.exports = router;
