const mongoose = require('mongoose');

const diagnosticSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  category: {
    type: String,
    required: true
  },
  description: String,
  price: {
    type: Number,
    required: true
  },
  preparation: String,
  duration: String, // How long the test takes
  sampleType: {
    type: String,
    required: true
  },
  isHomeCollection: {
    type: Boolean,
    default: true
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

const diagnosticBookingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  diagnostic: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Diagnostic',
    required: true
  },
  bookingDate: {
    type: Date,
    required: true
  },
  preferredTime: {
    type: String,
    required: true
  },
  address: {
    name: String,
    phone: String,
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: String
  },
  status: {
    type: String,
    enum: ['scheduled', 'sample-collected', 'processing', 'completed', 'cancelled'],
    default: 'scheduled'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  amount: {
    type: Number,
    required: true
  },
  reportUrl: String,
  notes: String,
  collectorInfo: {
    name: String,
    phone: String,
    id: String
  }
}, {
  timestamps: true
});

const Diagnostic = mongoose.model('Diagnostic', diagnosticSchema);
const DiagnosticBooking = mongoose.model('DiagnosticBooking', diagnosticBookingSchema);

module.exports = { Diagnostic, DiagnosticBooking };
