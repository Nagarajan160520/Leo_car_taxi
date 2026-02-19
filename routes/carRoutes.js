const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getCars,
  getCar,
  calculateFare,
  initCars
} = require('../controllers/carController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Validation for fare calculation
const calculateFareValidation = [
  body('carType').notEmpty().withMessage('Please select car type'),
  body('tripType').isIn(['one-way', 'round-trip']).withMessage('Invalid trip type'),
  body('distance').isNumeric().withMessage('Please enter valid distance')
    .custom(value => value > 0).withMessage('Distance must be greater than 0'),
  body('isHillStation').optional().isBoolean()
];

// Public routes
// GET /api/cars - Get all available cars
router.get('/', getCars);

// GET /api/cars/:id - Get single car details
router.get('/:id', getCar);

// POST /api/cars/calculate-fare - Calculate fare for selected car
router.post('/calculate-fare', calculateFareValidation, calculateFare);

// Initialize car data - Run this once
router.post('/init', initCars); // Removed protect and authorize for testing

module.exports = router;