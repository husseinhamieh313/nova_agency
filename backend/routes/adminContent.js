// What the public website shows: portfolio, services with prices, site details.
const crypto = require('crypto');
const fs = require('fs/promises');
const path = require('path');
const express = require('express');
const pool = require('../config/db');
const fields = require('../lib/fields');
const { insert, update, remove, reorder, handle, notFound } = require('../lib/table');
const { toService, readSettings, SERVICE_ORDER, PORTFOLIO_ORDER } = require('../lib/content');
const router = express.Router();

/* Portfolio */

const portfolioRules = {
  title: fields.text('Title', 200, { required: true }),
  description: fields.text('Description', 2000),
  category: fields.text('Category', 50),
  client_name: fields.text('Client', 100),
  project_url: fields.link('Link'),
  image: fields.image('Picture'),
  is_visible: fields.flag,
  is_concept: fields.flag,
};

router.get('/portfolio', handle(async (req, res) => {
  const [items] = await pool.execute(`SELECT * FROM portfolio ${PORTFOLIO_ORDER}`);
  res.json(items);
}));

router.post('/portfolio', handle(async (req, res) => {
  const values = fields.read(portfolioRules, req.body, { all: true });
  // The newest work goes first.
  const [[first]] = await pool.execute('SELECT MIN(sort_order) AS position FROM portfolio');
  const id = await insert(pool, 'portfolio', { ...values, sort_order: (first.position || 0) - 1 });
  res.status(201).json({ id });
}));

router.put('/portfolio/order', handle(async (req, res) => {
  await reorder(pool, 'portfolio', req.body.ids);
  res.json({ message: 'Order saved' });
}));

router.put('/portfolio/:id', handle(async (req, res) => {
  if (!(await update(pool, 'portfolio', req.params.id, fields.read(portfolioRules, req.body)))) return notFound(res);
  res.json({ message: 'Project saved' });
}));

router.delete('/portfolio/:id', handle(async (req, res) => {
  if (!(await remove(pool, 'portfolio', req.params.id))) return notFound(res);
  res.json({ message: 'Project deleted' });
}));

/* Services and prices */

const features = fields.textList('What’s included', 20, 100);
const serviceRules = {
  title: fields.text('Name', 100, { required: true }),
  slug: fields.slug('Page address'),
  description: (raw) => fields.text('Short description', 500)(raw) || '',
  long_description: fields.text('Full description', 5000),
  features: (raw) => JSON.stringify(features(raw || [])),
  price_range: fields.text('Price', 50),
  delivery_time: fields.text('Delivery time', 60),
  image: fields.text('Picture', 255),
  is_active: fields.flag,
};

router.get('/services', handle(async (req, res) => {
  const [services] = await pool.execute(`SELECT * FROM services ${SERVICE_ORDER}`);
  res.json(services.map(toService));
}));

router.post('/services', handle(async (req, res) => {
  const values = fields.read(serviceRules, req.body, { all: true });
  // New services go last. An order of 0 means the list was never reordered.
  const [[last]] = await pool.execute('SELECT MAX(sort_order) AS position FROM services');
  const id = await insert(pool, 'services', { ...values, sort_order: last.position ? last.position + 1 : 0 });
  res.status(201).json({ id });
}));

router.put('/services/order', handle(async (req, res) => {
  await reorder(pool, 'services', req.body.ids);
  res.json({ message: 'Order saved' });
}));

router.put('/services/:id', handle(async (req, res) => {
  if (!(await update(pool, 'services', req.params.id, fields.read(serviceRules, req.body)))) return notFound(res);
  res.json({ message: 'Service saved' });
}));

// Deleting a service would also delete what clients asked for, so a service
// that has requests can only be hidden.
router.delete('/services/:id', handle(async (req, res) => {
  const [[used]] = await pool.execute('SELECT COUNT(*) AS count FROM service_requests WHERE service_id = ?', [req.params.id]);
  if (used.count) return res.status(409).json({ message: 'Clients have requested this service. Hide it instead of deleting it.' });
  if (!(await remove(pool, 'services', req.params.id))) return notFound(res);
  res.json({ message: 'Service deleted' });
}));

/* Site details */

const siteRules = {
  email: fields.email('Email'),
  supportEmail: fields.email('Support email'),
  phone: fields.text('Phone', 40, { required: true }),
  location: fields.text('Location', 100, { required: true }),
  hours: fields.textList('Opening hours', 7, 100),
  stats: fields.rows('Figures', 8, ['value', 'label']),
  team: fields.rows('Team', 40, ['name', 'role']),
};

router.get('/site', handle(async (req, res) => {
  res.json(await readSettings(pool));
}));

router.put('/site', handle(async (req, res) => {
  for (const [name, value] of Object.entries(fields.read(siteRules, req.body))) {
    await pool.execute(
      'INSERT INTO site_settings (name, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)',
      [name, JSON.stringify(value)]
    );
  }
  res.json(await readSettings(pool));
}));

/* Pictures */

const UPLOADS = path.join(__dirname, '..', 'uploads');

// Trust the first bytes of the file, not the name or type the browser claims.
const pictureType = (data) => {
  if (data.length < 12) return null;
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'jpg';
  if (data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png';
  if (data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
};

router.post('/uploads', express.raw({ type: 'image/*', limit: '8mb' }), handle(async (req, res) => {
  const type = Buffer.isBuffer(req.body) && pictureType(req.body);
  if (!type) throw new fields.InputError('Choose a JPG, PNG or WebP picture.');
  const name = `${crypto.randomUUID()}.${type}`;
  await fs.mkdir(UPLOADS, { recursive: true });
  await fs.writeFile(path.join(UPLOADS, name), req.body);
  res.status(201).json({ url: `/uploads/${name}` });
}));

module.exports = router;
