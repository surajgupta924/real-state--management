const Wishlist = require('../models/Wishlist');
const sendResponse = require('../utils/apiResponse');

const getWishlist = async (req, res) => {
  let wishlist = await Wishlist.findOne({ buyer: req.user._id }).populate({
    path: 'properties',
    populate: { path: 'agent', select: 'name avatar rating' },
  });

  if (!wishlist) {
    wishlist = await Wishlist.create({ buyer: req.user._id, properties: [] });
  }

  sendResponse(res, 200, true, 'Wishlist fetched', { wishlist });
};

const toggleWishlist = async (req, res) => {
  const { propertyId } = req.body;
  let wishlist = await Wishlist.findOne({ buyer: req.user._id });

  if (!wishlist) {
    wishlist = await Wishlist.create({ buyer: req.user._id, properties: [propertyId] });
    return sendResponse(res, 200, true, 'Added to wishlist', { wishlist, added: true });
  }

  const index = wishlist.properties.indexOf(propertyId);
  if (index > -1) {
    wishlist.properties.splice(index, 1);
    await wishlist.save();
    return sendResponse(res, 200, true, 'Removed from wishlist', { wishlist, added: false });
  }

  wishlist.properties.push(propertyId);
  await wishlist.save();
  sendResponse(res, 200, true, 'Added to wishlist', { wishlist, added: true });
};

module.exports = { getWishlist, toggleWishlist };
