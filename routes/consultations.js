const express = require('express');
const { body, validationResult } = require('express-validator');
const Consultation = require('../models/Consultation');
const Doctor = require('../models/Doctor');
const { auth, doctorAuth } = require('../middleware/auth');

const router = express.Router();

// @route   POST /api/consultations
// @desc    Book a consultation
// @access  Private
router.post('/', auth, [
  body('doctor').notEmpty().withMessage('Doctor ID is required'),
  body('appointmentDate').isISO8601().withMessage('Valid appointment date is required'),
  body('appointmentTime').notEmpty().withMessage('Appointment time is required'),
  body('symptoms').notEmpty().withMessage('Symptoms are required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      doctor,
      appointmentDate,
      appointmentTime,
      symptoms,
      consultationType = 'video'
    } = req.body;

    // Check if doctor exists
    const doctorDoc = await Doctor.findById(doctor);
    if (!doctorDoc) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    // Check if appointment time is available
    const existingConsultation = await Consultation.findOne({
      doctor,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      status: { $in: ['scheduled', 'in-progress'] }
    });

    if (existingConsultation) {
      return res.status(400).json({ message: 'Time slot is not available' });
    }

    const consultation = new Consultation({
      patient: req.user.id,
      doctor,
      appointmentDate: new Date(appointmentDate),
      appointmentTime,
      symptoms,
      consultationType,
      amount: doctorDoc.consultationFee
    });

    await consultation.save();
    await consultation.populate('doctor', 'consultationFee specialization')
      .populate('doctor.user', 'name');

    res.status(201).json(consultation);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/consultations
// @desc    Get user's consultations
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { status, type } = req.query;
    let query = {};

    if (req.user.role === 'doctor') {
      query.doctor = await Doctor.findOne({ user: req.user.id }).then(doc => doc?._id);
    } else {
      query.patient = req.user.id;
    }

    if (status) {
      query.status = status;
    }

    if (type) {
      query.consultationType = type;
    }

    const consultations = await Consultation.find(query)
      .populate('patient', 'name email phone')
      .populate('doctor', 'specialization consultationFee')
      .populate('doctor.user', 'name')
      .sort({ appointmentDate: -1 });

    res.json(consultations);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/consultations/:id
// @desc    Get consultation by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const consultation = await Consultation.findById(req.params.id)
      .populate('patient', 'name email phone')
      .populate('doctor', 'specialization consultationFee')
      .populate('doctor.user', 'name');

    if (!consultation) {
      return res.status(404).json({ message: 'Consultation not found' });
    }

    // Check if user has access to this consultation
    const isPatient = consultation.patient._id.toString() === req.user.id;
    const isDoctor = req.user.role === 'doctor' && 
      consultation.doctor.user._id.toString() === req.user.id;

    if (!isPatient && !isDoctor) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(consultation);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/consultations/:id/status
// @desc    Update consultation status
// @access  Private (Doctor)
router.put('/:id/status', auth, doctorAuth, async (req, res) => {
  try {
    const { status, diagnosis, prescription, notes, followUpDate } = req.body;

    const consultation = await Consultation.findById(req.params.id);
    if (!consultation) {
      return res.status(404).json({ message: 'Consultation not found' });
    }

    // Check if doctor owns this consultation
    const doctor = await Doctor.findOne({ user: req.user.id });
    if (consultation.doctor.toString() !== doctor._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const updatedConsultation = await Consultation.findByIdAndUpdate(
      req.params.id,
      { status, diagnosis, prescription, notes, followUpDate },
      { new: true }
    ).populate('patient', 'name email phone')
     .populate('doctor', 'specialization consultationFee')
     .populate('doctor.user', 'name');

    res.json(updatedConsultation);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/consultations/:id/rating
// @desc    Rate consultation
// @access  Private
router.post('/:id/rating', auth, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { rating, review } = req.body;

    const consultation = await Consultation.findById(req.params.id);
    if (!consultation) {
      return res.status(404).json({ message: 'Consultation not found' });
    }

    // Check if user is the patient
    if (consultation.patient.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Check if consultation is completed
    if (consultation.status !== 'completed') {
      return res.status(400).json({ message: 'Can only rate completed consultations' });
    }

    const updatedConsultation = await Consultation.findByIdAndUpdate(
      req.params.id,
      { rating, review },
      { new: true }
    );

    // Update doctor's rating
    const doctor = await Doctor.findById(consultation.doctor);
    const consultations = await Consultation.find({
      doctor: consultation.doctor,
      rating: { $exists: true }
    });

    const totalRating = consultations.reduce((sum, c) => sum + c.rating, 0);
    const averageRating = totalRating / consultations.length;

    await Doctor.findByIdAndUpdate(consultation.doctor, {
      'rating.average': averageRating,
      'rating.count': consultations.length
    });

    res.json(updatedConsultation);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
