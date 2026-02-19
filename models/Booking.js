const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  tripType: {
    type: String,
    required: true,
    enum: ['one-way', 'round-trip']
  },
  carType: {
    type: String,
    required: true,
    enum: ['SEDAN', 'ETIOS', 'SUV', 'INNOVA']
  },
  pickupLocation: {
    type: String,
    required: [true, 'Please enter pickup location']
  },
  dropLocation: {
    type: String,
    required: [true, 'Please enter drop location']
  },
  pickupDate: {
    type: Date,
    required: [true, 'Please select pickup date']
  },
  pickupTime: {
    type: String,
    required: [true, 'Please select pickup time']
  },
  returnDate: {
    type: Date,
    required: function() {
      return this.tripType === 'round-trip';
    }
  },
  distance: {
    type: Number,
    default: 0
  },
  estimatedFare: {
    type: Number,
    required: true
  },
  driverBata: {
    type: Number,
    required: true
  },
  hillStationCharges: {
    type: Number,
    default: 0
  },
  tollCharges: {
    type: Number,
    default: 0
  },
  totalFare: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'cancelled', 'completed'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['cash', 'card', 'online'],
    default: 'cash'
  },
  notes: {
    type: String,
    maxlength: [200, 'Notes cannot exceed 200 characters']
  },
  alternatePhone: {
    type: String,
    match: [/^[0-9]{10}$/, 'Please add a valid 10-digit phone number']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Virtual for formatted date
bookingSchema.virtual('formattedPickupDate').get(function() {
  return this.pickupDate.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
}); 
  
// Ensure virtuals are included in JSON output
bookingSchema.set('toJSON', { virtuals: true });
bookingSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Booking', bookingSchema); 