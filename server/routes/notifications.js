const express = require('express');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/notifications
// @desc    Get user notifications
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    // For now, return mock notifications
    // In a real app, you'd have a Notification model
    const notifications = [
      {
        id: 1,
        type: 'order_update',
        title: 'Order Status Updated',
        message: 'Your order #12345 is now being prepared',
        isRead: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
        data: {
          orderId: '12345',
          status: 'preparing'
        }
      },
      {
        id: 2,
        type: 'promotion',
        title: 'Special Offer!',
        message: 'Get 20% off on your next order above $15',
        isRead: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        data: {
          discount: 20,
          minAmount: 15
        }
      },
      {
        id: 3,
        type: 'system',
        title: 'Welcome to College Canteen!',
        message: 'Thank you for joining us. Start ordering delicious food!',
        isRead: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
        data: {}
      }
    ];

    res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/notifications/:id/read
// @desc    Mark notification as read
// @access  Private
router.put('/:id/read', auth, async (req, res) => {
  try {
    // In a real app, you'd update the notification in the database
    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/notifications/read-all
// @desc    Mark all notifications as read
// @access  Private
router.put('/read-all', auth, async (req, res) => {
  try {
    // In a real app, you'd update all notifications for the user
    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/notifications/:id
// @desc    Delete notification
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    // In a real app, you'd delete the notification from the database
    res.json({ message: 'Notification deleted' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/notifications/unread-count
// @desc    Get unread notification count
// @access  Private
router.get('/unread-count', auth, async (req, res) => {
  try {
    // For now, return mock count
    // In a real app, you'd count unread notifications from the database
    const unreadCount = 1;
    res.json({ unreadCount });
  } catch (error) {
    console.error('Get unread count error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
