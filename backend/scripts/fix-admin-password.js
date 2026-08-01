const bcrypt = require('bcryptjs');
const pool = require('./../config/db');

(async () => {
  try {
    const hash = await bcrypt.hash('Hussein123', 10);
    const [result] = await pool.execute(
      'UPDATE users SET password = ? WHERE email = ? AND role = ?',
      [hash, 'admin@nova.com', 'admin']
    );
    console.log('Updated rows:', result.affectedRows);
  } catch (error) {
    console.error('Error updating admin password:', error);
    process.exit(1);
  } finally {
    await pool.end();
  }
})();
