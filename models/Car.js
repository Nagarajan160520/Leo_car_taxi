const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    enum: ['SEDAN', 'ETIOS', 'SUV', 'INNOVA']
  },
  displayName: {
    type: String,
    required: true
  },
  model: {
    type: String,
    required: true
  },
  oneWayRate: {
    type: Number,
    required: true
  },
  roundTripRate: {
    type: Number,
    required: true
  },
  minKmOneWay: {
    type: Number,
    default: 130
  },
  minKmRoundTrip: {
    type: Number,
    default: 250
  },
  driverBata: {
    type: Number,
    required: true
  },
  hillStationCharges: {
    type: Number,
    required: true
  },
  image: {
    type: String,
    default: '/images/car-default.jpg'
  },
  description: {
    type: String
  },
  isAvailable: {
    type: Boolean,
    default: true
  }
});

module.exports = mongoose.model('Car', carSchema);