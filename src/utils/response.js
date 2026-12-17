const success = (res, statusCode, message, data = undefined) =>
  res.status(statusCode).json({ success: true, message, ...(data !== undefined ? { data } : {}) });

const error = (res, statusCode, message, errors = undefined) =>
  res.status(statusCode).json({ success: false, message, ...(errors ? { errors } : {}) });

module.exports = { success, error };
