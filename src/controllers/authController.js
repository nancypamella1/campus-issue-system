const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userModel');
const { success, error } = require('../utils/response');

exports.register = async (req, res) => {
  const { full_name, email, password, role = 'student' } = req.body;
  if (!['student', 'staff'].includes(role)) return error(res, 403, 'Public registration allows only student or staff roles');
  const existing = await userModel.findByEmail(email.toLowerCase());
  if (existing) return error(res, 409, 'Email is already registered');
  const hash = await bcrypt.hash(password, 12);
  const result = await userModel.create(full_name.trim(), email.toLowerCase(), hash, role);
  const user = await userModel.findById(result.insertId);
  return success(res, 201, 'Registration successful', { user });
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await userModel.findByEmail(email.toLowerCase());
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return error(res, 401, 'Invalid email or password');
  }
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h'
  });
  return success(res, 200, 'Login successful', {
    token,
    user: { id: user.id, full_name: user.full_name, email: user.email, role: user.role }
  });
};

exports.profile = async (req, res) => {
  const user = await userModel.findById(req.user.id);
  if (!user) return error(res, 404, 'User not found');
  return success(res, 200, 'Profile retrieved', { user });
};
