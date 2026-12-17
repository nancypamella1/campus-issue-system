const jwt = require('jsonwebtoken');
const { error } = require('../utils/response');

module.exports.authenticate = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return error(res, 401, 'Authentication required');
  }

  try {
    req.user = jwt.verify(header.slice(7), process.env.JWT_SECRET);
    return next();
  } catch (err) {
    return error(res, 401, err.name === 'TokenExpiredError' ? 'Token expired' : 'Invalid token');
  }
};

module.exports.authorize = (...roles) => (req, res, next) =>
  roles.includes(req.user.role)
    ? next()
    : error(res, 403, 'You do not have permission to perform this action');
