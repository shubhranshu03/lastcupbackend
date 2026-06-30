import express from 'express';
import Drink from '../models/Drink.js';
import User from '../models/User.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Calculate caffeine decay (half-life is ~5.7 hours)
const calculateActiveCaffeine = (drinks) => {
  const now = new Date();
  const halfLife = 5.7 * 60 * 60 * 1000; // 5.7 hours in milliseconds

  return drinks.reduce((total, drink) => {
    const timeSinceDrink = now - new Date(drink.timestamp);
    const decayFactor = Math.pow(0.5, timeSinceDrink / halfLife);
    return total + (drink.caffeineAmount * decayFactor);
  }, 0);
};

// Get dashboard data
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    const { range = 'today' } = req.query;

    let startDate = new Date();
    let endDate = new Date();

    switch (range) {
      case 'today':
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
        break;
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'month':
        startDate.setDate(startDate.getDate() - 30);
        startDate.setHours(0, 0, 0, 0);
        break;
      default:
        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(23, 59, 59, 999);
    }

    // Get all drinks in range
    const drinks = await Drink.find({
      userId: req.user.userId,
      timestamp: { $gte: startDate, $lte: endDate }
    }).sort({ timestamp: -1 });

    // Calculate metrics
    const totalCaffeine = drinks.reduce((sum, d) => sum + d.caffeineAmount, 0);
    const activeCaffeine = calculateActiveCaffeine(drinks);
    const drinkCount = drinks.length;
    const jitterZone = activeCaffeine > 400;
    const dailyLimit = user.dailyCaffeineLimit || 400;
    const safetyPercentage = Math.min((activeCaffeine / dailyLimit) * 100, 100);

    // Calculate sleep impact
    const lastDrink = drinks[0];
    let estimatedClearTime = null;
    if (lastDrink) {
      const timeToClear = Math.log2(lastDrink.caffeineAmount / 25) * 5.7; // hours to clear 25mg
      estimatedClearTime = new Date(new Date(lastDrink.timestamp).getTime() + timeToClear * 60 * 60 * 1000);
    }

    // Get daily breakdown for chart
    const dailyData = {};
    drinks.forEach(drink => {
      const date = new Date(drink.timestamp).toLocaleDateString();
      if (!dailyData[date]) {
        dailyData[date] = { count: 0, total: 0 };
      }
      dailyData[date].count += 1;
      dailyData[date].total += drink.caffeineAmount;
    });

    res.json({
      success: true,
      stats: {
        totalCaffeine: Math.round(totalCaffeine),
        activeCaffeine: Math.round(activeCaffeine),
        drinkCount,
        jitterZone,
        safetyPercentage: Math.round(safetyPercentage),
        estimatedClearTime,
        dailyLimit
      },
      drinks: drinks.slice(0, 10), // Last 10 drinks
      dailyData,
      range
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch dashboard stats',
      error: error.message
    });
  }
});

// Get weekly chart data
router.get('/weekly', authenticateToken, async (req, res) => {
  try {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);
    startDate.setHours(0, 0, 0, 0);

    const drinks = await Drink.find({
      userId: req.user.userId,
      timestamp: { $gte: startDate }
    });

    const weeklyData = {};
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Initialize all days
    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      const dayStr = date.toLocaleDateString();
      const dayName = days[date.getDay()];
      weeklyData[dayStr] = { day: dayName, total: 0, count: 0 };
    }

    // Fill in data
    drinks.forEach(drink => {
      const date = new Date(drink.timestamp).toLocaleDateString();
      if (weeklyData[date]) {
        weeklyData[date].total += drink.caffeineAmount;
        weeklyData[date].count += 1;
      }
    });

    const chartData = Object.values(weeklyData);

    res.json({
      success: true,
      weeklyData: chartData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weekly data',
      error: error.message
    });
  }
});

// Get drink streak
router.get('/streak', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    let streakDays = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);

    while (true) {
      const endDate = new Date(currentDate);
      endDate.setHours(23, 59, 59, 999);

      const drinksOnDay = await Drink.countDocuments({
        userId: req.user.userId,
        timestamp: { $gte: currentDate, $lte: endDate }
      });

      if (drinksOnDay > 0) {
        streakDays++;
        currentDate.setDate(currentDate.getDate() - 1);
      } else {
        break;
      }
    }

    res.json({
      success: true,
      streak: streakDays
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to calculate streak',
      error: error.message
    });
  }
});

export default router;
