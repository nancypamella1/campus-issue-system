const { validationResult } = require('express-validator');
const { error } = require('../utils/response');

module.exports.validate = (req, res, next) => {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return error(res, 400, 'Validation failed', result.array().map(item => ({
      field: item.path,
      message: item.msg
    })));
  }
  return next();
};
