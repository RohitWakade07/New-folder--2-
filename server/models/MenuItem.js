const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true,
    maxlength: [100, 'Item name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['breakfast', 'lunch', 'dinner', 'snacks', 'beverages', 'desserts', 'salads', 'soups']
  },
  subcategory: {
    type: String,
    trim: true
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  discountedPrice: {
    type: Number,
    min: [0, 'Discounted price cannot be negative'],
    validate: {
      validator: function(value) {
        return !value || value <= this.price;
      },
      message: 'Discounted price cannot be higher than original price'
    }
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    alt: String,
    isPrimary: {
      type: Boolean,
      default: false
    }
  }],
  ingredients: [{
    name: String,
    allergen: {
      type: Boolean,
      default: false
    }
  }],
  nutritionalInfo: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
    fiber: Number,
    sugar: Number
  },
  dietaryTags: [{
    type: String,
    enum: ['vegetarian', 'vegan', 'gluten-free', 'dairy-free', 'nut-free', 'halal', 'kosher']
  }],
  spiceLevel: {
    type: String,
    enum: ['mild', 'medium', 'hot', 'extra-hot'],
    default: 'mild'
  },
  preparationTime: {
    type: Number, // in minutes
    min: [0, 'Preparation time cannot be negative']
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  isPopular: {
    type: Boolean,
    default: false
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  stockQuantity: {
    type: Number,
    default: 0,
    min: [0, 'Stock quantity cannot be negative']
  },
  minStockLevel: {
    type: Number,
    default: 5,
    min: [0, 'Minimum stock level cannot be negative']
  },
  maxDailyOrders: {
    type: Number,
    default: 100
  },
  dailyOrderCount: {
    type: Number,
    default: 0
  },
  ratings: [{
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    review: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalRatings: {
    type: Number,
    default: 0
  },
  customizationOptions: [{
    name: String,
    options: [String],
    additionalPrice: {
      type: Number,
      default: 0
    }
  }],
  allergens: [String],
  expiryDate: Date,
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for discount percentage
menuItemSchema.virtual('discountPercentage').get(function() {
  if (this.discountedPrice && this.price) {
    return Math.round(((this.price - this.discountedPrice) / this.price) * 100);
  }
  return 0;
});

// Virtual for current price (discounted or original)
menuItemSchema.virtual('currentPrice').get(function() {
  return this.discountedPrice || this.price;
});

// Virtual for stock status
menuItemSchema.virtual('stockStatus').get(function() {
  if (this.stockQuantity === 0) return 'out-of-stock';
  if (this.stockQuantity <= this.minStockLevel) return 'low-stock';
  return 'in-stock';
});

// Indexes for better query performance
menuItemSchema.index({ category: 1, isAvailable: 1 });
menuItemSchema.index({ isPopular: 1, isAvailable: 1 });
menuItemSchema.index({ isFeatured: 1, isAvailable: 1 });
menuItemSchema.index({ name: 'text', description: 'text' });
menuItemSchema.index({ price: 1 });
menuItemSchema.index({ averageRating: -1 });

// Pre-save middleware to calculate average rating
menuItemSchema.pre('save', function(next) {
  if (this.ratings && this.ratings.length > 0) {
    const totalRating = this.ratings.reduce((sum, rating) => sum + rating.rating, 0);
    this.averageRating = totalRating / this.ratings.length;
    this.totalRatings = this.ratings.length;
  }
  next();
});

// Static method to find available items
menuItemSchema.statics.findAvailable = function() {
  return this.find({ isAvailable: true, stockQuantity: { $gt: 0 } });
};

// Static method to find items by category
menuItemSchema.statics.findByCategory = function(category) {
  return this.find({ category, isAvailable: true });
};

// Static method to find popular items
menuItemSchema.statics.findPopular = function(limit = 10) {
  return this.find({ isPopular: true, isAvailable: true }).limit(limit);
};

// Static method to find featured items
menuItemSchema.statics.findFeatured = function(limit = 10) {
  return this.find({ isFeatured: true, isAvailable: true }).limit(limit);
};

// Static method to search items
menuItemSchema.statics.searchItems = function(query) {
  return this.find({
    $text: { $search: query },
    isAvailable: true
  }).sort({ score: { $meta: 'textScore' } });
};

module.exports = mongoose.model('MenuItem', menuItemSchema);
