const express = require('express');
const { createVisit, getVisits, updateVisitStatus } = require('../controllers/visitController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('buyer'), createVisit);
router.get('/', protect, authorize('buyer', 'agent', 'admin'), getVisits);
router.patch('/:id/status', protect, authorize('agent', 'admin'), updateVisitStatus);

module.exports = router;
