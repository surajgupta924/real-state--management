const express = require('express');
const { createReview, getPropertyReviews, getAgentReviews } = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/property/:propertyId', getPropertyReviews);
router.get('/agent/:agentId', getAgentReviews);
router.post('/', protect, authorize('buyer'), createReview);

module.exports = router;
