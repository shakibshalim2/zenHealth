const express = require('express');
const { body, validationResult } = require('express-validator');
const { Package, UserPackage } = require('../models/Package');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/packages
// @desc    Get all healthcare packages
// @access  Public
router.get('/', async (req, res) => {
  try {
    const packages = await Package.find({ isActive: true }).sort({ price: 1 });
    res.json(packages);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/packages/:id
// @desc    Get package by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const package = await Package.findById(req.params.id);

    if (!package) {
      return res.status(404).json({ message: 'Package not found' });
    }

    res.json(package);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/packages/subscribe
// @desc    Subscribe to a package
// @access  Private
router.post('/subscribe', auth, [
  body('package').notEmpty().withMessage('Package ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { package: packageId } = req.body;

    // Check if package exists
    const packageDoc = await Package.findById(packageId);
    if (!packageDoc) {
      return res.status(404).json({ message: 'Package not found' });
    }

    // Check if user already has an active package
    const existingPackage = await UserPackage.findOne({
      user: req.user.id,
      status: 'active'
    });

    if (existingPackage) {
      return res.status(400).json({ message: 'You already have an active package' });
    }

    const startDate = new Date();
    const endDate = new Date();
    endDate.setMonth(endDate.getMonth() + packageDoc.duration);

    const userPackage = new UserPackage({
      user: req.user.id,
      package: packageId,
      startDate,
      endDate
    });

    await userPackage.save();
    await userPackage.populate('package', 'name price duration features');

    res.status(201).json(userPackage);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/packages/my-packages
// @desc    Get user's packages
// @access  Private
router.get('/my-packages', auth, async (req, res) => {
  try {
    const userPackages = await UserPackage.find({ user: req.user.id })
      .populate('package', 'name price duration features')
      .sort({ startDate: -1 });

    res.json(userPackages);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/packages/active
// @desc    Get user's active package
// @access  Private
router.get('/active', auth, async (req, res) => {
  try {
    const activePackage = await UserPackage.findOne({
      user: req.user.id,
      status: 'active',
      startDate: { $lte: new Date() },
      endDate: { $gte: new Date() }
    }).populate('package', 'name price duration features consultations diagnostics medicines');

    if (!activePackage) {
      return res.json(null);
    }

    res.json(activePackage);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/packages/cancel/:id
// @desc    Cancel package subscription
// @access  Private
router.put('/cancel/:id', auth, async (req, res) => {
  try {
    const userPackage = await UserPackage.findById(req.params.id);

    if (!userPackage) {
      return res.status(404).json({ message: 'Package subscription not found' });
    }

    // Check if user owns this package
    if (userPackage.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if package can be cancelled
    if (userPackage.status !== 'active') {
      return res.status(400).json({ message: 'Package is not active' });
    }

    const updatedPackage = await UserPackage.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    ).populate('package', 'name price duration features');

    res.json(updatedPackage);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
