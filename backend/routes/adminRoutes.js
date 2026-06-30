const express = require('express');
const {
  getDashboardStats,
  getAgentDashboardStats,
  getUsers,
  toggleBlockUser,
  createAgent,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/dashboard', authorize('admin'), getDashboardStats);
router.get('/agent-dashboard', authorize('agent'), getAgentDashboardStats);
router.get('/users', authorize('admin'), getUsers);
router.patch('/users/:id/toggle-block', authorize('admin'), toggleBlockUser);
router.post('/agents', authorize('admin'), createAgent);

module.exports = router;
