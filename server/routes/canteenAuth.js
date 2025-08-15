const express = require('express');
const jwt = require('jsonwebtoken');
const CanteenStaff = require('../models/CanteenStaff');
const CanteenSettings = require('../models/CanteenSettings');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   POST /api/canteen-auth/register
// @desc    Register a new canteen staff member
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const { 
      name, 
      email, 
      password, 
      canteenId, 
      canteenName, 
      role, 
      phone 
    } = req.body;

    // Check if staff already exists
    let staff = await CanteenStaff.findOne({ email });
    if (staff) {
      return res.status(400).json({ error: 'Staff member already exists with this email' });
    }

    // Check if canteen ID already exists
    const existingCanteen = await CanteenStaff.findOne({ canteenId });
    if (existingCanteen) {
      return res.status(400).json({ error: 'Canteen ID already exists' });
    }

    // Create new staff member
    staff = new CanteenStaff({
      name,
      email,
      password,
      canteenId,
      canteenName,
      role: role || 'staff',
      phone
    });

    await staff.save();

    // Create default canteen settings
    const defaultOperatingHours = [
      { day: 'monday', isOpen: true, openTime: '08:00', closeTime: '18:00' },
      { day: 'tuesday', isOpen: true, openTime: '08:00', closeTime: '18:00' },
      { day: 'wednesday', isOpen: true, openTime: '08:00', closeTime: '18:00' },
      { day: 'thursday', isOpen: true, openTime: '08:00', closeTime: '18:00' },
      { day: 'friday', isOpen: true, openTime: '08:00', closeTime: '18:00' },
      { day: 'saturday', isOpen: false },
      { day: 'sunday', isOpen: false }
    ];

    const canteenSettings = new CanteenSettings({
      canteenId,
      canteenName,
      description: `Welcome to ${canteenName}`,
      operatingHours: defaultOperatingHours,
      contactInfo: {
        email: email,
        phone: phone
      }
    });

    await canteenSettings.save();

    // Generate JWT token
    const payload = {
      staff: {
        id: staff.id,
        canteenId: staff.canteenId,
        role: staff.role
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          staff: staff.getPublicProfile(),
          canteenSettings: canteenSettings
        });
      }
    );
  } catch (error) {
    console.error('Canteen staff registration error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
});

// @route   POST /api/canteen-auth/login
// @desc    Authenticate canteen staff & get token
// @access  Public
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if staff exists
    const staff = await CanteenStaff.findOne({ email }).select('+password');
    if (!staff) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check if staff is active
    if (!staff.isActive) {
      return res.status(400).json({ error: 'Account is deactivated' });
    }

    // Validate password
    const isMatch = await staff.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Update last login
    staff.lastLogin = new Date();
    await staff.save();

    // Get canteen settings
    const canteenSettings = await CanteenSettings.findOne({ canteenId: staff.canteenId });

    // Generate JWT token
    const payload = {
      staff: {
        id: staff.id,
        canteenId: staff.canteenId,
        role: staff.role
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          staff: staff.getPublicProfile(),
          canteenSettings: canteenSettings
        });
      }
    );
  } catch (error) {
    console.error('Canteen staff login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
});

// @route   GET /api/canteen-auth/me
// @desc    Get current canteen staff profile
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    const staff = await CanteenStaff.findById(req.staff.id);
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found' });
    }

    const canteenSettings = await CanteenSettings.findOne({ canteenId: staff.canteenId });

    res.json({
      staff: staff.getPublicProfile(),
      canteenSettings: canteenSettings
    });
  } catch (error) {
    console.error('Get canteen staff profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/canteen-auth/profile
// @desc    Update canteen staff profile
// @access  Private
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, phone } = req.body;
    const updateFields = {};

    if (name) updateFields.name = name;
    if (phone) updateFields.phone = phone;

    const staff = await CanteenStaff.findByIdAndUpdate(
      req.staff.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found' });
    }

    res.json(staff.getPublicProfile());
  } catch (error) {
    console.error('Update canteen staff profile error:', error);
    res.status(500).json({ error: 'Server error during profile update' });
  }
});

// @route   PUT /api/canteen-auth/change-password
// @desc    Change canteen staff password
// @access  Private
router.put('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Both current and new passwords are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    const staff = await CanteenStaff.findById(req.staff.id).select('+password');
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found' });
    }

    // Verify current password
    const isMatch = await staff.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Update password
    staff.password = newPassword;
    await staff.save();

    res.json({ message: 'Password updated successfully' });
  } catch (error) {
    console.error('Change canteen staff password error:', error);
    res.status(500).json({ error: 'Server error during password change' });
  }
});

// @route   POST /api/canteen-auth/forgot-password
// @desc    Send password reset email for canteen staff
// @access  Public
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    const staff = await CanteenStaff.findOne({ email });
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found' });
    }

    // Generate reset token (valid for 1 hour)
    const resetToken = jwt.sign(
      { staff: { id: staff.id } },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '1h' }
    );

    // In a real application, send email with reset link
    // For now, just return the token
    res.json({ 
      message: 'Password reset email sent',
      resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined
    });
  } catch (error) {
    console.error('Canteen staff forgot password error:', error);
    res.status(500).json({ error: 'Server error during password reset' });
  }
});

// @route   POST /api/canteen-auth/reset-password
// @desc    Reset canteen staff password with token
// @access  Public
router.post('/reset-password', async (req, res) => {
  try {
    const { resetToken, newPassword } = req.body;

    if (!resetToken || !newPassword) {
      return res.status(400).json({ error: 'Reset token and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    // Verify reset token
    const decoded = jwt.verify(resetToken, process.env.JWT_SECRET || 'your-secret-key');
    const staff = await CanteenStaff.findById(decoded.staff.id);

    if (!staff) {
      return res.status(400).json({ error: 'Invalid reset token' });
    }

    // Update password
    staff.password = newPassword;
    await staff.save();

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Canteen staff reset password error:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }
    res.status(500).json({ error: 'Server error during password reset' });
  }
});

// @route   POST /api/canteen-auth/refresh
// @desc    Refresh JWT token for canteen staff
// @access  Private
router.post('/refresh', auth, async (req, res) => {
  try {
    const staff = await CanteenStaff.findById(req.staff.id);
    if (!staff) {
      return res.status(404).json({ error: 'Staff member not found' });
    }

    // Generate new JWT token
    const payload = {
      staff: {
        id: staff.id,
        canteenId: staff.canteenId,
        role: staff.role
      }
    };

    jwt.sign(
      payload,
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' },
      (err, token) => {
        if (err) throw err;
        res.json({
          token,
          staff: staff.getPublicProfile()
        });
      }
    );
  } catch (error) {
    console.error('Canteen staff token refresh error:', error);
    res.status(500).json({ error: 'Server error during token refresh' });
  }
});

// @route   POST /api/canteen-auth/logout
// @desc    Logout canteen staff (client-side token removal)
// @access  Private
router.post('/logout', auth, (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;

