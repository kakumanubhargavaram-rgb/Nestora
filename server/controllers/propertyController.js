const ImageKit = require('imagekit');
const Property = require('../models/Property');

const imagekit = new ImageKit({
  publicKey: process.env.IMAGEKIT_PUBLIC_KEY,
  privateKey: process.env.IMAGEKIT_PRIVATE_KEY,
  urlEndpoint: process.env.IMAGEKIT_URL_ENDPOINT,
});

// Upload a buffer to ImageKit and return the URL
const uploadToImageKit = async (buffer, fileName) => {
  const result = await imagekit.upload({
    file: buffer.toString('base64'),
    fileName,
    folder: '/nestora',
  });
  return result.url;
};

// GET /api/properties
const getProperties = async (req, res, next) => {
  try {
    const { search, listingType, propertyType, minPrice, maxPrice, bedrooms, sort } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { city: { $regex: search, $options: 'i' } },
        { locality: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
      ];
    }
    if (listingType) filter.listingType = listingType;
    if (propertyType) filter.propertyType = propertyType;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (bedrooms) filter.bedrooms = Number(bedrooms);

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    if (sort === 'price_desc') sortOption = { price: -1 };

    const properties = await Property.find(filter)
      .sort(sortOption)
      .populate('owner', 'name email phone')
      .lean();

    res.json({ properties });
  } catch (error) {
    next(error);
  }
};

// GET /api/properties/:id
const getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate('owner', 'name email phone')
      .lean();
    if (!property) return res.status(404).json({ message: 'Property not found' });
    res.json({ property });
  } catch (error) {
    next(error);
  }
};

// POST /api/properties
const createProperty = async (req, res, next) => {
  try {
    const {
      title, description, listingType, propertyType,
      price, city, locality, state,
      bedrooms, bathrooms, area,
    } = req.body;

    if (!title || !description || !listingType || !propertyType || !price || !city || !locality || !state) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    // Upload images
    let imageUrls = [];
    if (req.files && req.files.length > 0) {
      if (req.files.length > 4) {
        return res.status(400).json({ message: 'Maximum 4 images allowed' });
      }
      for (const file of req.files) {
        const url = await uploadToImageKit(file.buffer, `${Date.now()}-${file.originalname}`);
        imageUrls.push(url);
      }
    }

    const property = await Property.create({
      title, description, listingType, propertyType,
      price: Number(price), city, locality, state,
      bedrooms: bedrooms ? Number(bedrooms) : undefined,
      bathrooms: bathrooms ? Number(bathrooms) : undefined,
      area: area ? Number(area) : undefined,
      images: imageUrls,
      owner: req.user._id,
    });

    res.status(201).json({ property });
  } catch (error) {
    next(error);
  }
};

// PUT /api/properties/:id
const updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorised to edit this property' });
    }

    const {
      title, description, listingType, propertyType,
      price, city, locality, state,
      bedrooms, bathrooms, area, existingImages,
    } = req.body;

    // Keep existing images that weren't removed
    let imageUrls = [];
    if (existingImages) {
      imageUrls = Array.isArray(existingImages) ? existingImages : [existingImages];
    }

    // Upload new images
    if (req.files && req.files.length > 0) {
      const totalImages = imageUrls.length + req.files.length;
      if (totalImages > 4) {
        return res.status(400).json({ message: 'Maximum 4 images allowed in total' });
      }
      for (const file of req.files) {
        const url = await uploadToImageKit(file.buffer, `${Date.now()}-${file.originalname}`);
        imageUrls.push(url);
      }
    }

    property.title = title || property.title;
    property.description = description || property.description;
    property.listingType = listingType || property.listingType;
    property.propertyType = propertyType || property.propertyType;
    property.price = price ? Number(price) : property.price;
    property.city = city || property.city;
    property.locality = locality || property.locality;
    property.state = state || property.state;
    property.bedrooms = bedrooms !== undefined ? Number(bedrooms) : property.bedrooms;
    property.bathrooms = bathrooms !== undefined ? Number(bathrooms) : property.bathrooms;
    property.area = area !== undefined ? Number(area) : property.area;
    property.images = imageUrls;

    await property.save();
    res.json({ property });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/properties/:id
const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorised to delete this property' });
    }

    await property.deleteOne();
    res.json({ message: 'Property deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// GET /api/properties/my/listings
const getMyListings = async (req, res, next) => {
  try {
    const properties = await Property.find({ owner: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ properties });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyListings,
};
