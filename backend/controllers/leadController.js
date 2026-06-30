const Lead = require('../models/Lead');
const Property = require('../models/Property');
const sendResponse = require('../utils/apiResponse');
const { notifyAndEmail } = require('../utils/notifications');

const createLead = async (req, res) => {
  const { name, email, phone, message, propertyId, source } = req.body;

  let agent = null;
  if (propertyId) {
    const property = await Property.findById(propertyId);
    if (property) agent = property.agent;
  }

  const lead = await Lead.create({
    name,
    email,
    phone,
    message,
    property: propertyId,
    buyer: req.user?._id,
    agent,
    source: source || 'website',
  });

  if (agent) {
    const User = require('../models/User');
    const agentUser = await User.findById(agent);
    if (agentUser) {
      await notifyAndEmail({
        user: agentUser,
        title: 'New Lead Received',
        message: `${name} inquired about a property. Contact: ${phone}`,
        type: 'lead',
      });
    }
  }

  sendResponse(res, 201, true, 'Inquiry submitted successfully', { lead });
};

const getLeads = async (req, res) => {
  const filter = {};
  if (req.user.role === 'agent') filter.agent = req.user._id;
  if (req.user.role === 'buyer') filter.buyer = req.user._id;
  if (req.query.status) filter.status = req.query.status;

  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 20;

  const [leads, total] = await Promise.all([
    Lead.find(filter)
      .populate('property', 'title price address images')
      .populate('buyer', 'name email phone')
      .populate('agent', 'name email')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit),
    Lead.countDocuments(filter),
  ]);

  sendResponse(res, 200, true, 'Leads fetched', {
    leads,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
};

const getLeadById = async (req, res) => {
  const lead = await Lead.findById(req.params.id)
    .populate('property')
    .populate('buyer', 'name email phone')
    .populate('agent', 'name email phone')
    .populate('notes.createdBy', 'name')
    .populate('followUps.createdBy', 'name');

  if (!lead) return sendResponse(res, 404, false, 'Lead not found');
  sendResponse(res, 200, true, 'Lead fetched', { lead });
};

const updateLeadStatus = async (req, res) => {
  const { status, closedValue } = req.body;
  const lead = await Lead.findById(req.params.id);
  if (!lead) return sendResponse(res, 404, false, 'Lead not found');

  lead.status = status;
  if (status === 'closed') {
    lead.closedAt = new Date();
    if (closedValue) lead.closedValue = closedValue;
  }
  await lead.save();

  sendResponse(res, 200, true, 'Lead status updated', { lead });
};

const addLeadNote = async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return sendResponse(res, 404, false, 'Lead not found');

  lead.notes.push({ content: req.body.content, createdBy: req.user._id });
  await lead.save();

  sendResponse(res, 200, true, 'Note added', { lead });
};

const scheduleFollowUp = async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return sendResponse(res, 404, false, 'Lead not found');

  lead.followUps.push({
    scheduledAt: req.body.scheduledAt,
    note: req.body.note,
    createdBy: req.user._id,
  });
  await lead.save();

  sendResponse(res, 200, true, 'Follow-up scheduled', { lead });
};

const assignLead = async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) return sendResponse(res, 404, false, 'Lead not found');

  lead.agent = req.body.agentId;
  await lead.save();

  sendResponse(res, 200, true, 'Lead assigned', { lead });
};

module.exports = {
  createLead,
  getLeads,
  getLeadById,
  updateLeadStatus,
  addLeadNote,
  scheduleFollowUp,
  assignLead,
};
