const express = require('express');
const {
  getProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getMyListings,
} = require('../controllers/propertyController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', getProperties);
router.get('/my/listings', protect, getMyListings);
router.get('/:id', getPropertyById);
router.post('/', protect, upload.array('images', 4), createProperty);
router.put('/:id', protect, upload.array('images', 4), updateProperty);
router.delete('/:id', protect, deleteProperty);

module.exports = router;
