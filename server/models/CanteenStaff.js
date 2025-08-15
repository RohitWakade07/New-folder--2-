const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const canteenStaffSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  canteenId: {
    type: String,
    required: [true, 'Canteen ID is required'],
    unique: true
  },
  canteenName: {
    type: String,
    required: [true, 'Canteen name is required'],
    trim: true
  },
  role: {
    type: String,
    enum: ['manager', 'staff'],
    default: 'staff'
  },
  phone: {
    type: String,
    match: [/^[\+]?[1-9][\d]{0,15}$/, 'Please enter a valid phone number']
  },
  avatar: {
    type: String,
    default: null
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
  },
  permissions: {
    manageMenu: { type: Boolean, default: true },
    manageOrders: { type: Boolean, default: true },
    manageStaff: { type: Boolean, default: false },
    viewAnalytics: { type: Boolean, default: true },
    manageSettings: { type: Boolean, default: false }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for better query performance
canteenStaffSchema.index({ email: 1 });
canteenStaffSchema.index({ canteenId: 1 });
canteenStaffSchema.index({ role: 1 });
canteenStaffSchema.index({ isActive: 1 });

// Pre-save middleware to hash password
canteenStaffSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
canteenStaffSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to get public profile (without sensitive data)
canteenStaffSchema.methods.getPublicProfile = function() {
  const staffObject = this.toObject();
  delete staffObject.password;
  delete staffObject.__v;
  return staffObject;
};

// Static method to find active staff
canteenStaffSchema.statics.findActive = function() {
  return this.find({ isActive: true });
};

// Static method to find staff by canteen
canteenStaffSchema.statics.findByCanteen = function(canteenId) {
  return this.find({ canteenId, isActive: true });
};

module.exports = mongoose.model('CanteenStaff', canteenStaffSchema);

