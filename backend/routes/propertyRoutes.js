const express = require('express');
const {
  getProperties,
  getFeaturedProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  moderateProperty,
  compareProperties,
} = require('../controllers/propertyController');
const { protect, authorize } = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/featured', getFeaturedProperties);
router.get('/compare', compareProperties);
router.get('/', optionalAuth, getProperties);
router.get('/:id', getPropertyById);

router.post('/', protect, authorize('agent', 'admin'), upload.array('images', 10), createProperty);
router.put('/:id', protect, authorize('agent', 'admin'), upload.array('images', 10), updateProperty);
router.delete('/:id', protect, authorize('agent', 'admin'), deleteProperty);
router.patch('/:id/moderate', protect, authorize('admin'), moderateProperty);

module.exports = router;
