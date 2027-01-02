const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  // FIX: react-scripts (CRA) defaults to port 3000 when no PORT env var is
  // set, but the previous whitelist only allowed 3002/5100. Unless the
  // frontend is explicitly started with PORT=3002, requests were blocked by
  // CORS. Added localhost:3000 so the app works with either default.
  origin: ['http://localhost:3000', 'http://localhost:3002', 'http://localhost:5100'],
  credentials: true
}));

// Rate limiting. The dashboard makes a few requests per page, so the general
// limit has to leave room for a day's work; the forms that anyone can submit
// have their own, much lower one.
const limit = (max) => rateLimit({ windowMs: 15 * 60 * 1000, max, message: { message: 'Too many attempts. Wait a few minutes and try again.' } });
app.use(limit(1500));
app.use(['/api/auth/login', '/api/auth/register'], limit(20));
app.use('/api/public/contact', limit(10));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Pictures uploaded in the dashboard. The website runs on another address, so
// it has to be allowed to show them.
app.use('/uploads', express.static(path.join(__dirname, 'uploads'), {
  maxAge: '365d',
  immutable: true,
  setHeaders: (res) => res.set('Cross-Origin-Resource-Policy', 'cross-origin')
}));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/team', require('./routes/team'));
app.use('/api/client', require('./routes/client'));
app.use('/api/public', require('./routes/public'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling
app.use((err, req, res, next) => {
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ message: 'That file is too big. Keep it under 8 MB.' });
  }
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 NOVA Agency Server running on port ${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
});

module.exports = app;