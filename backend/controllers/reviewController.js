const Review = require('../models/Review');
const User = require('../models/User');
const sendResponse = require('../utils/apiResponse');

const createReview = async (req, res) => {
  const { propertyId, agentId, rating, comment } = req.body;

  const existing = await Review.findOne({ property: propertyId, buyer: req.user._id });
  if (existing) return sendResponse(res, 400, false, 'You already reviewed this property');

  const review = await Review.create({
    property: propertyId,
    buyer: req.user._id,
    agent: agentId,
    rating,
    comment,
  });

  const reviews = await Review.find({ agent: agentId });
  const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  await User.findByIdAndUpdate(agentId, {
    rating: Math.round(avgRating * 10) / 10,
    reviewCount: reviews.length,
  });

  sendResponse(res, 201, true, 'Review submitted', { review });
};

const getPropertyReviews = async (req, res) => {
  const reviews = await Review.find({ property: req.params.propertyId })
    .populate('buyer', 'name avatar')
    .sort('-createdAt');
  sendResponse(res, 200, true, 'Reviews fetched', { reviews });
};

const getAgentReviews = async (req, res) => {
  const reviews = await Review.find({ agent: req.params.agentId })
    .populate('buyer', 'name avatar')
    .populate('property', 'title')
    .sort('-createdAt');
  sendResponse(res, 200, true, 'Agent reviews fetched', { reviews });
};

module.exports = { createReview, getPropertyReviews, getAgentReviews };
