const Notification = require('../models/Notification');
const sendResponse = require('../utils/apiResponse');

const getNotifications = async (req, res) => {
  const notifications = await Notification.find({ user: req.user._id })
    .sort('-createdAt')
    .limit(50);
  const unreadCount = await Notification.countDocuments({ user: req.user._id, isRead: false });
  sendResponse(res, 200, true, 'Notifications fetched', { notifications, unreadCount });
};

const markAsRead = async (req, res) => {
  await Notification.findByIdAndUpdate(req.params.id, { isRead: true });
  sendResponse(res, 200, true, 'Notification marked as read');
};

const markAllAsRead = async (req, res) => {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  sendResponse(res, 200, true, 'All notifications marked as read');
};

module.exports = { getNotifications, markAsRead, markAllAsRead };
