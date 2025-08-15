const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/orders
// @desc    Get user orders or all orders (admin)
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { 
      status, 
      page = 1, 
      limit = 20,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;

    let query = {};
    
    // If not admin, only show user's orders
    if (!['admin', 'super_admin'].includes(req.user.role)) {
      query.customer = req.user.id;
    }
    
    if (status) {
      query.status = status;
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder;

    const orders = await Order.find(query)
      .populate('customer', 'name email')
      .populate('items.menuItem', 'name price images')
      .populate('assignedStaff', 'name')
      .sort(sortOptions)
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    const total = await Order.countDocuments(query);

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
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/orders/:id
// @desc    Get order by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('customer', 'name email phone')
      .populate('items.menuItem', 'name price images description')
      .populate('assignedStaff', 'name')
      .populate('statusHistory.updatedBy', 'name');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if user can access this order
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin' && req.user.id !== order.customer._id.toString()) {
      return res.status(403).json({ error: 'Access denied. You can only view your own orders.' });
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ error: 'Order not found' });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/orders
// @desc    Create new order
// @access  Private
router.post('/', auth, async (req, res) => {
  try {
    const {
      items,
      orderType,
      paymentMethod,
      deliveryAddress,
      contactPhone,
      specialInstructions,
      estimatedPreparationTime
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    // Validate items and calculate totals
    let subtotal = 0;
    const validatedItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem) {
        return res.status(400).json({ error: `Menu item ${item.menuItem} not found` });
      }

      if (!menuItem.isAvailable) {
        return res.status(400).json({ error: `Item ${menuItem.name} is not available` });
      }

      if (menuItem.stockQuantity < item.quantity) {
        return res.status(400).json({ error: `Insufficient stock for ${menuItem.name}` });
      }

      const unitPrice = menuItem.currentPrice;
      const totalPrice = unitPrice * item.quantity;
      subtotal += totalPrice;

      validatedItems.push({
        menuItem: item.menuItem,
        quantity: item.quantity,
        unitPrice,
        totalPrice,
        customization: item.customization || [],
        specialInstructions: item.specialInstructions
      });

      // Update stock
      menuItem.stockQuantity -= item.quantity;
      menuItem.dailyOrderCount += item.quantity;
      await menuItem.save();
    }

    // Calculate totals
    const tax = subtotal * 0.1; // 10% tax
    const deliveryFee = orderType === 'delivery' ? 2.99 : 0;
    const totalAmount = subtotal + tax + deliveryFee;

    const order = new Order({
      customer: req.user.id,
      items: validatedItems,
      orderType,
      paymentMethod,
      subtotal,
      tax,
      deliveryFee,
      totalAmount,
      estimatedPreparationTime: estimatedPreparationTime || 20,
      deliveryAddress,
      contactPhone,
      specialInstructions
    });

    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate('customer', 'name email')
      .populate('items.menuItem', 'name price images');

    res.status(201).json(populatedOrder);
  } catch (error) {
    console.error('Create order error:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/status
// @desc    Update order status (admin/staff only)
// @access  Private/Admin/Staff
router.put('/:id/status', auth, async (req, res) => {
  try {
    // Check if user is staff or admin
    if (!['staff', 'admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Staff privileges required.' });
    }

    const { status, notes } = req.body;

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.status = status;
    if (notes) {
      order.notes = notes;
    }

    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate('customer', 'name email')
      .populate('items.menuItem', 'name price images')
      .populate('assignedStaff', 'name');

    res.json(populatedOrder);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/assign
// @desc    Assign order to staff member (admin only)
// @access  Private/Admin
router.put('/:id/assign', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (!['admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }

    const { assignedStaff } = req.body;

    if (!assignedStaff) {
      return res.status(400).json({ error: 'Staff member ID is required' });
    }

    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    order.assignedStaff = assignedStaff;
    await order.save();

    const populatedOrder = await Order.findById(order._id)
      .populate('customer', 'name email')
      .populate('items.menuItem', 'name price images')
      .populate('assignedStaff', 'name');

    res.json(populatedOrder);
  } catch (error) {
    console.error('Assign order error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/orders/:id/cancel
// @desc    Cancel order
// @access  Private
router.put('/:id/cancel', auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Check if user can cancel this order
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin' && req.user.id !== order.customer.toString()) {
      return res.status(403).json({ error: 'Access denied. You can only cancel your own orders.' });
    }

    // Only allow cancellation of pending or confirmed orders
    if (!['pending', 'confirmed'].includes(order.status)) {
      return res.status(400).json({ error: 'Cannot cancel order in current status' });
    }

    order.status = 'cancelled';
    await order.save();

    // Restore stock
    for (const item of order.items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (menuItem) {
        menuItem.stockQuantity += item.quantity;
        menuItem.dailyOrderCount = Math.max(0, menuItem.dailyOrderCount - item.quantity);
        await menuItem.save();
      }
    }

    const populatedOrder = await Order.findById(order._id)
      .populate('customer', 'name email')
      .populate('items.menuItem', 'name price images');

    res.json(populatedOrder);
  } catch (error) {
    console.error('Cancel order error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/orders/stats/daily
// @desc    Get daily order statistics (admin only)
// @access  Private/Admin
router.get('/stats/daily', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (!['admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }

    const { date } = req.query;
    const targetDate = date ? new Date(date) : new Date();

    const stats = await Order.getDailyStats(targetDate);
    
    if (stats.length === 0) {
      res.json({
        totalOrders: 0,
        totalRevenue: 0,
        averageOrderValue: 0,
        pendingOrders: 0,
        completedOrders: 0
      });
    } else {
      res.json(stats[0]);
    }
  } catch (error) {
    console.error('Get daily stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/orders/pending/list
// @desc    Get pending orders (staff/admin only)
// @access  Private/Staff/Admin
router.get('/pending/list', auth, async (req, res) => {
  try {
    // Check if user is staff or admin
    if (!['staff', 'admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Staff privileges required.' });
    }

    const pendingOrders = await Order.findPending()
      .populate('customer', 'name email')
      .populate('items.menuItem', 'name price images')
      .populate('assignedStaff', 'name');

    res.json(pendingOrders);
  } catch (error) {
    console.error('Get pending orders error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
