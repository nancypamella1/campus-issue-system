const pool = require('../config/database');

exports.findByEmail = async email =>
  (await pool.query('SELECT * FROM users WHERE email = ? LIMIT 1', [email]))[0][0] || null;
exports.findById = async id =>
  (await pool.query('SELECT id, full_name, email, role, created_at, updated_at FROM users WHERE id = ? LIMIT 1', [id]))[0][0] || null;
exports.create = async (fullName, email, password, role) =>
  (await pool.query('INSERT INTO users (full_name, email, password, role) VALUES (?, ?, ?, ?)',
    [fullName, email, password, role]))[0];
exports.list = async (limit, offset) =>
  (await pool.query(
    'SELECT id, full_name, email, role, created_at, updated_at FROM users ORDER BY id LIMIT ? OFFSET ?',
    [limit, offset]))[0];
exports.count = async () => (await pool.query('SELECT COUNT(*) AS total FROM users'))[0][0].total;
exports.update = async (id, fields) => {
  const keys = Object.keys(fields);
  if (!keys.length) return;
  await pool.query(`UPDATE users SET ${keys.map(key => `\`${key}\` = ?`).join(', ')} WHERE id = ?`,
    [...keys.map(key => fields[key]), id]);
};
exports.remove = async id => (await pool.query('DELETE FROM users WHERE id = ?', [id]))[0];
