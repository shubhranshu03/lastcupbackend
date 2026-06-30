import mongoose from 'mongoose';

const drinkSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  drinkType: {
    type: String,
    enum: [
      'Espresso',
      'Americano',
      'Cold Brew',
      'Latte',
      'Cappuccino',
      'Red Bull',
      'Monster',
      'Bang',
      'Celsius',
      'Green Tea',
      'Black Tea',
      'Matcha',
      'Custom'
    ],
    required: true
  },
  caffeineAmount: {
    type: Number,
    required: true,
    min: 0
  },
  volume: {
    type: Number,
    default: null // in ml, optional for custom drinks
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  notes: {
    type: String,
    default: ''
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Index for faster queries
drinkSchema.index({ userId: 1, timestamp: -1 });

export default mongoose.model('Drink', drinkSchema);
