const mongoose = require('mongoose');

/**
 * Booking (B) for Variant 3: Clinic Appointment
 */
const bookingSchema = new mongoose.Schema(
  {
    resource: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: [true, 'Clinic slot (resource) is required'],
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student user is required'],
    },
    reason: {
      type: String,
      required: [true, 'Appointment reason is required'],
      trim: true,
      minlength: [3, 'Reason must be at least 3 characters'],
      maxlength: [300, 'Reason cannot exceed 300 characters'],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// Prevent two active (non-cancelled) bookings for the same clinic slot at the DB level
bookingSchema.index(
  { resource: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['pending', 'confirmed', 'completed'] },
    },
  }
);

module.exports = mongoose.model('Booking', bookingSchema);
