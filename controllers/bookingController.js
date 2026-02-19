const Booking = require('../models/Booking');
const Car = require('../models/Car');
const { validationResult } = require('express-validator');

// @desc    Create new booking
// @route   POST /api/bookings
// @access  Private
exports.createBooking = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    // Add user to req.body
    req.body.user = req.user.id;

    // Get car details for fare calculation (case insensitive)
    const car = await Car.findOne({ 
      name: { $regex: new RegExp('^' + req.body.carType + '$', 'i') } 
    });

    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car type not found'
      });
    }

    // Calculate fare
    const rate = req.body.tripType === 'one-way' ? car.oneWayRate : car.roundTripRate;
    const minKm = req.body.tripType === 'one-way' ? car.minKmOneWay : car.minKmRoundTrip;
    
    // Use provided distance or calculate based on locations (simplified)
    const distance = req.body.distance || minKm;
    const applicableDistance = Math.max(distance, minKm);
    
    const baseFare = rate * applicableDistance;
    const driverBata = car.driverBata;
    const hillCharges = req.body.isHillStation ? car.hillStationCharges : 0;

    const totalFare = baseFare + driverBata + hillCharges;

    // Add calculated values to booking
    req.body.estimatedFare = baseFare;
    req.body.driverBata = driverBata;
    req.body.hillStationCharges = hillCharges;
    req.body.totalFare = totalFare;
    req.body.carType = car.name; // Ensure correct case

    // Create booking
    const booking = await Booking.create(req.body);

    // Populate user details
    await booking.populate('user', 'name email phone');

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: booking
    });

  } catch (error) {
    console.error('Create booking error:', error);

    res.status(500).json({ 
      success: false, 
      message: 'Server error while creating booking'
    });
  }
};

// @desc    Get all bookings for logged in user
// @route   GET /api/bookings/mybookings
// @access  Private
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id })
      .sort({ pickupDate: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      count: bookings.length,
      data: bookings
    });

  } catch (error) {
    console.error('Get my bookings error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching bookings' 
    });
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
exports.getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('user', 'name email phone');

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user owns booking
    if (booking.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to access this booking'
      });
    }

    res.status(200).json({
      success: true,
      data: booking
    });

  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching booking' 
    });
  }
};

// @desc    Cancel booking
// @route   DELETE /api/bookings/:id
// @access  Private
exports.cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Booking not found'
      });
    }

    // Check if user owns booking
    if (booking.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to cancel this booking'
      });
    }

    // Check if booking can be cancelled (not too close to pickup)
    const pickupDate = new Date(booking.pickupDate);
    const today = new Date();
    const hoursUntilPickup = (pickupDate - today) / (1000 * 60 * 60);

    if (hoursUntilPickup < 2 && req.user.role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot cancel booking within 2 hours of pickup'
      });
    }

    booking.status = 'cancelled';
    await booking.save();

    res.status(200).json({
      success: true,
      message: 'Booking cancelled successfully'
    });

  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while cancelling booking' 
    });
  }
};

// @desc    Check availability for a specific date and time
// @route   POST /api/bookings/check-availability
// @access  Private
exports.checkAvailability = async (req, res) => {
  try {
    const { pickupDate, pickupTime, carType } = req.body;

    const existingBooking = await Booking.findOne({
      pickupDate: new Date(pickupDate),
      pickupTime,
      carType: { $regex: new RegExp('^' + carType + '$', 'i') },
      status: { $in: ['pending', 'confirmed'] }
    });

    res.status(200).json({
      success: true,
      available: !existingBooking,
      message: existingBooking ? 'Slot already booked' : 'Slot available'
    });

  } catch (error) {
    console.error('Check availability error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while checking availability' 
    });
  }
};