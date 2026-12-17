const pool = require('../config/database');
const reportModel = require('../models/reportModel');
const { success, error } = require('../utils/response');

exports.update = async (req, res) => {
  const report = await reportModel.findById(req.params.id);
  if (!report) return error(res, 404, 'Report not found');
  if (req.user.role === 'technician') {
    const [assigned] = await pool.query(
      'SELECT id FROM assignments WHERE report_id=? AND technician_id=? LIMIT 1',
      [report.id, req.user.id]);
    if (!assigned[0]) return error(res, 403, 'This report is not assigned to you');
  }
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query('UPDATE reports SET status=? WHERE id=?', [req.body.status, report.id]);
    await connection.query(
      `INSERT INTO status_updates (report_id,updated_by,previous_status,new_status,comment)
       VALUES (?, ?, ?, ?, ?)`,
      [report.id, req.user.id, report.status, req.body.status, req.body.comment.trim()]);
    await connection.commit();
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
  return success(res, 200, 'Report status updated',
    { report: await reportModel.findById(report.id) });
};
exports.history = async (req, res) => {
  const report = await reportModel.findById(req.params.id);
  if (!report) return error(res, 404, 'Report not found');
  if (req.user.role === 'student' || req.user.role === 'staff') {
    if (report.user_id !== req.user.id) return error(res, 403, 'You can only view your own report history');
  } else if (req.user.role === 'technician') {
    const [assigned] = await pool.query(
      'SELECT id FROM assignments WHERE report_id=? AND technician_id=? LIMIT 1',
      [report.id, req.user.id]);
    if (!assigned[0]) return error(res, 403, 'This report is not assigned to you');
  }
  const [history] = await pool.query(
    `SELECT s.*, u.full_name AS updated_by_name
     FROM status_updates s JOIN users u ON u.id=s.updated_by
     WHERE s.report_id=? ORDER BY s.updated_at ASC, s.id ASC`,
    [report.id]);
  return success(res, 200, 'Report history retrieved', { history });
};
