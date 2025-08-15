const express = require('express');
const CanteenSettings = require('../models/CanteenSettings');
const CanteenStaff = require('../models/CanteenStaff');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/canteen-settings/:canteenId
// @desc    Get canteen settings
// @access  Public
router.get('/:canteenId', async (req, res) => {
  try {
    const { canteenId } = req.params;
    
    const settings = await CanteenSettings.findOne({ canteenId });
    if (!settings) {
      return res.status(404).json({ error: 'Canteen settings not found' });
    }

    res.json(settings);
  } catch (error) {
    console.error('Get canteen settings error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/canteen-settings/:canteenId
// @desc    Update canteen settings
// @access  Private (Canteen staff only)
router.put('/:canteenId', auth, async (req, res) => {
  try {
    const { canteenId } = req.params;
    const {
      canteenName,
      description,
      contactInfo,
      operatingHours,
      orderSettings,
      paymentSettings,
      notificationSettings,
      theme,
      specialAnnouncements,
      holidays
    } = req.body;

    // Check if staff has permission to manage settings
    const staff = await CanteenStaff.findById(req.staff.id);
    if (!staff || staff.canteenId !== canteenId || !staff.permissions.manageSettings) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }

    const updateFields = {};
    
    if (canteenName) updateFields.canteenName = canteenName;
    if (description) updateFields.description = description;
    if (contactInfo) updateFields.contactInfo = contactInfo;
    if (operatingHours) updateFields.operatingHours = operatingHours;
    if (orderSettings) updateFields.orderSettings = orderSettings;
    if (paymentSettings) updateFields.paymentSettings = paymentSettings;
    if (notificationSettings) updateFields.notificationSettings = notificationSettings;
    if (theme) updateFields.theme = theme;
    if (specialAnnouncements) updateFields.specialAnnouncements = specialAnnouncements;
    if (holidays) updateFields.holidays = holidays;

    const settings = await CanteenSettings.findOneAndUpdate(
      { canteenId },
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    if (!settings) {
      return res.status(404).json({ error: 'Canteen settings not found' });
    }

    res.json(settings);
  } catch (error) {
    console.error('Update canteen settings error:', error);
    res.status(500).json({ error: 'Server error during settings update' });
  }
});

// @route   POST /api/canteen-settings/:canteenId/announcements
// @desc    Add a new announcement
// @access  Private (Canteen staff only)
router.post('/:canteenId/announcements', auth, async (req, res) => {
  try {
    const { canteenId } = req.params;
    const { title, message, startDate, endDate } = req.body;

    // Check if staff has permission
    const staff = await CanteenStaff.findById(req.staff.id);
    if (!staff || staff.canteenId !== canteenId || !staff.permissions.manageSettings) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }

    const announcement = {
      title,
      message,
      startDate: startDate ? new Date(startDate) : new Date(),
      endDate: endDate ? new Date(endDate) : null,
      isActive: true,
      createdAt: new Date()
    };

    const settings = await CanteenSettings.findOneAndUpdate(
      { canteenId },
      { $push: { specialAnnouncements: announcement } },
      { new: true }
    );

    if (!settings) {
      return res.status(404).json({ error: 'Canteen settings not found' });
    }

    res.json(settings);
  } catch (error) {
    console.error('Add announcement error:', error);
    res.status(500).json({ error: 'Server error during announcement creation' });
  }
});

// @route   PUT /api/canteen-settings/:canteenId/announcements/:announcementId
// @desc    Update an announcement
// @access  Private (Canteen staff only)
router.put('/:canteenId/announcements/:announcementId', auth, async (req, res) => {
  try {
    const { canteenId, announcementId } = req.params;
    const { title, message, startDate, endDate, isActive } = req.body;

    // Check if staff has permission
    const staff = await CanteenStaff.findById(req.staff.id);
    if (!staff || staff.canteenId !== canteenId || !staff.permissions.manageSettings) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }

    const updateFields = {};
    if (title !== undefined) updateFields['specialAnnouncements.$.title'] = title;
    if (message !== undefined) updateFields['specialAnnouncements.$.message'] = message;
    if (startDate !== undefined) updateFields['specialAnnouncements.$.startDate'] = new Date(startDate);
    if (endDate !== undefined) updateFields['specialAnnouncements.$.endDate'] = endDate ? new Date(endDate) : null;
    if (isActive !== undefined) updateFields['specialAnnouncements.$.isActive'] = isActive;

    const settings = await CanteenSettings.findOneAndUpdate(
      { 
        canteenId,
        'specialAnnouncements._id': announcementId 
      },
      { $set: updateFields },
      { new: true }
    );

    if (!settings) {
      return res.status(404).json({ error: 'Canteen settings or announcement not found' });
    }

    res.json(settings);
  } catch (error) {
    console.error('Update announcement error:', error);
    res.status(500).json({ error: 'Server error during announcement update' });
  }
});

// @route   DELETE /api/canteen-settings/:canteenId/announcements/:announcementId
// @desc    Delete an announcement
// @access  Private (Canteen staff only)
router.delete('/:canteenId/announcements/:announcementId', auth, async (req, res) => {
  try {
    const { canteenId, announcementId } = req.params;

    // Check if staff has permission
    const staff = await CanteenStaff.findById(req.staff.id);
    if (!staff || staff.canteenId !== canteenId || !staff.permissions.manageSettings) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }

    const settings = await CanteenSettings.findOneAndUpdate(
      { canteenId },
      { $pull: { specialAnnouncements: { _id: announcementId } } },
      { new: true }
    );

    if (!settings) {
      return res.status(404).json({ error: 'Canteen settings not found' });
    }

    res.json(settings);
  } catch (error) {
    console.error('Delete announcement error:', error);
    res.status(500).json({ error: 'Server error during announcement deletion' });
  }
});

// @route   POST /api/canteen-settings/:canteenId/holidays
// @desc    Add a holiday
// @access  Private (Canteen staff only)
router.post('/:canteenId/holidays', auth, async (req, res) => {
  try {
    const { canteenId } = req.params;
    const { date, reason, isRecurring } = req.body;

    // Check if staff has permission
    const staff = await CanteenStaff.findById(req.staff.id);
    if (!staff || staff.canteenId !== canteenId || !staff.permissions.manageSettings) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }

    const holiday = {
      date: new Date(date),
      reason,
      isRecurring: isRecurring || false
    };

    const settings = await CanteenSettings.findOneAndUpdate(
      { canteenId },
      { $push: { holidays: holiday } },
      { new: true }
    );

    if (!settings) {
      return res.status(404).json({ error: 'Canteen settings not found' });
    }

    res.json(settings);
  } catch (error) {
    console.error('Add holiday error:', error);
    res.status(500).json({ error: 'Server error during holiday creation' });
  }
});

// @route   DELETE /api/canteen-settings/:canteenId/holidays/:holidayId
// @desc    Delete a holiday
// @access  Private (Canteen staff only)
router.delete('/:canteenId/holidays/:holidayId', auth, async (req, res) => {
  try {
    const { canteenId, holidayId } = req.params;

    // Check if staff has permission
    const staff = await CanteenStaff.findById(req.staff.id);
    if (!staff || staff.canteenId !== canteenId || !staff.permissions.manageSettings) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }

    const settings = await CanteenSettings.findOneAndUpdate(
      { canteenId },
      { $pull: { holidays: { _id: holidayId } } },
      { new: true }
    );

    if (!settings) {
      return res.status(404).json({ error: 'Canteen settings not found' });
    }

    res.json(settings);
  } catch (error) {
    console.error('Delete holiday error:', error);
    res.status(500).json({ error: 'Server error during holiday deletion' });
  }
});

// @route   GET /api/canteen-settings/:canteenId/status
// @desc    Get canteen status (open/closed)
// @access  Public
router.get('/:canteenId/status', async (req, res) => {
  try {
    const { canteenId } = req.params;
    
    const settings = await CanteenSettings.findOne({ canteenId });
    if (!settings) {
      return res.status(404).json({ error: 'Canteen settings not found' });
    }

    const isOpen = settings.isCurrentlyOpen();
    const nextOpening = settings.getNextOpeningTime();

    res.json({
      isOpen,
      nextOpening,
      canteenName: settings.canteenName,
      currentTime: new Date().toISOString()
    });
  } catch (error) {
    console.error('Get canteen status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/canteen-settings/:canteenId/toggle-status
// @desc    Toggle canteen active status
// @access  Private (Canteen staff only)
router.put('/:canteenId/toggle-status', auth, async (req, res) => {
  try {
    const { canteenId } = req.params;
    const { isActive } = req.body;

    // Check if staff has permission
    const staff = await CanteenStaff.findById(req.staff.id);
    if (!staff || staff.canteenId !== canteenId || !staff.permissions.manageSettings) {
      return res.status(403).json({ error: 'Access denied. Insufficient permissions.' });
    }

    const settings = await CanteenSettings.findOneAndUpdate(
      { canteenId },
      { $set: { isActive } },
      { new: true }
    );

    if (!settings) {
      return res.status(404).json({ error: 'Canteen settings not found' });
    }

    res.json(settings);
  } catch (error) {
    console.error('Toggle canteen status error:', error);
    res.status(500).json({ error: 'Server error during status toggle' });
  }
});

module.exports = router;

