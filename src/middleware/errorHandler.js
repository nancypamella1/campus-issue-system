const { error } = require('../utils/response');

module.exports = (err, req, res, next) => {
  if (err && err.code === 'ER_DUP_ENTRY') {
    return error(res, 409, 'A resource with this value already exists');
  }
  if (err && err.code && err.code.startsWith('ER_')) {
    return error(res, 500, 'Database operation failed');
  }
  console.error(err);
  return error(res, err.statusCode || 500, err.message || 'Internal server error');
};
