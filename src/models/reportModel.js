const pool = require('../config/database');

exports.findById = async id =>
  (await pool.query(`SELECT r.*, c.name AS category_name, u.full_name AS reporter_name
    FROM reports r JOIN categories c ON c.id=r.category_id JOIN users u ON u.id=r.user_id
    WHERE r.id=? LIMIT 1`, [id]))[0][0] || null;
exports.create = async (userId, categoryId, title, description, location, priority) =>
  (await pool.query(`INSERT INTO reports (user_id,category_id,title,description,location,priority)
    VALUES (?, ?, ?, ?, ?, ?)`, [userId, categoryId, title, description, location, priority]))[0];
exports.update = async (id, values) => {
  const keys = Object.keys(values);
  await pool.query(`UPDATE reports SET ${keys.map(key => `\`${key}\`=?`).join(', ')} WHERE id=?`,
    [...keys.map(key => values[key]), id]);
};
exports.remove = async id => (await pool.query('DELETE FROM reports WHERE id=?', [id]))[0];
exports.list = async ({ user, status, priority, categoryId, page, limit }) => {
  const clauses = [];
  const params = [];
  if (user.role === 'student' || user.role === 'staff') {
    clauses.push('r.user_id = ?'); params.push(user.id);
  } else if (user.role === 'technician') {
    clauses.push(`EXISTS (SELECT 1 FROM assignments a WHERE a.report_id=r.id AND a.technician_id=?)`);
    params.push(user.id);
  }
  if (status) { clauses.push('r.status = ?'); params.push(status); }
  if (priority) { clauses.push('r.priority = ?'); params.push(priority); }
  if (categoryId) { clauses.push('r.category_id = ?'); params.push(categoryId); }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const base = `FROM reports r JOIN categories c ON c.id=r.category_id JOIN users u ON u.id=r.user_id ${where}`;
  const count = (await pool.query(`SELECT COUNT(*) AS total ${base}`, params))[0][0].total;
  const rows = (await pool.query(
    `SELECT r.*, c.name AS category_name, u.full_name AS reporter_name ${base}
     ORDER BY r.created_at DESC LIMIT ? OFFSET ?`,
    [...params, limit, (page - 1) * limit]))[0];
  return { rows, total: count };
};
