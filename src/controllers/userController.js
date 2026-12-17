const userModel = require('../models/userModel');
const bcrypt = require('bcrypt');
const { success, error } = require('../utils/response');

exports.list = async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Math.min(Number(req.query.limit || 20), 100);
  const users = await userModel.list(limit, (page - 1) * limit);
  const total = await userModel.count();
  return success(res, 200, 'Users retrieved', { users, pagination: { page, limit, total } });
};
exports.getById = async (req, res) => {
  const user = await userModel.findById(req.params.id);
  if (!user) return error(res, 404, 'User not found');
  return success(res, 200, 'User retrieved', { user });
};
exports.update = async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id && req.body.role) return error(res, 403, 'You cannot change your own role');
  const fields = {};
  if (req.body.full_name) fields.full_name = req.body.full_name.trim();
  if (req.body.email) fields.email = req.body.email.toLowerCase();
  if (req.body.role) fields.role = req.body.role;
  if (req.body.password) fields.password = await bcrypt.hash(req.body.password, 12);
  if (!Object.keys(fields).length) return error(res, 400, 'No supported fields supplied');
  const existing = await userModel.findById(id);
  if (!existing) return error(res, 404, 'User not found');
  await userModel.update(id, fields);
  return success(res, 200, 'User updated', { user: await userModel.findById(id) });
};
exports.remove = async (req, res) => {
  const id = Number(req.params.id);
  if (id === req.user.id) return error(res, 403, 'You cannot delete your own account');
  const existing = await userModel.findById(id);
  if (!existing) return error(res, 404, 'User not found');
  await userModel.remove(id);
  return success(res, 200, 'User deleted');
};
