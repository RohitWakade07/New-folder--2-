const express = require('express');
const MenuItem = require('../models/MenuItem');
const auth = require('../middleware/auth');
const router = express.Router();

// @route   GET /api/menu
// @desc    Get all menu items
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      search, 
      minPrice, 
      maxPrice, 
      isVegetarian, 
      isAvailable,
      sortBy = 'name',
      order = 'asc',
      page = 1,
      limit = 20
    } = req.query;

    // Build filter object
    const filter = {};
    
    if (category) filter.category = category;
    if (isVegetarian !== undefined) filter.isVegetarian = isVegetarian === 'true';
    if (isAvailable !== undefined) filter.isAvailable = isAvailable === 'true';
    
    if (minPrice || maxPrice) {
      filter.currentPrice = {};
      if (minPrice) filter.currentPrice.$gte = parseFloat(minPrice);
      if (maxPrice) filter.currentPrice.$lte = parseFloat(maxPrice);
    }

    // Build query
    let query = MenuItem.find(filter);

    // Text search
    if (search) {
      query = MenuItem.find({
        $text: { $search: search },
        ...filter
      });
    }

    // Sorting
    const sortOrder = order === 'desc' ? -1 : 1;
    if (sortBy === 'price') {
      query = query.sort({ currentPrice: sortOrder });
    } else if (sortBy === 'rating') {
      query = query.sort({ averageRating: sortOrder });
    } else if (sortBy === 'popularity') {
      query = query.sort({ dailyOrderCount: sortOrder });
    } else {
      query = query.sort({ name: sortOrder });
    }

    // Pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    query = query.skip(skip).limit(parseInt(limit));

    // Execute query
    const menuItems = await query.populate('createdBy', 'name');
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
    console.error('Get menu error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/menu/:id
// @desc    Get menu item by ID
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id)
      .populate('createdBy', 'name')
      .populate('ratings.userId', 'name');

    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    res.json(menuItem);
  } catch (error) {
    console.error('Get menu item error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/menu
// @desc    Create new menu item (admin only)
// @access  Private/Admin
router.post('/', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (!['admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }

    const {
      name,
      description,
      category,
      subcategory,
      price,
      discountedPrice,
      images,
      ingredients,
      nutritionalInfo,
      dietaryTags,
      spiceLevel,
      preparationTime,
      isAvailable,
      isPopular,
      isFeatured,
      stockQuantity,
      minStockLevel,
      maxDailyOrders,
      customizationOptions,
      allergens,
      expiryDate
    } = req.body;

    const menuItem = new MenuItem({
      name,
      description,
      category,
      subcategory,
      price,
      discountedPrice,
      images,
      ingredients,
      nutritionalInfo,
      dietaryTags,
      spiceLevel,
      preparationTime,
      isAvailable,
      isPopular,
      isFeatured,
      stockQuantity,
      minStockLevel,
      maxDailyOrders,
      customizationOptions,
      allergens,
      expiryDate,
      createdBy: req.user.id
    });

    await menuItem.save();
    
    const populatedItem = await MenuItem.findById(menuItem._id)
      .populate('createdBy', 'name');

    res.status(201).json(populatedItem);
  } catch (error) {
    console.error('Create menu item error:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   PUT /api/menu/:id
// @desc    Update menu item (admin only)
// @access  Private/Admin
router.put('/:id', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (!['admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }

    const updateFields = req.body;
    delete updateFields.createdBy; // Prevent changing creator

    const menuItem = await MenuItem.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name');

    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    res.json(menuItem);
  } catch (error) {
    console.error('Update menu item error:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({ error: messages.join(', ') });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   DELETE /api/menu/:id
// @desc    Delete menu item (admin only)
// @access  Private/Admin
router.delete('/:id', auth, async (req, res) => {
  try {
    // Check if user is admin
    if (!['admin', 'super_admin'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
    }

    const menuItem = await MenuItem.findById(req.params.id);
    
    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    await MenuItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    console.error('Delete menu item error:', error);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   POST /api/menu/:id/rate
// @desc    Rate a menu item
// @access  Private
router.post('/:id/rate', auth, async (req, res) => {
  try {
    const { rating, review } = req.body;
    
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    const menuItem = await MenuItem.findById(req.params.id);
    
    if (!menuItem) {
      return res.status(404).json({ error: 'Menu item not found' });
    }

    // Check if user already rated this item
    const existingRatingIndex = menuItem.ratings.findIndex(
      r => r.userId.toString() === req.user.id
    );

    if (existingRatingIndex !== -1) {
      // Update existing rating
      menuItem.ratings[existingRatingIndex].rating = rating;
      menuItem.ratings[existingRatingIndex].review = review;
      menuItem.ratings[existingRatingIndex].date = new Date();
    } else {
      // Add new rating
      menuItem.ratings.push({
        userId: req.user.id,
        rating,
        review,
        date: new Date()
      });
    }

    await menuItem.save();
    
    const populatedItem = await MenuItem.findById(menuItem._id)
      .populate('createdBy', 'name')
      .populate('ratings.userId', 'name');

    res.json(populatedItem);
  } catch (error) {
    console.error('Rate menu item error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/menu/categories/list
// @desc    Get all available categories
// @access  Public
router.get('/categories/list', async (req, res) => {
  try {
    const categories = await MenuItem.distinct('category');
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/menu/featured/list
// @desc    Get featured menu items
// @access  Public
router.get('/featured/list', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const featuredItems = await MenuItem.findFeatured(parseInt(limit))
      .populate('createdBy', 'name');
    
    res.json(featuredItems);
  } catch (error) {
    console.error('Get featured items error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// @route   GET /api/menu/popular/list
// @desc    Get popular menu items
// @access  Public
router.get('/popular/list', async (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const popularItems = await MenuItem.findPopular(parseInt(limit))
      .populate('createdBy', 'name');
    
    res.json(popularItems);
  } catch (error) {
    console.error('Get popular items error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
