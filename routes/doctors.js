const express = require('express');
const { body, validationResult } = require('express-validator');
const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { auth, doctorAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/doctors
// @desc    Get all doctors
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { specialization, search } = req.query;
    let query = { isActive: true };

    if (specialization) {
      query.specialization = new RegExp(specialization, 'i');
    }

    const doctors = await Doctor.find(query)
      .populate('user', 'name email phone avatar')
      .sort({ 'rating.average': -1 });

    let filteredDoctors = doctors;

    if (search) {
      filteredDoctors = doctors.filter(doctor => 
        doctor.user.name.toLowerCase().includes(search.toLowerCase()) ||
        doctor.specialization.toLowerCase().includes(search.toLowerCase())
      );
    }

    res.json(filteredDoctors);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/doctors/:id
// @desc    Get doctor by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id)
      .populate('user', 'name email phone avatar');

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json(doctor);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/doctors
// @desc    Create doctor profile
// @access  Private (Doctor)
router.post('/', auth, doctorAuth, [
  body('specialization').notEmpty().withMessage('Specialization is required'),
  body('experience').isNumeric().withMessage('Experience must be a number'),
  body('licenseNumber').notEmpty().withMessage('License number is required'),
  body('consultationFee').isNumeric().withMessage('Consultation fee must be a number')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    // Check if doctor profile already exists
    let doctor = await Doctor.findOne({ user: req.user.id });
    if (doctor) {
      return res.status(400).json({ message: 'Doctor profile already exists' });
    }

    const {
      specialization,
      experience,
      education,
      licenseNumber,
      consultationFee,
      availableSlots,
      bio,
      languages
    } = req.body;

    doctor = new Doctor({
      user: req.user.id,
      specialization,
      experience,
      education,
      licenseNumber,
      consultationFee,
      availableSlots,
      bio,
      languages
    });

    await doctor.save();
    await doctor.populate('user', 'name email phone avatar');

    res.status(201).json(doctor);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/doctors/:id
// @desc    Update doctor profile
// @access  Private (Doctor)
router.put('/:id', auth, doctorAuth, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Check if user owns this doctor profile
    if (doctor.user.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedDoctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('user', 'name email phone avatar');

    res.json(updatedDoctor);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/doctors/specializations
// @desc    Get all specializations
// @access  Public
router.get('/specializations', async (req, res) => {
  try {
    const specializations = await Doctor.distinct('specialization');
    res.json(specializations);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
