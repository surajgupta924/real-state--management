const Notification = require('../models/Notification');
const sendEmail = require('./sendEmail');

const createNotification = async ({ userId, title, message, type = 'system', link }) => {
  await Notification.create({ user: userId, title, message, type, link });
};

const notifyAndEmail = async ({ user, title, message, type, link }) => {
  await createNotification({ userId: user._id, title, message, type, link });
  if (user.email) {
    await sendEmail({
      to: user.email,
      subject: title,
      html: `<p>${message}</p>${link ? `<p><a href="${link}">View Details</a></p>` : ''}`,
    });
  }
};

module.exports = { createNotification, notifyAndEmail };
