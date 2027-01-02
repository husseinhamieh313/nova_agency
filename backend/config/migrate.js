// Brings an existing database up to date when the server starts. It only adds
// what is missing and never removes data, so it is safe to run every time.

const sampleProjects = {
  'Luxury Brand Launch': 'A name, a bag and a look for a fashion house that wants to be recognised from across the street.',
  'Tech Startup Growth': 'One bold post format a small team could repeat every day without it getting old.',
  'E-commerce Platform': 'A shop built around a single question per page, so the next step is always obvious.',
  'Restaurant Campaign': 'A dark street, one lit sign and nothing else to read.',
};

const addColumn = async (pool, table, column, definition) => {
  const [found] = await pool.execute(
    'SELECT 1 FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?',
    [table, column]
  );
  if (found.length) return false;
  await pool.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  return true;
};

module.exports = async (pool) => {
  await addColumn(pool, 'services', 'delivery_time', "VARCHAR(60) DEFAULT '1 to 4 weeks'");
  await addColumn(pool, 'services', 'sort_order', 'INT NOT NULL DEFAULT 0');
  await addColumn(pool, 'portfolio', 'is_visible', 'BOOLEAN NOT NULL DEFAULT TRUE');
  await addColumn(pool, 'portfolio', 'sort_order', 'INT NOT NULL DEFAULT 0');

  // The sample projects used to be recognised by their title on the website,
  // which also replaced their description. Both now live in the database.
  if (await addColumn(pool, 'portfolio', 'is_concept', 'BOOLEAN NOT NULL DEFAULT FALSE')) {
    for (const [title, description] of Object.entries(sampleProjects)) {
      await pool.execute('UPDATE portfolio SET is_concept = TRUE, description = ? WHERE title = ?', [description, title]);
    }
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_settings (
      name VARCHAR(50) PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
};
