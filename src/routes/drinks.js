import express from 'express';
import Drink from '../models/Drink.js';
import { authenticateToken, validateInput } from '../middleware/auth.js';

const router = express.Router();

// Add a new drink
router.post('/', authenticateToken, validateInput(['drinkType', 'caffeineAmount']), async (req, res) => {
  try {
    const { drinkType, caffeineAmount, volume, notes } = req.body;

    const drink = new Drink({
      userId: req.user.userId,
      drinkType,
      caffeineAmount,
      volume,
      notes,
      timestamp: new Date()
    });

    await drink.save();

    res.status(201).json({
      success: true,
      message: 'Drink logged successfully',
      drink
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to log drink',
      error: error.message
    });
  }
});

// Get all drinks for a user (with pagination)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { limit = 50, skip = 0, date } = req.query;
    let query = { userId: req.user.userId };

    // Filter by date if provided
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);

      query.timestamp = {
        $gte: startDate,
        $lte: endDate
      };
    }

    const drinks = await Drink.find(query)
      .sort({ timestamp: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Drink.countDocuments(query);

    res.json({
      success: true,
      drinks,
      total,
      limit: parseInt(limit),
      skip: parseInt(skip)
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch drinks',
      error: error.message
    });
  }
});

// Get drinks for today
router.get('/today', authenticateToken, async (req, res) => {
  try {
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    const endDate = new Date();
    endDate.setHours(23, 59, 59, 999);

    const drinks = await Drink.find({
      userId: req.user.userId,
      timestamp: {
        $gte: startDate,
        $lte: endDate
      }
    }).sort({ timestamp: -1 });

    const totalCaffeine = drinks.reduce((sum, drink) => sum + drink.caffeineAmount, 0);

    res.json({
      success: true,
      drinks,
      totalCaffeine,
      drinkCount: drinks.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch today\'s drinks',
      error: error.message
    });
  }
});

// Update a drink
router.put('/:drinkId', authenticateToken, async (req, res) => {
  try {
    const drink = await Drink.findOne({
      _id: req.params.drinkId,
      userId: req.user.userId
    });

    if (!drink) {
      return res.status(404).json({
        success: false,
        message: 'Drink not found'
      });
    }

    const { drinkType, caffeineAmount, volume, notes } = req.body;
    if (drinkType) drink.drinkType = drinkType;
    if (caffeineAmount) drink.caffeineAmount = caffeineAmount;
    if (volume) drink.volume = volume;
    if (notes) drink.notes = notes;

    await drink.save();

    res.json({
      success: true,
      message: 'Drink updated successfully',
      drink
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to update drink',
      error: error.message
    });
  }
});

// Delete a drink
router.delete('/:drinkId', authenticateToken, async (req, res) => {
  try {
    const drink = await Drink.findOneAndDelete({
      _id: req.params.drinkId,
      userId: req.user.userId
    });

    if (!drink) {
      return res.status(404).json({
        success: false,
        message: 'Drink not found'
      });
    }

    res.json({
      success: true,
      message: 'Drink deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete drink',
      error: error.message
    });
  }
});

export default router;
