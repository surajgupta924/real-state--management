const jwt = require('jsonwebtoken');
const User = require('../models/User');
const sendResponse = require('../utils/apiResponse');

const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return sendResponse(res, 401, false, 'Not authorized, no token');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return sendResponse(res, 401, false, 'User not found');
    if (user.isBlocked) return sendResponse(res, 403, false, 'Account is blocked');
    req.user = user;
    next();
  } catch {
    return sendResponse(res, 401, false, 'Not authorized, token invalid or expired');
  }
};

const authorize = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return sendResponse(res, 403, false, `Role '${req.user.role}' is not authorized`);
  }
  next();
};

module.exports = { protect, authorize };
