const pool = require('../config/database');
const reportModel = require('../models/reportModel');
const categoryModel = require('../models/categoryModel');
const { success, error } = require('../utils/response');

exports.create = async (req, res) => {
  if (!(await categoryModel.findById(req.body.category_id))) return error(res, 404, 'Category not found');
  const result = await reportModel.create(
    req.user.id, req.body.category_id, req.body.title.trim(), req.body.description.trim(),
    req.body.location.trim(), req.body.priority || 'medium'
  );
  return success(res, 201, 'Report created', { report: await reportModel.findById(result.insertId) });
};
exports.list = async (req, res) => {
  const page = Math.max(Number(req.query.page || 1), 1);
  const limit = Math.min(Math.max(Number(req.query.limit || 20), 1), 100);
  const result = await reportModel.list({
    user: req.user, status: req.query.status, priority: req.query.priority,
    categoryId: req.query.category_id, page, limit
  });
  return success(res, 200, 'Reports retrieved', {
    reports: result.rows,
    pagination: { page, limit, total: result.total, pages: Math.ceil(result.total / limit) }
  });
};
exports.getById = async (req, res) => {
  const report = await reportModel.findById(req.params.id);
  if (!report) return error(res, 404, 'Report not found');
  if (req.user.role === 'student' || req.user.role === 'staff') {
    if (report.user_id !== req.user.id) return error(res, 403, 'You can only access your own reports');
  } else if (req.user.role === 'technician') {
    const [rows] = await pool.query('SELECT id FROM assignments WHERE report_id=? AND technician_id=? LIMIT 1',
      [report.id, req.user.id]);
    if (!rows[0]) return error(res, 403, 'This report is not assigned to you');
  }
  return success(res, 200, 'Report retrieved', { report });
};
exports.update = async (req, res) => {
  const report = await reportModel.findById(req.params.id);
  if (!report) return error(res, 404, 'Report not found');
  if (report.user_id !== req.user.id) return error(res, 403, 'You can only update your own reports');
  if (report.status !== 'pending') return error(res, 409, 'Only pending reports can be updated');
  if (req.body.category_id && !(await categoryModel.findById(req.body.category_id))) return error(res, 404, 'Category not found');
  const fields = {};
  ['category_id','title','description','location','priority'].forEach(key => {
    if (req.body[key] !== undefined) fields[key] = typeof req.body[key] === 'string' ? req.body[key].trim() : req.body[key];
  });
  if (!Object.keys(fields).length) return error(res, 400, 'No supported fields supplied');
  await reportModel.update(report.id, fields);
  return success(res, 200, 'Report updated', { report: await reportModel.findById(report.id) });
};
exports.remove = async (req, res) => {
  const report = await reportModel.findById(req.params.id);
  if (!report) return error(res, 404, 'Report not found');
  if (report.user_id !== req.user.id) return error(res, 403, 'You can only delete your own reports');
  if (report.status !== 'pending') return error(res, 409, 'Only pending reports can be deleted');
  await reportModel.remove(report.id);
  return success(res, 200, 'Report deleted');
};
