const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: String,
  price: {
    type: Number,
    required: true
  },
  duration: {
    type: Number, // in months
    required: true
  },
  features: [{
    name: String,
    description: String,
    included: Boolean
  }],
  consultations: {
    type: Number,
    default: 0
  },
  diagnostics: {
    type: Number,
    default: 0
  },
  medicines: {
    discount: {
      type: Number,
      default: 0
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  isPopular: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const userPackageSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  package: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Package',
    required: true
  },
  startDate: {
    type: Date,
    required: true
  },
  endDate: {
    type: Date,
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'expired', 'cancelled'],
    default: 'active'
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'refunded'],
    default: 'pending'
  },
  usedConsultations: {
    type: Number,
    default: 0
  },
  usedDiagnostics: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

const Package = mongoose.model('Package', packageSchema);
const UserPackage = mongoose.model('UserPackage', userPackageSchema);

module.exports = { Package, UserPackage };
