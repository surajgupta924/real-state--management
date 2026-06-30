const Property = require('../models/Property');
const sendResponse = require('../utils/apiResponse');
const { uploadToCloudinary, deleteFromCloudinary } = require('../utils/cloudinaryUpload');
const { notifyAndEmail } = require('../utils/notifications');
const User = require('../models/User');

const buildPropertyFilter = (query) => {
  const filter = {};
  const { city, location, propertyType, bedrooms, bathrooms, minPrice, maxPrice, minArea, maxArea, furnished, readyToMove, listingType, search, status } = query;

  if (status) filter.status = status;
  else filter.status = 'approved';

  if (city) filter['address.city'] = new RegExp(city, 'i');
  if (location) filter['address.location'] = new RegExp(location, 'i');
  if (propertyType) filter.propertyType = propertyType;
  if (bedrooms) filter.bedrooms = { $gte: Number(bedrooms) };
  if (bathrooms) filter.bathrooms = { $gte: Number(bathrooms) };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (minArea || maxArea) {
    filter.area = {};
    if (minArea) filter.area.$gte = Number(minArea);
    if (maxArea) filter.area.$lte = Number(maxArea);
  }
  if (furnished) filter.furnished = furnished;
  if (readyToMove === 'true') filter.readyToMove = true;
  if (listingType) filter.listingType = listingType;
  if (search) filter.$text = { $search: search };

  return filter;
};

const getProperties = async (req, res) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 12;
  const sort = req.query.sort || '-createdAt';
  const filter = buildPropertyFilter(req.query);

  if (req.user?.role === 'agent') {
    filter.agent = req.user._id;
    delete filter.status;
    if (req.query.status) filter.status = req.query.status;
  } else if (req.user?.role === 'admin') {
    delete filter.status;
    if (req.query.status) filter.status = req.query.status;
  }

  const [properties, total] = await Promise.all([
    Property.find(filter)
      .populate('agent', 'name email phone avatar rating reviewCount agency')
      .sort(sort)
      .skip((page - 1) * limit)
      .limit(limit),
    Property.countDocuments(filter),
  ]);

  sendResponse(res, 200, true, 'Properties fetched', {
    properties,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
};

const getFeaturedProperties = async (req, res) => {
  const properties = await Property.find({ status: 'approved', isFeatured: true })
    .populate('agent', 'name avatar rating')
    .limit(6)
    .sort('-createdAt');
  sendResponse(res, 200, true, 'Featured properties fetched', { properties });
};

const getPropertyById = async (req, res) => {
  const property = await Property.findById(req.params.id).populate(
    'agent',
    'name email phone avatar rating reviewCount agency bio experience'
  );
  if (!property) return sendResponse(res, 404, false, 'Property not found');

  if (property.status === 'approved') {
    property.views += 1;
    await property.save({ validateBeforeSave: false });
  }

  const similar = await Property.find({
    _id: { $ne: property._id },
    status: 'approved',
    'address.city': property.address.city,
    propertyType: property.propertyType,
  })
    .limit(4)
    .populate('agent', 'name avatar');

  sendResponse(res, 200, true, 'Property fetched', { property, similar });
};

const createProperty = async (req, res) => {
  const propertyData = { ...req.body, agent: req.user._id };
  if (typeof propertyData.address === 'string') propertyData.address = JSON.parse(propertyData.address);
  if (typeof propertyData.amenities === 'string') propertyData.amenities = JSON.parse(propertyData.amenities);
  if (typeof propertyData.coordinates === 'string') propertyData.coordinates = JSON.parse(propertyData.coordinates);

  const images = [];
  if (req.files?.length) {
    for (let i = 0; i < req.files.length; i++) {
      const result = await uploadToCloudinary(req.files[i].buffer);
      images.push({ url: result.secure_url, publicId: result.public_id, isPrimary: i === 0 });
    }
  }
  propertyData.images = images;

  const property = await Property.create(propertyData);

  const admins = await User.find({ role: 'admin' });
  for (const admin of admins) {
    await notifyAndEmail({
      user: admin,
      title: 'New Property Pending Approval',
      message: `Property "${property.title}" submitted by ${req.user.name}`,
      type: 'property',
    });
  }

  sendResponse(res, 201, true, 'Property created', { property });
};

const updateProperty = async (req, res) => {
  let property = await Property.findById(req.params.id);
  if (!property) return sendResponse(res, 404, false, 'Property not found');

  if (req.user.role === 'agent' && property.agent.toString() !== req.user._id.toString()) {
    return sendResponse(res, 403, false, 'Not authorized');
  }

  const updates = { ...req.body };
  if (typeof updates.address === 'string') updates.address = JSON.parse(updates.address);
  if (typeof updates.amenities === 'string') updates.amenities = JSON.parse(updates.amenities);

  if (req.files?.length) {
    for (const file of req.files) {
      const result = await uploadToCloudinary(file.buffer);
      property.images.push({ url: result.secure_url, publicId: result.public_id });
    }
  }

  Object.assign(property, updates);
  if (req.user.role === 'agent') property.status = 'pending';
  await property.save();

  sendResponse(res, 200, true, 'Property updated', { property });
};

const deleteProperty = async (req, res) => {
  const property = await Property.findById(req.params.id);
  if (!property) return sendResponse(res, 404, false, 'Property not found');

  if (req.user.role === 'agent' && property.agent.toString() !== req.user._id.toString()) {
    return sendResponse(res, 403, false, 'Not authorized');
  }

  for (const img of property.images) {
    await deleteFromCloudinary(img.publicId);
  }
  await property.deleteOne();
  sendResponse(res, 200, true, 'Property deleted');
};

const moderateProperty = async (req, res) => {
  const { status, rejectionReason, isFeatured } = req.body;
  const property = await Property.findById(req.params.id).populate('agent');
  if (!property) return sendResponse(res, 404, false, 'Property not found');

  if (status) property.status = status;
  if (rejectionReason) property.rejectionReason = rejectionReason;
  if (isFeatured !== undefined) property.isFeatured = isFeatured;
  await property.save();

  if (property.agent) {
    await notifyAndEmail({
      user: property.agent,
      title: `Property ${status === 'approved' ? 'Approved' : 'Rejected'}`,
      message: `Your property "${property.title}" has been ${status}.`,
      type: 'property',
    });
  }

  sendResponse(res, 200, true, 'Property moderated', { property });
};

const compareProperties = async (req, res) => {
  const ids = (req.query.ids || '').split(',').filter(Boolean);
  if (!ids.length) return sendResponse(res, 400, false, 'Property IDs required');

  const properties = await Property.find({ _id: { $in: ids }, status: 'approved' })
    .populate('agent', 'name email phone avatar rating')
    .limit(4);

  sendResponse(res, 200, true, 'Properties fetched for comparison', { properties });
};

module.exports = {
  getProperties,
  getFeaturedProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  moderateProperty,
  compareProperties,
};
