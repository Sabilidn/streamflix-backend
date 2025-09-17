const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  plan: {
    type: String,
    enum: ['free', 'premium', 'premium_plus'],
    default: 'free'
  },
  status: {
    type: String,
    enum: ['active', 'canceled', 'expired', 'pending'],
    default: 'active'
  },
  currentPeriodStart: {
    type: Date,
    default: Date.now
  },
  currentPeriodEnd: {
    type: Date,
    default: function() {
      const date = new Date();
      date.setMonth(date.getMonth() + 1); // 1 month subscription
      return date;
    }
  },
  cancelAtPeriodEnd: {
    type: Boolean,
    default: false
  },
  paymentMethod: {
    type: String,
    enum: ['credit_card', 'paypal', 'bank_transfer', null],
    default: null
  },
  stripeCustomerId: {
    type: String,
    sparse: true
  },
  stripeSubscriptionId: {
    type: String,
    sparse: true
  },
  paymentHistory: [{
    amount: Number,
    currency: {
      type: String,
      default: 'USD'
    },
    status: {
      type: String,
      enum: ['succeeded', 'pending', 'failed', 'refunded']
    },
    paymentMethod: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  features: {
    hdStreaming: {
      type: Boolean,
      default: false
    },
    uhdStreaming: {
      type: Boolean,
      default: false
    },
    simultaneousStreams: {
      type: Number,
      default: 1
    },
    offlineDownloads: {
      type: Boolean,
      default: false
    },
    adFree: {
      type: Boolean,
      default: false
    }
  }
}, {
  timestamps: true
});

// Virtual for checking if subscription is active
subscriptionSchema.virtual('isActive').get(function() {
  return this.status === 'active' && this.currentPeriodEnd > new Date();
});

// Virtual for days remaining
subscriptionSchema.virtual('daysRemaining').get(function() {
  const now = new Date();
  const diffTime = Math.abs(this.currentPeriodEnd - now);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
});

// Update user's subscription tier when subscription changes
subscriptionSchema.post('save', async function() {
  const User = mongoose.model('User');
  await User.findByIdAndUpdate(this.userId, {
    subscription: this.plan
  });
});

// Update features based on plan
subscriptionSchema.pre('save', function(next) {
  switch (this.plan) {
    case 'free':
      this.features = {
        hdStreaming: false,
        uhdStreaming: false,
        simultaneousStreams: 1,
        offlineDownloads: false,
        adFree: false
      };
      break;
    case 'premium':
      this.features = {
        hdStreaming: true,
        uhdStreaming: false,
        simultaneousStreams: 2,
        offlineDownloads: true,
        adFree: true
      };
      break;
    case 'premium_plus':
      this.features = {
        hdStreaming: true,
        uhdStreaming: true,
        simultaneousStreams: 4,
        offlineDownloads: true,
        adFree: true
      };
      break;
  }
  next();
});

module.exports = mongoose.model('Subscription', subscriptionSchema);
