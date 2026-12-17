const pool = require('../config/database');
const reportModel = require('../models/reportModel');
const userModel = require('../models/userModel');
const { success, error } = require('../utils/response');

exports.create = async (req, res) => {
  const report = await reportModel.findById(req.body.report_id);
  if (!report) return error(res, 404, 'Report not found');
  const technician = await userModel.findById(req.body.technician_id);
  if (!technician) return error(res, 404, 'Technician not found');
  if (technician.role !== 'technician') return error(res, 400, 'Selected user is not a technician');
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [existing] = await connection.query(
      'SELECT id FROM assignments WHERE report_id=? AND technician_id=? LIMIT 1',
      [report.id, technician.id]);
    if (existing[0]) {
      await connection.rollback();
      return error(res, 409, 'This technician is already assigned to the report');
    }
    const [assignment] = await connection.query(
      'INSERT INTO assignments (report_id, technician_id, assigned_by) VALUES (?, ?, ?)',
      [report.id, technician.id, req.user.id]);
    if (report.status === 'pending') {
      await connection.query('UPDATE reports SET status=? WHERE id=?', ['assigned', report.id]);
      await connection.query(
        `INSERT INTO status_updates (report_id,updated_by,previous_status,new_status,comment)
         VALUES (?, ?, ?, ?, ?)`,
        [report.id, req.user.id, report.status, 'assigned', 'Technician assigned by administrator']);
    }
    await connection.commit();
    const [row] = await connection.query(
      `SELECT a.*, r.title AS report_title, u.full_name AS technician_name
       FROM assignments a JOIN reports r ON r.id=a.report_id JOIN users u ON u.id=a.technician_id
       WHERE a.id=?`, [assignment.insertId]);
    return success(res, 201, 'Technician assigned', { assignment: row[0] });
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
};
exports.list = async (req, res) => {
  let sql = `SELECT a.*, r.title AS report_title, u.full_name AS technician_name
    FROM assignments a JOIN reports r ON r.id=a.report_id JOIN users u ON u.id=a.technician_id`;
  const params = [];
  if (req.user.role === 'technician') {
    sql += ' WHERE a.technician_id=?';
    params.push(req.user.id);
  }
  sql += ' ORDER BY a.assigned_at DESC';
  const [rows] = await pool.query(sql, params);
  return success(res, 200, 'Assignments retrieved', { assignments: rows });
};
exports.getById = async (req, res) => {
  const [rows] = await pool.query(
    `SELECT a.*, r.title AS report_title, u.full_name AS technician_name
     FROM assignments a JOIN reports r ON r.id=a.report_id JOIN users u ON u.id=a.technician_id
     WHERE a.id=? LIMIT 1`, [req.params.id]);
  if (!rows[0]) return error(res, 404, 'Assignment not found');
  if (req.user.role === 'technician' && rows[0].technician_id !== req.user.id) {
    return error(res, 403, 'This assignment does not belong to you');
  }
  return success(res, 200, 'Assignment retrieved', { assignment: rows[0] });
};
