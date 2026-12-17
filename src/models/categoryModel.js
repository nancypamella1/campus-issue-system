const pool = require('../config/database');

exports.findById = async id =>
  (await pool.query('SELECT * FROM categories WHERE id = ? LIMIT 1', [id]))[0][0] || null;
exports.list = async () => (await pool.query('SELECT * FROM categories ORDER BY name'))[0];
exports.create = async (name, description) =>
  (await pool.query('INSERT INTO categories (name, description) VALUES (?, ?)', [name, description]))[0];
exports.update = async (id, name, description) =>
  (await pool.query('UPDATE categories SET name = ?, description = ? WHERE id = ?', [name, description, id]))[0];
exports.remove = async id => (await pool.query('DELETE FROM categories WHERE id = ?', [id]))[0];
