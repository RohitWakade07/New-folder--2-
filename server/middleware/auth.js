const jwt = require('jsonwebtoken');
const User = require('../models/User');
const CanteenStaff = require('../models/CanteenStaff');

module.exports = function(req, res, next) {
  // Get token from header
  const token = req.header('x-auth-token') || req.header('Authorization')?.replace('Bearer ', '');

  // Check if no token
  if (!token) {
    return res.status(401).json({ error: 'No token, authorization denied' });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Check if it's a staff token or user token
    if (decoded.staff) {
      // Add staff from payload
      req.staff = decoded.staff;
      req.userType = 'staff';
    } else if (decoded.user) {
      // Add user from payload
      req.user = decoded.user;
      req.userType = 'user';
    } else {
      return res.status(401).json({ error: 'Invalid token structure' });
    }
    
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token is not valid' });
  }
};

// Middleware to check if user is admin
module.exports.isAdmin = function(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
    return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
  }

  next();
};

// Middleware to check if user is super admin
module.exports.isSuperAdmin = function(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  if (req.user.role !== 'super_admin') {
    return res.status(403).json({ error: 'Access denied. Super admin privileges required.' });
  }

  next();
};

// Middleware to check if user is staff or admin
module.exports.isStaff = function(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  if (!['staff', 'admin', 'super_admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Access denied. Staff privileges required.' });
  }

  next();
};

// Middleware to check if authenticated user is canteen staff
module.exports.isCanteenStaff = function(req, res, next) {
  if (!req.staff) {
    return res.status(401).json({ error: 'Access denied. Canteen staff token required.' });
  }

  next();
};

// Middleware to check if canteen staff is manager
module.exports.isCanteenManager = function(req, res, next) {
  if (!req.staff) {
    return res.status(401).json({ error: 'Access denied. Canteen staff token required.' });
  }

  if (req.staff.role !== 'manager') {
    return res.status(403).json({ error: 'Access denied. Manager privileges required.' });
  }

  next();
};

// Middleware to check if user can access their own resource or is admin
module.exports.canAccessResource = function(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Access denied. No token provided.' });
  }

  // Admin can access any resource
  if (['admin', 'super_admin'].includes(req.user.role)) {
    return next();
  }

  // Users can only access their own resources
  if (req.user.id === req.params.id || req.user.id === req.params.userId) {
    return next();
  }

  res.status(403).json({ error: 'Access denied. You can only access your own resources.' });
};

// Middleware to check if user is active
module.exports.isActive = async function(req, res, next) {
  try {
    if (req.userType === 'staff') {
      const staff = await CanteenStaff.findById(req.staff.id);
      if (!staff || !staff.isActive) {
        return res.status(403).json({ error: 'Account is deactivated' });
      }
    } else {
      const user = await User.findById(req.user.id);
      if (!user || !user.isActive) {
        return res.status(403).json({ error: 'Account is deactivated' });
      }
    }
    next();
  } catch (error) {
    res.status(500).json({ error: 'Server error checking user status' });
  }
};
