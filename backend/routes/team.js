const express = require('express');
const pool = require('../config/db');
const { auth, authorize } = require('../middleware/auth');
const router = express.Router();

// Get team member dashboard data (ONLY assigned projects and clients)
router.get('/dashboard', auth, authorize('team_member'), async (req, res) => {
  try {
    const teamId = req.user.id;

    // Get assigned projects with client info
    const [projects] = await pool.execute(
      `SELECT p.*, 
        c.full_name as client_name, c.email as client_email, c.phone as client_phone, c.avatar as client_avatar,
        s.title as service_name
       FROM projects p
       LEFT JOIN users c ON p.client_id = c.id
       LEFT JOIN services s ON p.service_id = s.id
       WHERE p.assigned_to = ? OR p.id IN (
         SELECT project_id FROM team_assignments WHERE team_member_id = ?
       )
       ORDER BY p.created_at DESC`,
      [teamId, teamId]
    );

    // Get unique clients from assigned projects
    const clientIds = [...new Set(projects.map(p => p.client_id))];

    let clients = [];
    if (clientIds.length > 0) {
      const [clientsData] = await pool.execute(
        `SELECT id, full_name, email, phone, avatar, bio FROM users 
         WHERE id IN (${clientIds.map(() => '?').join(',')})`,
        clientIds
      );
      clients = clientsData;
    }

    // Get unread comments count
    const [unreadComments] = await pool.execute(
      `SELECT COUNT(*) as count FROM project_comments 
       WHERE receiver_id = ? AND is_read = FALSE`,
      [teamId]
    );

    // Stats
    const stats = {
      totalProjects: projects.length,
      activeProjects: projects.filter(p => p.status === 'in_progress').length,
      completedProjects: projects.filter(p => p.status === 'completed').length,
      totalClients: clients.length,
      unreadMessages: unreadComments[0].count
    };

    res.json({ projects, clients, stats });
  } catch (error) {
    console.error('Team dashboard error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get project details (only if assigned to this team member)
router.get('/projects/:id', auth, authorize('team_member'), async (req, res) => {
  try {
    const teamId = req.user.id;
    const projectId = req.params.id;

    const [projects] = await pool.execute(
      `SELECT p.*, 
        c.full_name as client_name, c.email as client_email, c.phone as client_phone, c.avatar as client_avatar,
        s.title as service_name, s.description as service_description
       FROM projects p
       LEFT JOIN users c ON p.client_id = c.id
       LEFT JOIN services s ON p.service_id = s.id
       WHERE p.id = ? AND (p.assigned_to = ? OR p.id IN (
         SELECT project_id FROM team_assignments WHERE team_member_id = ?
       ))`,
      [projectId, teamId, teamId]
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

// Update project progress (team member can update their assigned projects)
router.put('/projects/:id/progress', auth, authorize('team_member'), async (req, res) => {
  try {
    const teamId = req.user.id;
    const projectId = req.params.id;
    const { progress, status } = req.body;

    // Verify assignment
    const [check] = await pool.execute(
      `SELECT id FROM projects WHERE id = ? AND (assigned_to = ? OR id IN (
        SELECT project_id FROM team_assignments WHERE team_member_id = ?
      ))`,
      [projectId, teamId, teamId]
    );

    if (check.length === 0) {
      return res.status(403).json({ message: 'Access denied' });
    }

    await pool.execute(
      'UPDATE projects SET progress = ?, status = ? WHERE id = ?',
      [progress, status, projectId]
    );

    res.json({ message: 'Progress updated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Send comment to client (only for assigned projects)
router.post('/projects/:id/comments', auth, authorize('team_member'), async (req, res) => {
  try {
    const teamId = req.user.id;
    const projectId = req.params.id;
    const { message, receiver_id } = req.body;

    // Verify assignment
    const [projectCheck] = await pool.execute(
      `SELECT client_id FROM projects WHERE id = ? AND (assigned_to = ? OR id IN (
        SELECT project_id FROM team_assignments WHERE team_member_id = ?
      ))`,
      [projectId, teamId, teamId]
    );

    if (projectCheck.length === 0) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Ensure receiver is the client of this project
    const actualReceiverId = receiver_id || projectCheck[0].client_id;

    const [result] = await pool.execute(
      'INSERT INTO project_comments (project_id, sender_id, receiver_id, message) VALUES (?, ?, ?, ?)',
      [projectId, teamId, actualReceiverId, message]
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
router.put('/comments/:id/read', auth, authorize('team_member'), async (req, res) => {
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

module.exports = router;