const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const auth = async (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: 'Token is not valid' });
  }

  try {
    const [users] = await pool.execute(
      'SELECT id, full_name, email, role, avatar, position, is_active FROM users WHERE id = ?',
      [decoded.id]
    );

    if (users.length === 0) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    if (!users[0].is_active) {
      return res.status(401).json({ message: 'Account is deactivated' });
    }

    req.user = users[0];
    next();
  } catch (error) {
    // The database is unreachable. That says nothing about the token, so don't
    // answer 401, which signs people out.
    console.error('Auth error:', error.message);
    res.status(503).json({ message: 'The server is busy. Try again in a moment.' });
  }
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Insufficient permissions' });
    }
    next();
  };
};

module.exports = { auth, authorize };