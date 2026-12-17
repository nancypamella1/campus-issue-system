const { error } = require('../utils/response');

module.exports = (req, res) => error(res, 404, `Route not found: ${req.method} ${req.originalUrl}`);
