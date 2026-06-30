const jwt = require('jsonwebtoken');
const User = require('../models/User');
const sendResponse = require('../utils/apiResponse');
const { generateAccessToken, generateRefreshToken } = require('../utils/generateTokens');

const setTokenCookies = (res, accessToken, refreshToken) => {
  const isProd = process.env.NODE_ENV === 'production';
  res.cookie('accessToken', accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const register = async (req, res) => {
  const { name, email, password, phone, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return sendResponse(res, 400, false, 'Email already registered');

  const allowedRole = role === 'agent' ? 'agent' : 'buyer';
  const user = await User.create({ name, email, password, phone, role: allowedRole });

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  setTokenCookies(res, accessToken, refreshToken);

  sendResponse(res, 201, true, 'Registration successful', {
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
    accessToken,
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password +refreshToken');
  if (!user || !(await user.comparePassword(password))) {
    return sendResponse(res, 401, false, 'Invalid email or password');
  }
  if (user.isBlocked) return sendResponse(res, 403, false, 'Account is blocked');

  const accessToken = generateAccessToken(user._id);
  const refreshToken = generateRefreshToken(user._id);
  user.refreshToken = refreshToken;
  await user.save({ validateBeforeSave: false });

  setTokenCookies(res, accessToken, refreshToken);

  sendResponse(res, 200, true, 'Login successful', {
    user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
    accessToken,
  });
};

const refreshAccessToken = async (req, res) => {
  const token = req.cookies?.refreshToken || req.body.refreshToken;
  if (!token) return sendResponse(res, 401, false, 'Refresh token required');

  try {
    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('+refreshToken');
    if (!user || user.refreshToken !== token) {
      return sendResponse(res, 401, false, 'Invalid refresh token');
    }

    const accessToken = generateAccessToken(user._id);
    setTokenCookies(res, accessToken, user.refreshToken);

    sendResponse(res, 200, true, 'Token refreshed', { accessToken });
  } catch {
    return sendResponse(res, 401, false, 'Invalid refresh token');
  }
};

const logout = async (req, res) => {
  if (req.user) {
    req.user.refreshToken = undefined;
    await req.user.save({ validateBeforeSave: false });
  }
  res.clearCookie('accessToken');
  res.clearCookie('refreshToken');
  sendResponse(res, 200, true, 'Logged out successfully');
};

const getMe = async (req, res) => {
  sendResponse(res, 200, true, 'Profile fetched', { user: req.user });
};

const updateProfile = async (req, res) => {
  const allowed = ['name', 'phone', 'avatar', 'address', 'city', 'bio', 'agency', 'licenseNumber', 'experience', 'preferences'];
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) req.user[field] = req.body[field];
  });
  await req.user.save();
  sendResponse(res, 200, true, 'Profile updated', { user: req.user });
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    return sendResponse(res, 400, false, 'Current password is incorrect');
  }
  user.password = newPassword;
  await user.save();
  sendResponse(res, 200, true, 'Password changed successfully');
};

module.exports = { register, login, refreshAccessToken, logout, getMe, updateProfile, changePassword };
