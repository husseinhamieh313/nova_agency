const crypto = require('crypto');

// Long enough to also reject every password this repository used to publish.
const MIN_LENGTH = 12;

// Uses ADMIN_PASSWORD when it is set, otherwise makes a random password.
function getAdminPassword() {
  const chosen = (process.env.ADMIN_PASSWORD || '').trim();
  if (!chosen) {
    return { password: crypto.randomBytes(12).toString('base64url'), generated: true };
  }
  if (chosen.length < MIN_LENGTH) {
    throw new Error(`ADMIN_PASSWORD must be at least ${MIN_LENGTH} characters.`);
  }
  return { password: chosen, generated: false };
}

function printAdminLogin({ password, generated }) {
  console.log('🔑 Admin email: admin@nova.com');
  console.log(generated
    ? `🔑 Admin password: ${password}  (save it now, it is not shown again)`
    : '🔑 Admin password: the ADMIN_PASSWORD you set');
}

module.exports = { getAdminPassword, printAdminLogin };
