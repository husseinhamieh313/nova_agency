const express = require('express');
const pool = require('../config/db');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// Get client dashboard (own projects and services)
router.get('/dashboard', auth, authorize('client'), async (req, res) => {
  try {
    const clientId = req.user.id;

    // Get client's projects with team member info
    const [projects] = await pool.execute(
      `SELECT p.*, 
        t.full_name as assigned_to_name, t.email as assigned_to_email, t.avatar as assigned_to_avatar, t.position,
        s.title as service_name, s.slug as service_slug
       FROM projects p
       LEFT JOIN users t ON p.assigned_to = t.id
       LEFT JOIN services s ON p.service_id = s.id
       WHERE p.client_id = ?
       ORDER BY p.created_at DESC`,
      [clientId]
    );

    // Get service requests
    const [serviceRequests] = await pool.execute(
      `SELECT sr.*, s.title as service_name, s.slug as service_slug
       FROM service_requests sr
       LEFT JOIN services s ON sr.service_id = s.id
       WHERE sr.client_id = ?
       ORDER BY sr.created_at DESC`,
      [clientId]
    );

    // Get unread comments count
    const [unreadComments] = await pool.execute(
      `SELECT COUNT(*) as count FROM project_comments 
       WHERE receiver_id = ? AND is_read = FALSE`,
      [clientId]
    );

    // Stats
    const stats = {
      totalProjects: projects.length,
      activeProjects: projects.filter(p => p.status === 'in_progress').length,
      completedProjects: projects.filter(p => p.status === 'completed').length,
      pendingRequests: serviceRequests.filter(r => r.status === 'pending').length,
      unreadMessages: unreadComments[0].count
    };

    res.json({ projects, serviceRequests, stats });
  } catch (error) {
    console.error('Client dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get project details (only own projects)
router.get('/projects/:id', auth, authorize('client'), async (req, res) => {
  try {
    const clientId = req.user.id;
    const projectId = req.params.id;

    const [projects] = await pool.execute(
      `SELECT p.*, 
        t.full_name as assigned_to_name, t.email as assigned_to_email, t.avatar as assigned_to_avatar, t.position, t.phone,
        s.title as service_name, s.description as service_description
       FROM projects p
       LEFT JOIN users t ON p.assigned_to = t.id
       LEFT JOIN services s ON p.service_id = s.id
       WHERE p.id = ? AND p.client_id = ?`,
      [projectId, clientId]
    );

    if (projects.length === 0) {
      return res.status(403).json({ message: 'You do not have access to this project' });
    }

    // Get project comments
    const [comments] = await pool.execute(
      `SELECT pc.*, 
        sender.full_name as sender_name, sender.avatar as sender_avatar,
        receiver.full_name as receiver_name
       FROM project_comments pc
       LEFT JOIN users sender ON pc.sender_id = sender.id
       LEFT JOIN users receiver ON pc.receiver_id = receiver.id
       WHERE pc.project_id = ?
       ORDER BY pc.created_at ASC`,
      [projectId]
    );

    res.json({ project: projects[0], comments });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Send comment to team member (only for own projects)
router.post('/projects/:id/comments', auth, authorize('client'), async (req, res) => {
  try {
    const clientId = req.user.id;
    const projectId = req.params.id;
    const { message } = req.body;

    // Verify project ownership
    const [projectCheck] = await pool.execute(
      'SELECT assigned_to FROM projects WHERE id = ? AND client_id = ?',
      [projectId, clientId]
    );

    if (projectCheck.length === 0) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const receiverId = projectCheck[0].assigned_to;

    const [result] = await pool.execute(
      'INSERT INTO project_comments (project_id, sender_id, receiver_id, message) VALUES (?, ?, ?, ?)',
      [projectId, clientId, receiverId, message]
    );

    const [comment] = await pool.execute(
      `SELECT pc.*, sender.full_name as sender_name, sender.avatar as sender_avatar
       FROM project_comments pc
       LEFT JOIN users sender ON pc.sender_id = sender.id
       WHERE pc.id = ?`,
      [result.insertId]
    );

    res.status(201).json(comment[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Mark comments as read
router.put('/comments/:id/read', auth, authorize('client'), async (req, res) => {
  try {
    await pool.execute(
      'UPDATE project_comments SET is_read = TRUE WHERE id = ? AND receiver_id = ?',
      [req.params.id, req.user.id]
    );
    res.json({ message: 'Marked as read' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Request a service
router.post('/service-requests', auth, authorize('client'), async (req, res) => {
  try {
    const clientId = req.user.id;
    const { service_id, requirements, budget, timeline } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO service_requests (client_id, service_id, requirements, budget, timeline) VALUES (?, ?, ?, ?, ?)',
      [clientId, service_id, requirements || null, budget || null, timeline || null]
    );

    res.status(201).json({ message: 'Service request submitted', id: result.insertId });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;