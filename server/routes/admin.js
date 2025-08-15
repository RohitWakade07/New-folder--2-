const express = require('express');
const User = require('../models/User');
const MenuItem = require('../models/MenuItem');
const Order = require('../models/Order');
const auth = require('../middleware/auth');
const router = express.Router();

// Middleware to check if user is admin
const isAdmin = (req, res, next) => {
  if (!['admin', 'super_admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
  }
  next();
};

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard statistics
// @access  Private/Admin
router.get('/dashboard', auth, isAdmin, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // User statistics
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ isActive: true });
    const newUsersToday = await User.countDocuments({
      createdAt: { $gte: today }
    });

    // Order statistics
    const totalOrders = await Order.countDocuments();
    const ordersToday = await Order.countDocuments({
      createdAt: { $gte: today }
    });
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const completedOrdersToday = await Order.countDocuments({
      status: 'completed',
      updatedAt: { $gte: today }
    });

    // Revenue statistics
    const revenueToday = await Order.aggregate([
      {
        $match: {
          status: 'completed',
          updatedAt: { $gte: today }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' }
        }
      }
    ]);

    const totalRevenue = await Order.aggregate([
      {
        $match: { status: 'completed' }
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$totalAmount' }
        }
      }
    ]);

    // Menu statistics
    const totalMenuItems = await MenuItem.countDocuments();
    const availableItems = await MenuItem.countDocuments({ isAvailable: true });
    const lowStockItems = await MenuItem.countDocuments({
      stockQuantity: { $lte: 10 }
    });

    const dashboard = {
      users: {
        total: totalUsers,
        active: activeUsers,
        newToday: newUsersToday
      },
      orders: {
        total: totalOrders,
        today: ordersToday,
        pending: pendingOrders,
        completedToday: completedOrdersToday
      },
      revenue: {
        today: revenueToday[0]?.total || 0,
        total: totalRevenue[0]?.total || 0
      },
      menu: {
        total: totalMenuItems,
        available: availableItems,
        lowStock: lowStockItems
      }
    };

    res.json(dashboard);
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/users/overview
// @desc    Get users overview with pagination
// @access  Private/Admin
router.get('/users/overview', auth, isAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, role, search, sortBy = 'createdAt', order = 'desc' } = req.query;

    let filter = {};
    
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { studentId: { $regex: search, $options: 'i' } }
      ];
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder;

    const users = await User.find(filter)
      .select('-password')
      .sort(sortOptions)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const total = await User.countDocuments(filter);

    res.json({
      users,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get users overview error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/orders/overview
// @desc    Get orders overview with pagination
// @access  Private/Admin
router.get('/orders/overview', auth, isAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, date, sortBy = 'createdAt', order = 'desc' } = req.query;

    let filter = {};
    
    if (status) filter.status = status;
    if (date) {
      const targetDate = new Date(date);
      const nextDay = new Date(targetDate);
      nextDay.setDate(nextDay.getDate() + 1);
      filter.createdAt = { $gte: targetDate, $lt: nextDay };
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder;

    const orders = await Order.find(filter)
      .populate('customer', 'name email')
      .populate('items.menuItem', 'name price')
      .populate('assignedStaff', 'name')
      .sort(sortOptions)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const total = await Order.countDocuments(filter);

    res.json({
      orders,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get orders overview error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/menu/overview
// @desc    Get menu overview with pagination
// @access  Private/Admin
router.get('/menu/overview', auth, isAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, category, isAvailable, search, sortBy = 'name', order = 'asc' } = req.query;

    let filter = {};
    
    if (category) filter.category = category;
    if (isAvailable !== undefined) filter.isAvailable = isAvailable === 'true';
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder;

    const menuItems = await MenuItem.find(filter)
      .populate('createdBy', 'name')
      .sort(sortOptions)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const total = await MenuItem.countDocuments(filter);

    res.json({
      items: menuItems,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get menu overview error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/admin/users/bulk-action
// @desc    Perform bulk actions on users
// @access  Private/Admin
router.post('/users/bulk-action', auth, isAdmin, async (req, res) => {
  try {
    const { action, userIds } = req.body;

    if (!action || !userIds || !Array.isArray(userIds)) {
      return res.status(400).json({ error: 'Invalid request data' });
    }

    let updateData = {};
    let message = '';

    switch (action) {
      case 'activate':
        updateData = { isActive: true };
        message = 'Users activated successfully';
        break;
      case 'deactivate':
        updateData = { isActive: false };
        message = 'Users deactivated successfully';
        break;
      case 'change-role':
        const { newRole } = req.body;
        if (!newRole) {
          return res.status(400).json({ error: 'New role is required' });
        }
        updateData = { role: newRole };
        message = 'User roles updated successfully';
        break;
      default:
        return res.status(400).json({ error: 'Invalid action' });
    }

    const result = await User.updateMany(
      { _id: { $in: userIds } },
      { $set: updateData }
    );

    res.json({ message, updatedCount: result.modifiedCount });
  } catch (error) {
    console.error('Bulk user action error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/admin/menu/bulk-action
// @desc    Perform bulk actions on menu items
// @access  Private/Admin
router.post('/menu/bulk-action', auth, isAdmin, async (req, res) => {
  try {
    const { action, itemIds } = req.body;

    if (!action || !itemIds || !Array.isArray(itemIds)) {
      return res.status(400).json({ error: 'Invalid request data' });
    }

    let updateData = {};
    let message = '';

    switch (action) {
      case 'activate':
        updateData = { isAvailable: true };
        message = 'Items activated successfully';
        break;
      case 'deactivate':
        updateData = { isAvailable: false };
        message = 'Items deactivated successfully';
        break;
      case 'feature':
        updateData = { isFeatured: true };
        message = 'Items featured successfully';
        break;
      case 'unfeature':
        updateData = { isFeatured: false };
        message = 'Items unfeatured successfully';
        break;
      case 'update-price':
        const { newPrice, discountPercentage } = req.body;
        if (newPrice !== undefined) {
          updateData.price = newPrice;
        }
        if (discountPercentage !== undefined) {
          updateData.discountedPrice = newPrice * (1 - discountPercentage / 100);
        }
        message = 'Item prices updated successfully';
        break;
      default:
        return res.status(400).json({ error: 'Invalid action' });
    }

    const result = await MenuItem.updateMany(
      { _id: { $in: itemIds } },
      { $set: updateData }
    );

    res.json({ message, updatedCount: result.modifiedCount });
  } catch (error) {
    console.error('Bulk menu action error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/analytics/revenue
// @desc    Get revenue analytics
// @access  Private/Admin
router.get('/analytics/revenue', auth, isAdmin, async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    
    let startDate = new Date();
    let groupBy = '$dayOfYear';
    
    switch (period) {
      case '24h':
        startDate.setHours(startDate.getHours() - 24);
        groupBy = '$hour';
        break;
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        groupBy = '$dayOfYear';
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        groupBy = '$dayOfYear';
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        groupBy = '$dayOfYear';
        break;
      default:
        startDate.setDate(startDate.getDate() - 7);
    }

    const revenueData = await Order.aggregate([
      {
        $match: {
          status: 'completed',
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: groupBy,
          totalRevenue: { $sum: '$totalAmount' },
          orderCount: { $sum: 1 },
          averageOrderValue: { $avg: '$totalAmount' }
        }
      },
      {
        $sort: { _id: 1 }
      }
    ]);

    res.json(revenueData);
  } catch (error) {
    console.error('Get revenue analytics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/analytics/orders
// @desc    Get order analytics
// @access  Private/Admin
router.get('/analytics/orders', auth, isAdmin, async (req, res) => {
  try {
    const { period = '7d' } = req.query;
    
    let startDate = new Date();
    
    switch (period) {
      case '24h':
        startDate.setHours(startDate.getHours() - 24);
        break;
      case '7d':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case '30d':
        startDate.setDate(startDate.getDate() - 30);
        break;
      case '90d':
        startDate.setDate(startDate.getDate() - 90);
        break;
      default:
        startDate.setDate(startDate.getDate() - 7);
    }

    const orderStats = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalOrders = await Order.countDocuments({ createdAt: { $gte: startDate } });
    const completedOrders = await Order.countDocuments({ 
      status: 'completed', 
      createdAt: { $gte: startDate } 
    });

    const analytics = {
      totalOrders,
      completedOrders,
      completionRate: totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0,
      byStatus: orderStats
    };

    res.json(analytics);
  } catch (error) {
    console.error('Get order analytics error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/admin/system/health
// @desc    Get system health information
// @access  Private/Admin
router.get('/system/health', auth, isAdmin, async (req, res) => {
  try {
    const health = {
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      database: {
        status: 'connected',
        collections: {
          users: await User.countDocuments(),
          menuItems: await MenuItem.countDocuments(),
          orders: await Order.countDocuments()
        }
      }
    };

    res.json(health);
  } catch (error) {
    console.error('Get system health error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
