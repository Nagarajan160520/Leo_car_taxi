const Car = require('../models/Car');
const { validationResult } = require('express-validator');

// @desc    Get all cars
// @route   GET /api/cars
// @access  Public
exports.getCars = async (req, res) => {
  try {
    const cars = await Car.find({ isAvailable: true }).sort({ name: 1 });
    
    res.status(200).json({
      success: true,
      count: cars.length,
      data: cars
    });

  } catch (error) {
    console.error('Get cars error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching cars' 
    });
  }
};

// @desc    Get single car
// @route   GET /api/cars/:id
// @access  Public
exports.getCar = async (req, res) => {
  try {
    const car = await Car.findById(req.params.id);

    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car not found'
      });
    }

    res.status(200).json({
      success: true,
      data: car
    });

  } catch (error) {
    console.error('Get car error:', error);
    
    // Handle invalid ObjectId
    if (error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid car ID format'
      });
    }

    res.status(500).json({ 
      success: false, 
      message: 'Server error while fetching car' 
    });
  }
};

// @desc    Calculate fare
// @route   POST /api/cars/calculate-fare
// @access  Public
exports.calculateFare = async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false, 
        errors: errors.array() 
      });
    }

    const { carType, tripType, distance, isHillStation } = req.body;

    // Find the car
    const car = await Car.findOne({ name: carType });

    if (!car) {
      return res.status(404).json({
        success: false,
        message: 'Car type not found'
      });
    }

    // Get rate based on trip type
    const rate = tripType === 'one-way' ? car.oneWayRate : car.roundTripRate;
    
    // Get minimum KM based on trip type
    const minKm = tripType === 'one-way' ? car.minKmOneWay : car.minKmRoundTrip;

    // Apply minimum km if distance is less than minimum
    const applicableDistance = Math.max(distance, minKm);
    
    // Calculate base fare
    const baseFare = rate * applicableDistance;
    
    // Get driver bata
    const driverBata = car.driverBata;
    
    // Calculate hill station charges
    const hillCharges = isHillStation ? car.hillStationCharges : 0;

    // Calculate total fare
    const totalFare = baseFare + driverBata + hillCharges;

    // Return fare details
    res.status(200).json({
      success: true,
      data: {
        carType,
        carName: car.displayName,
        tripType,
        distance: applicableDistance,
        actualDistance: distance,
        rate,
        baseFare,
        driverBata,
        hillCharges,
        totalFare,
        minKmApplied: distance < minKm,
        minKmRequired: minKm
      }
    });

  } catch (error) {
    console.error('Calculate fare error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while calculating fare' 
    });
  }
};

// @desc    Initialize car data (run once)
// @route   POST /api/cars/init
// @access  Public (Admin only in production)
exports.initCars = async (req, res) => {
  try {
    // Define car data with exact names matching frontend
    const cars = [
      {
        name: 'SEDAN',
        displayName: 'SEDAN',
        model: 'Sedan',
        oneWayRate: 14,
        roundTripRate: 13,
        minKmOneWay: 130,
        minKmRoundTrip: 250,
        driverBata: 400,
        hillStationCharges: 300,
        image: 'sedan.jpg',
        description: 'Comfortable sedan perfect for family trips',
        isAvailable: true
      },
      {
        name: 'ETIOS',
        displayName: 'ETIOS',
        model: 'Sedan',
        oneWayRate: 15,
        roundTripRate: 14,
        minKmOneWay: 130,
        minKmRoundTrip: 250,
        driverBata: 400,
        hillStationCharges: 300,
        image: 'etios.jpg',
        description: 'Spacious and fuel-efficient sedan',
        isAvailable: true
      },
      {
        name: 'MUV',
        displayName: 'MUV',
        model: 'MUV',
        oneWayRate: 19,
        roundTripRate: 18,
        minKmOneWay: 130,
        minKmRoundTrip: 250,
        driverBata: 500,
        hillStationCharges: 500,
        image: 'muv.jpg',
        description: 'Spacious MUV for group travel and hill stations',
        isAvailable: true
      },
      {
        name: 'INNOVA',
        displayName: 'INNOVA',
        model: 'SUV',
        oneWayRate: 20,
        roundTripRate: 19,
        minKmOneWay: 130,
        minKmRoundTrip: 250,
        driverBata: 500,
        hillStationCharges: 500,
        image: 'innova.jpg',
        description: 'Premium SUV with extra comfort and space',
        isAvailable: true
      }
    ];

    // Clear existing cars
    await Car.deleteMany({});
    
    // Insert new cars
    const createdCars = await Car.insertMany(cars);

    console.log('✅ Cars initialized:', createdCars.map(c => c.name));

    res.status(201).json({
      success: true,
      message: 'Car data initialized successfully',
      count: createdCars.length,
      data: createdCars
    });

  } catch (error) {
    console.error('❌ Init cars error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error while initializing cars',
      error: error.message
    });
  }
};