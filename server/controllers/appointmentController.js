const Appointment = require('../models/Appointment');
const Property = require('../models/Property');

// POST /api/appointments
const createAppointment = async (req, res, next) => {
  try {
    const { propertyId, visitorName, visitorEmail, visitorPhone, viewingDate, viewingTime, message } = req.body;

    if (!propertyId || !visitorName || !visitorEmail || !visitorPhone || !viewingDate || !viewingTime) {
      return res.status(400).json({ message: 'Please fill in all required fields' });
    }

    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    // Prevent past appointments
    const appointmentDateTime = new Date(`${viewingDate}T${viewingTime}`);
    if (appointmentDateTime < new Date()) {
      return res.status(400).json({ message: 'Cannot book an appointment in the past' });
    }

    // Prevent duplicates for same property + date + time (not cancelled)
    const existing = await Appointment.findOne({
      property: propertyId,
      viewingDate: new Date(viewingDate),
      viewingTime,
      status: { $ne: 'Cancelled' },
    });
    if (existing) {
      return res.status(400).json({ message: 'This time slot is already booked for this property' });
    }

    const appointment = await Appointment.create({
      property: propertyId,
      visitorName,
      visitorEmail,
      visitorPhone,
      viewingDate: new Date(viewingDate),
      viewingTime,
      message,
      bookedBy: req.user ? req.user._id : undefined,
    });

    await appointment.populate('property', 'title city locality');

    res.status(201).json({ appointment, message: 'Viewing appointment booked successfully!' });
  } catch (error) {
    next(error);
  }
};

// GET /api/appointments/my
const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ bookedBy: req.user._id })
      .populate('property', 'title city locality images')
      .sort({ viewingDate: 1 })
      .lean();
    res.json({ appointments });
  } catch (error) {
    next(error);
  }
};

// GET /api/appointments/property/:propertyId  (owner only)
const getPropertyAppointments = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.propertyId);
    if (!property) return res.status(404).json({ message: 'Property not found' });

    if (property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorised' });
    }

    const appointments = await Appointment.find({ property: req.params.propertyId })
      .sort({ viewingDate: 1 })
      .lean();

    res.json({ appointments });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/appointments/:id/cancel  (visitor cancels their own)
const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    if (!appointment.bookedBy || appointment.bookedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorised to cancel this appointment' });
    }

    if (appointment.status === 'Cancelled') {
      return res.status(400).json({ message: 'Appointment is already cancelled' });
    }

    appointment.status = 'Cancelled';
    await appointment.save();

    res.json({ appointment, message: 'Appointment cancelled' });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/appointments/:id/status  (property owner updates status)
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Confirmed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const appointment = await Appointment.findById(req.params.id).populate('property');
    if (!appointment) return res.status(404).json({ message: 'Appointment not found' });

    if (appointment.property.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorised' });
    }

    appointment.status = status;
    await appointment.save();

    res.json({ appointment });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAppointment,
  getMyAppointments,
  getPropertyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
};
