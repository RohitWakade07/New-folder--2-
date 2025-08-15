const mongoose = require('mongoose');

const operatingHoursSchema = new mongoose.Schema({
  day: {
    type: String,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'],
    required: true
  },
  isOpen: {
    type: Boolean,
    default: true
  },
  openTime: {
    type: String,
    default: '08:00'
  },
  closeTime: {
    type: String,
    default: '18:00'
  },
  breakStart: {
    type: String,
    default: null
  },
  breakEnd: {
    type: String,
    default: null
  }
});

const canteenSettingsSchema = new mongoose.Schema({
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
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  contactInfo: {
    phone: String,
    email: String,
    address: String,
    location: {
      building: String,
      floor: String,
      room: String
    }
  },
  operatingHours: [operatingHoursSchema],
  isActive: {
    type: Boolean,
    default: true
  },
  orderSettings: {
    maxOrderValue: {
      type: Number,
      default: 1000
    },
    minOrderValue: {
      type: Number,
      default: 10
    },
    advanceOrderHours: {
      type: Number,
      default: 24
    },
    allowAdvanceOrders: {
      type: Boolean,
      default: true
    },
    allowCancellations: {
      type: Boolean,
      default: true
    },
    cancellationWindow: {
      type: Number,
      default: 30 // minutes
    }
  },
  paymentSettings: {
    acceptCash: {
      type: Boolean,
      default: true
    },
    acceptCard: {
      type: Boolean,
      default: true
    },
    acceptDigitalWallet: {
      type: Boolean,
      default: true
    },
    acceptUPI: {
      type: Boolean,
      default: true
    }
  },
  notificationSettings: {
    emailNotifications: {
      type: Boolean,
      default: true
    },
    smsNotifications: {
      type: Boolean,
      default: false
    },
    pushNotifications: {
      type: Boolean,
      default: true
    }
  },
  theme: {
    primaryColor: {
      type: String,
      default: '#3B82F6'
    },
    secondaryColor: {
      type: String,
      default: '#1F2937'
    },
    logo: {
      type: String,
      default: null
    },
    banner: {
      type: String,
      default: null
    }
  },
  specialAnnouncements: [{
    title: String,
    message: String,
    isActive: {
      type: Boolean,
      default: true
    },
    startDate: Date,
    endDate: Date,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  holidays: [{
    date: Date,
    reason: String,
    isRecurring: {
      type: Boolean,
      default: false
    }
  }]
}, {
  timestamps: true
});

// Index for better query performance
canteenSettingsSchema.index({ canteenId: 1 });
canteenSettingsSchema.index({ isActive: 1 });

// Method to check if canteen is currently open
canteenSettingsSchema.methods.isCurrentlyOpen = function() {
  const now = new Date();
  const currentDay = now.toLocaleLowerCase().slice(0, 3);
  const currentTime = now.toTimeString().slice(0, 5);
  
  const todayHours = this.operatingHours.find(hours => 
    hours.day.toLowerCase() === currentDay
  );
  
  if (!todayHours || !todayHours.isOpen) {
    return false;
  }
  
  // Check if current time is within operating hours
  if (currentTime >= todayHours.openTime && currentTime <= todayHours.closeTime) {
    // Check if we're in break time
    if (todayHours.breakStart && todayHours.breakEnd) {
      if (currentTime >= todayHours.breakStart && currentTime <= todayHours.breakEnd) {
        return false;
      }
    }
    return true;
  }
  
  return false;
};

// Method to get next opening time
canteenSettingsSchema.methods.getNextOpeningTime = function() {
  const now = new Date();
  const currentDay = now.getDay(); // 0 = Sunday, 1 = Monday, etc.
  
  // Check today first
  const todayHours = this.operatingHours.find(hours => 
    hours.day.toLowerCase() === ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][currentDay]
  );
  
  if (todayHours && todayHours.isOpen) {
    const currentTime = now.toTimeString().slice(0, 5);
    if (currentTime < todayHours.openTime) {
      return {
        day: todayHours.day,
        time: todayHours.openTime
      };
    }
  }
  
  // Check next days
  for (let i = 1; i <= 7; i++) {
    const nextDay = (currentDay + i) % 7;
    const nextDayName = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'][nextDay];
    const nextDayHours = this.operatingHours.find(hours => 
      hours.day.toLowerCase() === nextDayName
    );
    
    if (nextDayHours && nextDayHours.isOpen) {
      return {
        day: nextDayHours.day,
        time: nextDayHours.openTime
      };
    }
  }
  
  return null;
};

module.exports = mongoose.model('CanteenSettings', canteenSettingsSchema);

