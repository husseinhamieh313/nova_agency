const mysql = require('mysql2/promise');
const migrate = require('./migrate');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'nova_agency',
  // Deadlines are plain days. As Date objects they shift by a day in time zones
  // ahead of UTC once they are sent to the browser.
  dateStrings: ['DATE'],
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0
});

// Connect, then bring the tables up to date. Keeps trying, so the server can be
// started before XAMPP's MySQL or before the tables exist.
const prepare = async () => {
  try {
    await migrate(pool);
    console.log('✅ MySQL Database Connected Successfully');
  } catch (err) {
    console.error('❌ Database not ready:', err.message);
    console.log('Make sure XAMPP MySQL is running and database is created. Trying again in 10 seconds.');
    setTimeout(prepare, 10000).unref();
  }
};
prepare();

module.exports = pool;
