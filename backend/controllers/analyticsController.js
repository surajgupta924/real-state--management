const Property = require('../models/Property');
const Lead = require('../models/Lead');
const sendResponse = require('../utils/apiResponse');

const getMostViewedProperties = async (req, res) => {
  const properties = await Property.find({ status: 'approved' })
    .sort('-views')
    .limit(10)
    .select('title views address price images propertyType')
    .populate('agent', 'name');
  sendResponse(res, 200, true, 'Most viewed properties fetched', { properties });
};

const getTopLocations = async (req, res) => {
  const locations = await Property.aggregate([
    { $match: { status: 'approved' } },
    { $group: { _id: '$address.city', count: { $sum: 1 }, avgPrice: { $avg: '$price' } } },
    { $sort: { count: -1 } },
    { $limit: 10 },
  ]);
  sendResponse(res, 200, true, 'Top locations fetched', { locations });
};

const getLeadSources = async (req, res) => {
  const sources = await Lead.aggregate([
    { $group: { _id: '$source', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  sendResponse(res, 200, true, 'Lead sources fetched', { sources });
};

const getConversionFunnel = async (req, res) => {
  const funnel = await Lead.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);
  sendResponse(res, 200, true, 'Conversion funnel fetched', { funnel });
};

const getLeadAnalytics = async (req, res) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [dailyLeads, monthlyLeads] = await Promise.all([
    Lead.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Lead.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 12 },
    ]),
  ]);

  const totalLeads = await Lead.countDocuments();
  const closedLeads = await Lead.countDocuments({ status: 'closed' });

  sendResponse(res, 200, true, 'Lead analytics fetched', {
    dailyLeads,
    monthlyLeads,
    conversionRate: totalLeads ? Math.round((closedLeads / totalLeads) * 100) : 0,
  });
};

const getRevenueAnalytics = async (req, res) => {
  const revenue = await Lead.aggregate([
    { $match: { status: 'closed', closedValue: { $exists: true, $gt: 0 } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$closedAt' } },
        total: { $sum: '$closedValue' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: -1 } },
    { $limit: 12 },
  ]);
  sendResponse(res, 200, true, 'Revenue analytics fetched', { revenue });
};

module.exports = {
  getMostViewedProperties,
  getTopLocations,
  getLeadSources,
  getConversionFunnel,
  getLeadAnalytics,
  getRevenueAnalytics,
};
