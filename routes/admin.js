const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { auth, adminAuth, checkPermission } = require('../middleware/auth');

const router = express.Router();

// @route GET /api/admin/users
// @desc Get all registered users
// @access Private (Admin/SubAdmin with view_users permission)
router.get('/users', auth, adminAuth, checkPermission('view_users'), async (req, res) => {
  try {
    const { role, search, page = 1, limit = 10 } = req.query;
    
    let query = {};
    
    if (role) {
      query.role = role;
    }
    
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') }
      ];
    }
    
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    const count = await User.countDocuments(query);
    
    res.json({
      users,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      totalUsers: count
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/admin/users/:id
// @desc Get user details by ID
// @access Private (Admin/SubAdmin with view_users permission)
router.get('/users/:id', auth, adminAuth, checkPermission('view_users'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('createdBy', 'name email');
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json(user);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route POST /api/admin/subadmin
// @desc Create a sub-admin
// @access Private (Admin only)
router.post('/subadmin', auth, async (req, res) => {
  try {
    // Only full admin can create sub-admins
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Only super admin can create sub-admins' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, phone, email, password, permissions } = req.body;

    let user = await User.findOne({ phone });
    if (user) {
      return res.status(400).json({ message: 'Phone number already registered' });
    }

    if (email) {
      const emailExists = await User.findOne({ email });
      if (emailExists) {
        return res.status(400).json({ message: 'Email already registered' });
      }
    }

    user = new User({
      name,
      phone,
      email: email || undefined,
      password,
      role: 'subadmin',
      permissions: permissions || [],
      createdBy: req.user.id,
      isVerified: true,
      isActive: true
    });

    await user.save();

    res.status(201).json({
      message: 'Sub-admin created successfully',
      user: {
        id: user._id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        role: user.role,
        permissions: user.permissions
      }
    });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route PUT /api/admin/users/:id
// @desc Update user details or role
// @access Private (Admin/SubAdmin with edit_users permission)
router.put('/users/:id', auth, adminAuth, checkPermission('edit_users'), async (req, res) => {
  try {
    const { role, isActive, permissions } = req.body;
    
    const targetUser = await User.findById(req.params.id);
    
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Sub-admins CANNOT modify any admin or sub-admin users
    if (req.user.role === 'subadmin') {
      if (targetUser.role === 'admin' || targetUser.role === 'subadmin') {
        return res.status(403).json({ message: 'Sub-admins cannot modify admin or sub-admin users' });
      }
      
      // Sub-admins can only change status, not roles
      if (role && role !== targetUser.role) {
        return res.status(403).json({ message: 'Sub-admins cannot change user roles' });
      }
    }
    
    // Update fields
    if (role && req.user.role === 'admin') targetUser.role = role; // Only admin can change roles
    if (typeof isActive !== 'undefined') targetUser.isActive = isActive;
    if (permissions && req.user.role === 'admin') targetUser.permissions = permissions; // Only admin can change permissions
    
    await targetUser.save();
    
    res.json({
      message: 'User updated successfully',
      user: await User.findById(req.params.id).select('-password')
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route DELETE /api/admin/users/:id
// @desc Delete user
// @access Private (Admin/SubAdmin with delete_users permission)
router.delete('/users/:id', auth, adminAuth, checkPermission('delete_users'), async (req, res) => {
  try {
    const targetUser = await User.findById(req.params.id);
    
    if (!targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Prevent deleting any admin
    if (targetUser.role === 'admin') {
      return res.status(400).json({ message: 'Cannot delete admin user' });
    }

    // Sub-admins cannot delete other sub-admins
    if (req.user.role === 'subadmin' && targetUser.role === 'subadmin') {
      return res.status(403).json({ message: 'Sub-admins cannot delete other sub-admins' });
    }
    
    await targetUser.deleteOne();
    
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/admin/stats
// @desc Get dashboard statistics
// @access Private (Admin/SubAdmin with view_users permission)
router.get('/stats', auth, adminAuth, checkPermission('view_users'), async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalPatients = await User.countDocuments({ role: 'patient' });
    const totalDoctors = await User.countDocuments({ role: 'doctor' });
    const totalAdmins = await User.countDocuments({ role: { $in: ['admin', 'subadmin'] } });
    const activeUsers = await User.countDocuments({ isActive: true });
    
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    const recentRegistrations = await User.countDocuments({
      createdAt: { $gte: sevenDaysAgo }
    });
    
    res.json({
      totalUsers,
      totalPatients,
      totalDoctors,
      totalAdmins,
      activeUsers,
      recentRegistrations
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route GET /api/admin/permissions
// @desc Get current user permissions
// @access Private (Admin/SubAdmin)
router.get('/permissions', auth, adminAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('role permissions');
    res.json({
      role: user.role,
      permissions: user.role === 'admin' 
        ? ['view_users', 'edit_users', 'delete_users', 'create_subadmin'] 
        : (user.permissions || [])
    });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
