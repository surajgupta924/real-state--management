const sendResponse = require('../utils/apiResponse');

const errorHandler = (err, req, res, next) => {
  console.error(err.stack);

  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return sendResponse(res, 400, false, messages.join(', '));
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return sendResponse(res, 400, false, `${field} already exists`);
  }

  if (err.name === 'CastError') {
    return sendResponse(res, 400, false, 'Invalid ID format');
  }

  return sendResponse(res, err.statusCode || 500, false, err.message || 'Server Error');
};

module.exports = errorHandler;
