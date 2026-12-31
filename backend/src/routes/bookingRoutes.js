const express = require('express');
const {
  createBooking,
  getMyBookings,
  getAllBookings,
  cancelMyBooking,
  updateBookingStatus,
} = require('../controllers/bookingController');
const { authenticate, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, authorize('student'), createBooking);
router.get('/mine', authenticate, authorize('student'), getMyBookings);
router.get('/', authenticate, authorize('staff'), getAllBookings);
router.patch('/:id/cancel', authenticate, authorize('student'), cancelMyBooking);
router.patch('/:id/status', authenticate, authorize('staff'), updateBookingStatus);

module.exports = router;
