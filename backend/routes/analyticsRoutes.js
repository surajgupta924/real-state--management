const express = require('express');
const {
  getMostViewedProperties,
  getTopLocations,
  getLeadSources,
  getConversionFunnel,
  getLeadAnalytics,
  getRevenueAnalytics,
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/most-viewed', getMostViewedProperties);
router.get('/top-locations', getTopLocations);
router.get('/lead-sources', getLeadSources);
router.get('/conversion-funnel', getConversionFunnel);
router.get('/leads', getLeadAnalytics);
router.get('/revenue', getRevenueAnalytics);

module.exports = router;
