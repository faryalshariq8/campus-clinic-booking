const mongoose = require('mongoose');
const Booking = require('../models/Booking');
const Resource = require('../models/Resource');

const VALID_TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

/**
 * POST /api/v1/bookings
 * Student-only: create an appointment for a clinic slot.
 * Returns 201 on success, 409 if slot is already taken, 422 if invalid data.
 */
async function createBooking(req, res, next) {
  try {
    const { resourceId, reason, notes } = req.body || {};

    if (!resourceId || !mongoose.Types.ObjectId.isValid(resourceId)) {
      return res.status(422).json({ message: 'A valid clinic slot (resourceId) is required' });
    }

    if (!reason || typeof reason !== 'string' || reason.trim().length < 3) {
      return res.status(422).json({ message: 'Appointment reason must be at least 3 characters' });
    }

    const existingResource = await Resource.findById(resourceId);
    if (!existingResource) {
      return res.status(404).json({ message: 'Clinic slot not found' });
    }

    // Atomically claim the slot only if it is currently available
    const claimedSlot = await Resource.findOneAndUpdate(
      { _id: resourceId, isAvailable: true },
      { $set: { isAvailable: false } },
      { new: true }
    );

    if (!claimedSlot) {
      const io = req.app.get('io');
      if (io) {
        io.emit('booking:conflict', { resourceId, message: 'Slot already taken' });
      }
      return res.status(409).json({ message: 'Slot already taken' });
    }

    let booking;
    try {
      booking = await Booking.create({
        resource: resourceId,
        student: req.user._id,
        reason: reason.trim(),
        notes: typeof notes === 'string' ? notes.trim() : '',
        status: 'pending',
      });
    } catch (createErr) {
      // Roll back slot availability if booking creation fails
      await Resource.findByIdAndUpdate(resourceId, { $set: { isAvailable: true } });
      throw createErr;
    }

    const populatedBooking = await Booking.findById(booking._id)
      .populate('resource')
      .populate('student', 'username name role');

    const io = req.app.get('io');
    if (io) {
      io.emit('slot:taken', { resourceId, isAvailable: false });
      io.emit('booking:created', populatedBooking);
    }

    return res.status(201).json({ data: populatedBooking });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/bookings/mine
 * Student-only: list the logged-in student's appointments.
 */
async function getMyBookings(req, res, next) {
  try {
    const bookings = await Booking.find({ student: req.user._id })
      .populate('resource')
      .sort({ createdAt: -1 });

    return res.status(200).json({ data: bookings });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/v1/bookings
 * Staff-only: list all appointments.
 */
async function getAllBookings(req, res, next) {
  try {
    const bookings = await Booking.find()
      .populate('resource')
      .populate('student', 'username name role')
      .sort({ createdAt: -1 });

    return res.status(200).json({ data: bookings });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/bookings/:id/cancel
 * Student-only: cancel own pending/confirmed appointment.
 */
async function cancelMyBooking(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const booking = await Booking.findOne({ _id: id, student: req.user._id });
    if (!booking) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (!['pending', 'confirmed'].includes(booking.status)) {
      return res.status(422).json({
        message: `Cannot cancel an appointment with status '${booking.status}'`,
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    await Resource.findByIdAndUpdate(booking.resource, { $set: { isAvailable: true } });

    const populated = await Booking.findById(booking._id).populate('resource');

    const io = req.app.get('io');
    if (io) {
      io.emit('slot:available', { resourceId: booking.resource.toString(), isAvailable: true });
      io.emit('booking:statusUpdated', populated);
    }

    return res.status(200).json({ data: populated });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/v1/bookings/:id/status
 * Staff-only: forward-only status transition.
 */
async function updateBookingStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status: nextStatus } = req.body || {};

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (!nextStatus || !['pending', 'confirmed', 'completed', 'cancelled'].includes(nextStatus)) {
      return res.status(422).json({ message: 'Invalid status value' });
    }

    const booking = await Booking.findById(id);
    if (!booking) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    const allowedNext = VALID_TRANSITIONS[booking.status] || [];
    if (!allowedNext.includes(nextStatus)) {
      return res.status(422).json({
        message: `Invalid forward-only transition from '${booking.status}' to '${nextStatus}'`,
      });
    }

    booking.status = nextStatus;
    await booking.save();

    if (nextStatus === 'cancelled') {
      await Resource.findByIdAndUpdate(booking.resource, { $set: { isAvailable: true } });
    }

    const populated = await Booking.findById(booking._id)
      .populate('resource')
      .populate('student', 'username name role');

    const io = req.app.get('io');
    if (io) {
      if (nextStatus === 'cancelled') {
        io.emit('slot:available', { resourceId: booking.resource.toString(), isAvailable: true });
      }
      io.emit('booking:statusUpdated', populated);
    }

    return res.status(200).json({ data: populated });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  cancelMyBooking,
  updateBookingStatus,
};
