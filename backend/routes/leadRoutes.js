const express = require('express');
const {
  createLead,
  getLeads,
  getLeadById,
  updateLeadStatus,
  addLeadNote,
  scheduleFollowUp,
  assignLead,
} = require('../controllers/leadController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', createLead);
router.get('/', protect, authorize('admin', 'agent', 'buyer'), getLeads);
router.get('/:id', protect, authorize('admin', 'agent'), getLeadById);
router.patch('/:id/status', protect, authorize('admin', 'agent'), updateLeadStatus);
router.post('/:id/notes', protect, authorize('admin', 'agent'), addLeadNote);
router.post('/:id/follow-ups', protect, authorize('admin', 'agent'), scheduleFollowUp);
router.patch('/:id/assign', protect, authorize('admin'), assignLead);

module.exports = router;
