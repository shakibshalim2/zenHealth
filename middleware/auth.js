const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret');
    const user = await User.findById(decoded.userId).select('-password');
    
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    user.lastLogin = new Date();
    await user.save();

    req.user = { 
      id: user._id, 
      role: user.role,
      permissions: user.permissions || []
    };
    req.userFull = user;
    next();
  } catch (error) {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const adminAuth = async (req, res, next) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'subadmin') {
      return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// New permission check middleware
const checkPermission = (permission) => {
  return async (req, res, next) => {
    try {
      // Admin always has all permissions
      if (req.user.role === 'admin') {
        return next();
      }

      // Check if subadmin has the required permission
      if (req.user.role === 'subadmin') {
        if (!req.user.permissions || !req.user.permissions.includes(permission)) {
          return res.status(403).json({ 
            message: `Access denied. You don't have permission to ${permission.replace('_', ' ')}.` 
          });
        }
        return next();
      }

      return res.status(403).json({ message: 'Access denied.' });
    } catch (error) {
      res.status(500).json({ message: 'Server error' });
    }
  };
};

const doctorAuth = async (req, res, next) => {
  try {
    if (req.user.role !== 'doctor' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Doctor role required.' });
    }
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { auth, adminAuth, checkPermission, doctorAuth };
