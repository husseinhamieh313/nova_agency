// Small helpers around the pool. Column and table names always come from the
// rules in the route files, never from the request.
const { InputError } = require('./fields');

const insert = async (db, table, values) => {
  const names = Object.keys(values);
  const [result] = await db.execute(
    `INSERT INTO ${table} (${names.join(', ')}) VALUES (${names.map(() => '?').join(', ')})`,
    Object.values(values)
  );
  return result.insertId;
};

const update = async (db, table, id, values) => {
  const names = Object.keys(values);
  if (!names.length) throw new InputError('Nothing to change.');
  const [result] = await db.execute(
    `UPDATE ${table} SET ${names.map((name) => `${name} = ?`).join(', ')} WHERE id = ?`,
    [...Object.values(values), id]
  );
  return result.affectedRows > 0;
};

const remove = async (db, table, id) => {
  const [result] = await db.execute(`DELETE FROM ${table} WHERE id = ?`, [id]);
  return result.affectedRows > 0;
};

// Saves the order of a list: the first id comes first.
const reorder = async (pool, table, ids) => {
  if (!Array.isArray(ids) || !ids.length || ids.length > 500 || !ids.every(Number.isInteger)) {
    throw new InputError('The new order isn’t valid.');
  }
  await transaction(pool, async (db) => {
    for (const [i, id] of ids.entries()) {
      await db.execute(`UPDATE ${table} SET sort_order = ? WHERE id = ?`, [i + 1, id]);
    }
  });
};

const transaction = async (pool, work) => {
  const db = await pool.getConnection();
  try {
    await db.beginTransaction();
    const result = await work(db);
    await db.commit();
    return result;
  } catch (error) {
    await db.rollback();
    throw error;
  } finally {
    db.release();
  }
};

// Wraps a route so that bad input answers 400 with a readable reason, and
// anything unexpected is logged and answers 500.
const handle = (route) => async (req, res) => {
  try {
    await route(req, res);
  } catch (error) {
    if (error instanceof InputError) return res.status(400).json({ message: error.message });
    if (error.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'That one already exists.' });
    if (error.code === 'ER_NO_REFERENCED_ROW_2') return res.status(400).json({ message: 'That person or service no longer exists.' });
    console.error(`${req.method} ${req.originalUrl}`, error);
    return res.status(500).json({ message: 'Something went wrong on the server. Try again.' });
  }
};

const notFound = (res) => res.status(404).json({ message: 'It no longer exists. Refresh the page.' });

module.exports = { insert, update, remove, reorder, transaction, handle, notFound };
