const express = require('express');
const { getWishlist, toggleWishlist } = require('../controllers/wishlistController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.get('/', protect, authorize('buyer'), getWishlist);
router.post('/toggle', protect, authorize('buyer'), toggleWishlist);

module.exports = router;
