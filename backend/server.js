const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
require('dotenv').config();
require('./config/jwt-secret');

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

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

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
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => {
  console.log(`🚀 NOVA Agency Server running on port ${PORT}`);
  console.log(`📊 API available at http://localhost:${PORT}/api`);
});

module.exports = app;