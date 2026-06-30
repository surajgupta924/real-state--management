const User = require('../models/User');
const Property = require('../models/Property');
const Lead = require('../models/Lead');
const Visit = require('../models/Visit');
const sendResponse = require('../utils/apiResponse');

const getDashboardStats = async (req, res) => {
  const [
    totalUsers,
    totalAgents,
    totalBuyers,
    totalProperties,
    pendingProperties,
    totalLeads,
    closedLeads,
    totalVisits,
    pendingVisits,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ role: 'agent' }),
    User.countDocuments({ role: 'buyer' }),
    Property.countDocuments(),
    Property.countDocuments({ status: 'pending' }),
    Lead.countDocuments(),
    Lead.countDocuments({ status: 'closed' }),
    Visit.countDocuments(),
    Visit.countDocuments({ status: 'pending' }),
  ]);

  const closedRevenue = await Lead.aggregate([
    { $match: { status: 'closed', closedValue: { $exists: true } } },
    { $group: { _id: null, total: { $sum: '$closedValue' } } },
  ]);

  sendResponse(res, 200, true, 'Dashboard stats fetched', {
    stats: {
      totalUsers,
      totalAgents,
      totalBuyers,
      totalProperties,
      pendingProperties,
      totalLeads,
      closedLeads,
      totalVisits,
      pendingVisits,
      revenue: closedRevenue[0]?.total || 0,
      conversionRate: totalLeads ? Math.round((closedLeads / totalLeads) * 100) : 0,
    },
  });
};

const getAgentDashboardStats = async (req, res) => {
  const agentId = req.user._id;
  const [totalLeads, activeListings, siteVisits, closedDeals] = await Promise.all([
    Lead.countDocuments({ agent: agentId }),
    Property.countDocuments({ agent: agentId, status: 'approved' }),
    Visit.countDocuments({ agent: agentId }),
    Lead.countDocuments({ agent: agentId, status: 'closed' }),
  ]);

  const leadsByStatus = await Lead.aggregate([
    { $match: { agent: agentId } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  sendResponse(res, 200, true, 'Agent stats fetched', {
    stats: { totalLeads, activeListings, siteVisits, closedDeals, leadsByStatus },
  });
};

const getUsers = async (req, res) => {
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  const users = await User.find(filter).select('-password -refreshToken').sort('-createdAt');
  sendResponse(res, 200, true, 'Users fetched', { users });
};

const toggleBlockUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return sendResponse(res, 404, false, 'User not found');
  if (user.role === 'admin') return sendResponse(res, 403, false, 'Cannot block admin');

  user.isBlocked = !user.isBlocked;
  await user.save();
  sendResponse(res, 200, true, `User ${user.isBlocked ? 'blocked' : 'unblocked'}`, { user });
};

const createAgent = async (req, res) => {
  const { name, email, password, phone, licenseNumber, agency } = req.body;
  const existing = await User.findOne({ email });
  if (existing) return sendResponse(res, 400, false, 'Email already exists');

  const agent = await User.create({
    name,
    email,
    password,
    phone,
    role: 'agent',
    licenseNumber,
    agency,
  });

  sendResponse(res, 201, true, 'Agent created', {
    agent: { id: agent._id, name: agent.name, email: agent.email, role: agent.role },
  });
};

module.exports = {
  getDashboardStats,
  getAgentDashboardStats,
  getUsers,
  toggleBlockUser,
  createAgent,
};
