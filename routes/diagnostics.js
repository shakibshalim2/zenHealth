const express = require('express');
const { body, validationResult } = require('express-validator');
const { Diagnostic, DiagnosticBooking } = require('../models/Diagnostic');
const { auth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/diagnostics
// @desc    Get all diagnostic tests
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let query = { isActive: true };

    if (category) {
      query.category = new RegExp(category, 'i');
    }

    let diagnostics = await Diagnostic.find(query).sort({ name: 1 });

    if (search) {
      diagnostics = diagnostics.filter(diagnostic =>
        diagnostic.name.toLowerCase().includes(search.toLowerCase()) ||
        diagnostic.category.toLowerCase().includes(search.toLowerCase())
      );
    }

    res.json(diagnostics);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/diagnostics/:id
// @desc    Get diagnostic test by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const diagnostic = await Diagnostic.findById(req.params.id);

    if (!diagnostic) {
      return res.status(404).json({ message: 'Diagnostic test not found' });
    }

    res.json(diagnostic);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/diagnostics/categories
// @desc    Get all diagnostic categories
// @access  Public
router.get('/categories', async (req, res) => {
  try {
    const categories = await Diagnostic.distinct('category');
    res.json(categories);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/diagnostics/book
// @desc    Book diagnostic test
// @access  Private
router.post('/book', auth, [
  body('diagnostic').notEmpty().withMessage('Diagnostic ID is required'),
  body('bookingDate').isISO8601().withMessage('Valid booking date is required'),
  body('preferredTime').notEmpty().withMessage('Preferred time is required'),
  body('address').notEmpty().withMessage('Address is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { diagnostic, bookingDate, preferredTime, address, notes } = req.body;

    // Check if diagnostic exists
    const diagnosticTest = await Diagnostic.findById(diagnostic);
    if (!diagnosticTest) {
      return res.status(404).json({ message: 'Diagnostic test not found' });
    }

    const booking = new DiagnosticBooking({
      user: req.user.id,
      diagnostic,
      bookingDate: new Date(bookingDate),
      preferredTime,
      address,
      amount: diagnosticTest.price,
      notes
    });

    await booking.save();
    await booking.populate('diagnostic', 'name category price');

    res.status(201).json(booking);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/diagnostics/bookings
// @desc    Get user's diagnostic bookings
// @access  Private
router.get('/bookings', auth, async (req, res) => {
  try {
    const { status } = req.query;
    let query = { user: req.user.id };

    if (status) {
      query.status = status;
    }

    const bookings = await DiagnosticBooking.find(query)
      .populate('diagnostic', 'name category price')
      .sort({ bookingDate: -1 });

    res.json(bookings);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/diagnostics/bookings/:id
// @desc    Get diagnostic booking by ID
// @access  Private
router.get('/bookings/:id', auth, async (req, res) => {
  try {
    const booking = await DiagnosticBooking.findById(req.params.id)
      .populate('diagnostic', 'name category price');

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking
    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(booking);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/diagnostics/bookings/:id/cancel
// @desc    Cancel diagnostic booking
// @access  Private
router.put('/bookings/:id/cancel', auth, async (req, res) => {
  try {
    const booking = await DiagnosticBooking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Check if user owns this booking
    if (booking.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if booking can be cancelled
    if (['sample-collected', 'processing', 'completed', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({ message: 'Booking cannot be cancelled' });
    }

    const updatedBooking = await DiagnosticBooking.findByIdAndUpdate(
      req.params.id,
      { status: 'cancelled' },
      { new: true }
    ).populate('diagnostic', 'name category price');

    res.json(updatedBooking);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
