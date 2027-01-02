// Sets a new password for the admin account: npm run set-admin-password
const bcrypt = require('bcryptjs');
const pool = require('./../config/db');
const { getAdminPassword, printAdminLogin } = require('./admin-password');

(async () => {
  try {
    const admin = getAdminPassword();
    const hash = await bcrypt.hash(admin.password, 10);
    const [result] = await pool.execute(
      'UPDATE users SET password = ? WHERE email = ? AND role = ?',
      [hash, 'admin@nova.com', 'admin']
    );
    if (result.affectedRows === 0) {
      throw new Error('No admin account with the email admin@nova.com was found.');
    }
    printAdminLogin(admin);
  } catch (error) {
    console.error('Error updating admin password:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
