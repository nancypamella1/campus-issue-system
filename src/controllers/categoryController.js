const categoryModel = require('../models/categoryModel');
const { success, error } = require('../utils/response');

exports.create = async (req, res) => {
  const result = await categoryModel.create(req.body.name.trim(), req.body.description?.trim() || null);
  return success(res, 201, 'Category created', { category: await categoryModel.findById(result.insertId) });
};
exports.list = async (req, res) => success(res, 200, 'Categories retrieved', { categories: await categoryModel.list() });
exports.getById = async (req, res) => {
  const category = await categoryModel.findById(req.params.id);
  if (!category) return error(res, 404, 'Category not found');
  return success(res, 200, 'Category retrieved', { category });
};
exports.update = async (req, res) => {
  const existing = await categoryModel.findById(req.params.id);
  if (!existing) return error(res, 404, 'Category not found');
  await categoryModel.update(req.params.id, req.body.name.trim(), req.body.description?.trim() || null);
  return success(res, 200, 'Category updated', { category: await categoryModel.findById(req.params.id) });
};
exports.remove = async (req, res) => {
  const existing = await categoryModel.findById(req.params.id);
  if (!existing) return error(res, 404, 'Category not found');
  try {
    await categoryModel.remove(req.params.id);
  } catch (err) {
    if (err.code === 'ER_ROW_IS_REFERENCED_2') return error(res, 409, 'Category is in use and cannot be deleted');
    throw err;
  }
  return success(res, 200, 'Category deleted');
};
