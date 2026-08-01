const express = require('express');
const pool = require('../config/db');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// Get all users with role counts
router.get('/users', auth, authorize('admin'), async (req, res) => {
  try {
    const [users] = await pool.execute(
      `SELECT id, full_name, email, role, avatar, phone, position, is_active, created_at 
       FROM users ORDER BY created_at DESC`
    );

    const stats = {
      total: users.length,
      admin: users.filter(u => u.role === 'admin').length,
      team_member: users.filter(u => u.role === 'team_member').length,
      client: users.filter(u => u.role === 'client').length,
      active: users.filter(u => u.is_active).length
    };

    res.json({ users, stats });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create user (admin only)
router.post('/users', auth, authorize('admin'), async (req, res) => {
  try {
    const { full_name, email, password, role, position, phone } = req.body;
    const bcrypt = require('bcryptjs');

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const [result] = await pool.execute(
      'INSERT INTO users (full_name, email, password, role, position, phone) VALUES (?, ?, ?, ?, ?, ?)',
      [full_name, email, hashedPassword, role, position || null, phone || null]
    );

    res.status(201).json({ message: 'User created', id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user
router.put('/users/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const { full_name, email, role, position, phone, is_active } = req.body;

    await pool.execute(
      'UPDATE users SET full_name = ?, email = ?, role = ?, position = ?, phone = ?, is_active = ? WHERE id = ?',
      [full_name, email, role, position || null, phone || null, is_active, req.params.id]
    );

    res.json({ message: 'User updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete user
router.delete('/users/:id', auth, authorize('admin'), async (req, res) => {
  try {
    await pool.execute('DELETE FROM users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all projects (admin view)
router.get('/projects', auth, authorize('admin'), async (req, res) => {
  try {
    const [projects] = await pool.execute(
      `SELECT p.*, 
        c.full_name as client_name, c.email as client_email,
        t.full_name as assigned_to_name
       FROM projects p
       LEFT JOIN users c ON p.client_id = c.id
       LEFT JOIN users t ON p.assigned_to = t.id
       ORDER BY p.created_at DESC`
    );
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Create project (admin only)
router.post('/projects', auth, authorize('admin'), async (req, res) => {
  try {
    const { title, description, client_id, assigned_to, service_id, deadline, budget, priority } = req.body;

    // BUG FIX: unselected <select> fields arrive as '' from the client,
    // which breaks nullable INT/DECIMAL/DATE FK columns. Coerce to null.
    const normalizedAssignedTo = assigned_to || null;
    const normalizedServiceId = service_id || null;
    const normalizedDeadline = deadline || null;
    const normalizedBudget = budget || null;

    const [result] = await pool.execute(
      `INSERT INTO projects (title, description, client_id, assigned_to, service_id, deadline, budget, priority, start_date) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, CURDATE())`,
      [title, description, client_id, normalizedAssignedTo, normalizedServiceId, normalizedDeadline, normalizedBudget, priority]
    );

    // If assigned_to is provided, create team assignment
    if (normalizedAssignedTo) {
      await pool.execute(
        'INSERT INTO team_assignments (team_member_id, project_id, assigned_by) VALUES (?, ?, ?)',
        [normalizedAssignedTo, result.insertId, req.user.id]
      );
    }

    res.status(201).json({ message: 'Project created', id: result.insertId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update project
router.put('/projects/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const { title, description, status, progress, assigned_to, deadline, budget, priority } = req.body;

    // BUG FIX: normalize empty-string values from unselected dropdowns/inputs
    const normalizedAssignedTo = assigned_to || null;
    const normalizedDeadline = deadline || null;
    const normalizedBudget = budget || null;

    await pool.execute(
      `UPDATE projects SET title = ?, description = ?, status = ?, progress = ?, 
       assigned_to = ?, deadline = ?, budget = ?, priority = ? WHERE id = ?`,
      [title, description, status, progress, normalizedAssignedTo, normalizedDeadline, normalizedBudget, priority, req.params.id]
    );

    // BUG FIX: the previous "ON DUPLICATE KEY UPDATE" approach only matches
    // an existing row when (team_member_id, project_id) is unchanged, since
    // that pair is the unique key. Reassigning a project to a *different*
    // team member therefore inserted an extra row instead of replacing the
    // old assignment, leaving the previous team member with continued
    // access to the project via team_assignments. Always clear existing
    // assignments for this project first, then (re)insert the current one.
    await pool.execute('DELETE FROM team_assignments WHERE project_id = ?', [req.params.id]);

    if (normalizedAssignedTo) {
      await pool.execute(
        'INSERT INTO team_assignments (team_member_id, project_id, assigned_by) VALUES (?, ?, ?)',
        [normalizedAssignedTo, req.params.id, req.user.id]
      );
    }

    res.json({ message: 'Project updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete project
router.delete('/projects/:id', auth, authorize('admin'), async (req, res) => {
  try {
    await pool.execute('DELETE FROM projects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get all contact messages
router.get('/messages', auth, authorize('admin'), async (req, res) => {
  try {
    const [messages] = await pool.execute(
      'SELECT * FROM contact_messages ORDER BY created_at DESC'
    );
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Update message status
router.put('/messages/:id', auth, authorize('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    await pool.execute('UPDATE contact_messages SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Message updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete message
router.delete('/messages/:id', auth, authorize('admin'), async (req, res) => {
  try {
    await pool.execute('DELETE FROM contact_messages WHERE id = ?', [req.params.id]);
    res.json({ message: 'Message deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Get dashboard stats
router.get('/stats', auth, authorize('admin'), async (req, res) => {
  try {
    const [[userCount]] = await pool.execute('SELECT COUNT(*) as count FROM users');
    const [[projectCount]] = await pool.execute('SELECT COUNT(*) as count FROM projects');
    const [[messageCount]] = await pool.execute('SELECT COUNT(*) as count FROM contact_messages WHERE status = "new"');
    const [[serviceRequestCount]] = await pool.execute('SELECT COUNT(*) as count FROM service_requests WHERE status = "pending"');

    const [[revenue]] = await pool.execute('SELECT COALESCE(SUM(budget), 0) as total FROM projects');

    const [recentProjects] = await pool.execute(
      `SELECT p.*, c.full_name as client_name FROM projects p 
       LEFT JOIN users c ON p.client_id = c.id ORDER BY p.created_at DESC LIMIT 5`
    );

    const [recentMessages] = await pool.execute(
      'SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 5'
    );

    res.json({
      stats: {
        users: userCount.count,
        projects: projectCount.count,
        newMessages: messageCount.count,
        pendingRequests: serviceRequestCount.count,
        revenue: revenue.total
      },
      recentProjects,
      recentMessages
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;