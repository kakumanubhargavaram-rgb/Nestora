const express = require('express');
const {
  createAppointment,
  getMyAppointments,
  getPropertyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
} = require('../controllers/appointmentController');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.post('/', optionalAuth, createAppointment);
router.get('/my', protect, getMyAppointments);
router.get('/property/:propertyId', protect, getPropertyAppointments);
router.patch('/:id/cancel', protect, cancelAppointment);
router.patch('/:id/status', protect, updateAppointmentStatus);

module.exports = router;
