// People, client projects, service requests and messages. What the public
// website shows is in adminContent.js.
const bcrypt = require('bcryptjs');
const express = require('express');
const pool = require('../config/db');
const { auth, authorize } = require('../middleware/auth');
const fields = require('../lib/fields');
const { insert, update, remove, transaction, handle, notFound } = require('../lib/table');
const router = express.Router();

router.use(auth, authorize('admin'));
router.use(require('./adminContent'));

/* People */

const userRules = {
  full_name: fields.text('Name', 100, { required: true }),
  email: fields.email('Email'),
  role: fields.oneOf('Role', ['admin', 'team_member', 'client']),
  position: fields.text('Position', 100),
  phone: fields.text('Phone', 20),
};

const hashPassword = (password) => {
  if (typeof password !== 'string' || password.length < 8) throw new fields.InputError('The password needs at least 8 characters.');
  // Signing in trims the password, so spaces at the ends could never match.
  if (password !== password.trim()) throw new fields.InputError('The password can’t start or end with a space.');
  return bcrypt.hash(password, 10);
};

const emailTaken = (error) => {
  if (error.code === 'ER_DUP_ENTRY') throw new fields.InputError('Someone already has an account with that email.');
  throw error;
};

router.get('/users', handle(async (req, res) => {
  const [users] = await pool.execute(
    `SELECT u.id, u.full_name, u.email, u.role, u.avatar, u.phone, u.position, u.is_active, u.created_at,
       (SELECT COUNT(*) FROM projects p WHERE p.client_id = u.id) AS project_count,
       (SELECT COUNT(*) FROM projects p WHERE p.assigned_to = u.id) AS assigned_count
     FROM users u ORDER BY u.created_at DESC, u.id DESC`
  );
  res.json({ users });
}));

router.post('/users', handle(async (req, res) => {
  const values = fields.read(userRules, req.body, { all: true });
  const password = await hashPassword(req.body.password);
  const id = await insert(pool, 'users', { ...values, password }).catch(emailTaken);
  res.status(201).json({ message: 'User created', id });
}));

router.put('/users/:id', handle(async (req, res) => {
  const values = fields.read({ ...userRules, is_active: fields.flag }, req.body);
  if (Number(req.params.id) === req.user.id && ((values.role && values.role !== 'admin') || values.is_active === 0)) {
    throw new fields.InputError('You can’t remove your own admin access.');
  }
  if (req.body.password) values.password = await hashPassword(req.body.password);
  if (!(await update(pool, 'users', req.params.id, values).catch(emailTaken))) return notFound(res);
  res.json({ message: 'User updated successfully' });
}));

router.delete('/users/:id', handle(async (req, res) => {
  if (Number(req.params.id) === req.user.id) throw new fields.InputError('You can’t delete your own account.');
  if (!(await remove(pool, 'users', req.params.id))) return notFound(res);
  res.json({ message: 'User deleted' });
}));

/* Client projects */

const projectRules = {
  title: fields.text('Title', 200, { required: true }),
  description: fields.text('Description', 5000),
  client_id: fields.id('Client', { required: true }),
  assigned_to: fields.id('Team member'),
  service_id: fields.id('Service'),
  deadline: fields.date('Deadline'),
  budget: fields.number('Budget', 0, 99999999),
  priority: (raw) => fields.oneOf('Priority', ['low', 'medium', 'high', 'urgent'])(raw || 'medium'),
  status: (raw) => fields.oneOf('Stage', ['pending', 'in_progress', 'review', 'completed', 'cancelled'])(raw || 'pending'),
  progress: (raw) => fields.number('Progress', 0, 100, { whole: true })(raw) ?? 0,
};

const projectQuery = `
  SELECT p.*, c.full_name AS client_name, c.email AS client_email, t.full_name AS assigned_to_name, s.title AS service_name
  FROM projects p
  LEFT JOIN users c ON p.client_id = c.id
  LEFT JOIN users t ON p.assigned_to = t.id
  LEFT JOIN services s ON p.service_id = s.id`;

// One person per project: clear the old assignment first, otherwise whoever had
// the project before keeps access to it.
const assign = async (db, projectId, memberId, adminId) => {
  await db.execute('DELETE FROM team_assignments WHERE project_id = ?', [projectId]);
  if (memberId) await insert(db, 'team_assignments', { team_member_id: memberId, project_id: projectId, assigned_by: adminId });
};

const createProject = async (db, values, adminId) => {
  const id = await insert(db, 'projects', values);
  await db.execute('UPDATE projects SET start_date = CURDATE() WHERE id = ?', [id]);
  await assign(db, id, values.assigned_to, adminId);
  return id;
};

router.get('/projects', handle(async (req, res) => {
  const [projects] = await pool.execute(`${projectQuery} ORDER BY p.created_at DESC, p.id DESC`);
  res.json(projects);
}));

router.post('/projects', handle(async (req, res) => {
  const values = fields.read(projectRules, req.body, { all: true });
  const id = await transaction(pool, (db) => createProject(db, values, req.user.id));
  res.status(201).json({ message: 'Project created', id });
}));

router.put('/projects/:id', handle(async (req, res) => {
  const values = fields.read(projectRules, req.body);
  const found = await transaction(pool, async (db) => {
    if (!(await update(db, 'projects', req.params.id, values))) return false;
    if ('assigned_to' in values) await assign(db, req.params.id, values.assigned_to, req.user.id);
    return true;
  });
  if (!found) return notFound(res);
  res.json({ message: 'Project updated' });
}));

router.delete('/projects/:id', handle(async (req, res) => {
  if (!(await remove(pool, 'projects', req.params.id))) return notFound(res);
  res.json({ message: 'Project deleted' });
}));

/* Service requests from clients */

router.get('/requests', handle(async (req, res) => {
  const [requests] = await pool.execute(
    `SELECT r.*, c.full_name AS client_name, c.email AS client_email, s.title AS service_name, s.price_range
     FROM service_requests r
     LEFT JOIN users c ON r.client_id = c.id
     LEFT JOIN services s ON r.service_id = s.id
     ORDER BY r.status = 'pending' DESC, r.created_at DESC, r.id DESC`
  );
  res.json(requests);
}));

// Accepting a request starts a project for that client.
router.post('/requests/:id/accept', handle(async (req, res) => {
  const values = fields.read(projectRules, { ...req.body, client_id: 1, service_id: null }, { all: true });
  const projectId = await transaction(pool, async (db) => {
    const [[request]] = await db.execute('SELECT * FROM service_requests WHERE id = ? FOR UPDATE', [req.params.id]);
    if (!request) return null;
    if (request.project_id) throw new fields.InputError('This request already has a project.');
    const id = await createProject(db, { ...values, client_id: request.client_id, service_id: request.service_id }, req.user.id);
    await update(db, 'service_requests', request.id, { status: 'approved', project_id: id });
    return id;
  });
  if (!projectId) return notFound(res);
  res.status(201).json({ message: 'Project created', id: projectId });
}));

router.put('/requests/:id', handle(async (req, res) => {
  const status = fields.oneOf('Status', ['pending', 'rejected'])(req.body.status);
  if (!(await update(pool, 'service_requests', req.params.id, { status }))) return notFound(res);
  res.json({ message: 'Request updated' });
}));

/* Messages from the contact form */

router.get('/messages', handle(async (req, res) => {
  const [messages] = await pool.execute('SELECT * FROM contact_messages ORDER BY created_at DESC, id DESC');
  res.json(messages);
}));

router.put('/messages/:id', handle(async (req, res) => {
  const status = fields.oneOf('Status', ['new', 'read', 'replied', 'archived'])(req.body.status);
  if (!(await update(pool, 'contact_messages', req.params.id, { status }))) return notFound(res);
  res.json({ message: 'Message updated' });
}));

router.delete('/messages/:id', handle(async (req, res) => {
  if (!(await remove(pool, 'contact_messages', req.params.id))) return notFound(res);
  res.json({ message: 'Message deleted' });
}));

/* Overview */

router.get('/counts', handle(async (req, res) => {
  const [[counts]] = await pool.execute(
    `SELECT (SELECT COUNT(*) FROM contact_messages WHERE status = 'new') AS messages,
            (SELECT COUNT(*) FROM service_requests WHERE status = 'pending') AS requests`
  );
  res.json(counts);
}));

router.get('/overview', handle(async (req, res) => {
  const [projects] = await pool.execute(`${projectQuery} ORDER BY p.deadline IS NULL, p.deadline, p.id`);
  const [messages] = await pool.execute(
    "SELECT id, name, subject, message, created_at FROM contact_messages WHERE status = 'new' ORDER BY created_at DESC, id DESC LIMIT 5"
  );
  const [requests] = await pool.execute(
    `SELECT r.id, r.budget, r.created_at, c.full_name AS client_name, s.title AS service_name
     FROM service_requests r
     LEFT JOIN users c ON r.client_id = c.id
     LEFT JOIN services s ON r.service_id = s.id
     WHERE r.status = 'pending' ORDER BY r.created_at DESC, r.id DESC LIMIT 5`
  );
  const [[site]] = await pool.execute(
    `SELECT (SELECT COUNT(*) FROM portfolio WHERE is_visible = TRUE) AS portfolio_live,
            (SELECT COUNT(*) FROM portfolio) AS portfolio_total,
            (SELECT COUNT(*) FROM services) AS services_total`
  );
  const [services] = await pool.execute(
    `SELECT id, title, price_range FROM services WHERE is_active = TRUE ORDER BY sort_order, id`
  );
  res.json({ projects, messages, requests, site, services });
}));

module.exports = router;
