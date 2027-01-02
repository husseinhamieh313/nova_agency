// Shared by the public site and the dashboard, so both read content the same way.

// MySQL returns JSON columns already parsed; MariaDB (XAMPP) returns a string.
const parseJson = (value, fallback) => {
  if (value === null || value === undefined) return fallback;
  if (typeof value !== 'string') return value;
  try {
    return JSON.parse(value) ?? fallback;
  } catch (error) {
    return fallback;
  }
};

const toService = (row) => {
  const features = parseJson(row.features, []);
  return { ...row, features: Array.isArray(features) ? features : [] };
};

const SERVICE_ORDER = 'ORDER BY sort_order, id';
const PORTFOLIO_ORDER = 'ORDER BY sort_order, is_featured DESC, created_at DESC, id';

const readSettings = async (db) => {
  const [rows] = await db.execute('SELECT name, value FROM site_settings');
  return Object.fromEntries(rows.map((row) => [row.name, parseJson(row.value, null)]));
};

module.exports = { toService, readSettings, SERVICE_ORDER, PORTFOLIO_ORDER };
