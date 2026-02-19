const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createBooking,
  getMyBookings,
  getBooking,
  cancelBooking
} = require('../controllers/bookingController');
const { protect } = require('../middleware/authMiddleware');

// Validation rules
const bookingValidation = [
  body('tripType').notEmpty().withMessage('Please select trip type'),
  body('carType').notEmpty().withMessage('Please select car type'),
  body('pickupLocation').notEmpty().withMessage('Please enter pickup location'),
  body('dropLocation').notEmpty().withMessage('Please enter drop location'),
  body('pickupDate').isISO8601().withMessage('Please provide a valid date')
    .custom(value => {
      if (new Date(value) < new Date().setHours(0,0,0,0)) {
        throw new Error('Pickup date must be in the future');
      }
      return true;
    }),
  body('pickupTime').notEmpty().withMessage('Please select pickup time'),
  body('alternatePhone').optional().isLength({ min: 10, max: 10 }).withMessage('Alternate phone must be 10 digits'),
  body('notes').optional().isLength({ max: 200 }).withMessage('Notes cannot exceed 200 characters')
];

// All routes are protected
router.use(protect);

// Booking routes
router.route('/')
  .post(bookingValidation, createBooking);

router.get('/mybookings', getMyBookings);

router.route('/:id')
  .get(getBooking)
  .delete(cancelBooking);

module.exports = router;