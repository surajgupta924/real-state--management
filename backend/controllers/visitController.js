const Visit = require('../models/Visit');
const Property = require('../models/Property');
const sendResponse = require('../utils/apiResponse');
const { notifyAndEmail } = require('../utils/notifications');
const User = require('../models/User');

const createVisit = async (req, res) => {
  const { propertyId, scheduledDate, scheduledTime, message } = req.body;

  const property = await Property.findById(propertyId);
  if (!property) return sendResponse(res, 404, false, 'Property not found');

  const visit = await Visit.create({
    property: propertyId,
    buyer: req.user._id,
    agent: property.agent,
    scheduledDate,
    scheduledTime,
    message,
  });

  const agent = await User.findById(property.agent);
  if (agent) {
    await notifyAndEmail({
      user: agent,
      title: 'New Visit Request',
      message: `${req.user.name} requested a visit on ${scheduledDate} at ${scheduledTime}`,
      type: 'visit',
    });
  }

  sendResponse(res, 201, true, 'Visit request submitted', { visit });
};

const getVisits = async (req, res) => {
  const filter = {};
  if (req.user.role === 'buyer') filter.buyer = req.user._id;
  if (req.user.role === 'agent') filter.agent = req.user._id;
  if (req.query.status) filter.status = req.query.status;

  const visits = await Visit.find(filter)
    .populate('property', 'title address images price')
    .populate('buyer', 'name email phone')
    .populate('agent', 'name email phone')
    .sort('-createdAt');

  sendResponse(res, 200, true, 'Visits fetched', { visits });
};

const updateVisitStatus = async (req, res) => {
  const { status, rejectionReason } = req.body;
  const visit = await Visit.findById(req.params.id).populate('buyer property');
  if (!visit) return sendResponse(res, 404, false, 'Visit not found');

  visit.status = status;
  if (rejectionReason) visit.rejectionReason = rejectionReason;
  await visit.save();

  const buyer = await User.findById(visit.buyer._id || visit.buyer);
  if (buyer) {
    await notifyAndEmail({
      user: buyer,
      title: `Visit ${status.charAt(0).toUpperCase() + status.slice(1)}`,
      message: `Your visit request for "${visit.property.title}" has been ${status}.`,
      type: 'visit',
    });
  }

  sendResponse(res, 200, true, 'Visit updated', { visit });
};

module.exports = { createVisit, getVisits, updateVisitStatus };
