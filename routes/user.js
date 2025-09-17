const express = require('express');
const auth = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { username, profilePicture, preferences } = req.body;
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { username, profilePicture, preferences },
      { new: true }
    ).select('-password');

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add to watchlist
router.post('/watchlist/:contentId', auth, async (req, res) => {
  try {
    const { contentId } = req.params;
    const user = await User.findById(req.user._id);

    if (!user.watchlist.includes(contentId)) {
      user.watchlist.push(contentId);
      await user.save();
    }

    res.json({ message: 'Added to watchlist', watchlist: user.watchlist });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove from watchlist
router.delete('/watchlist/:contentId', auth, async (req, res) => {
  try {
    const { contentId } = req.params;
    const user = await User.findById(req.user._id);

    user.watchlist = user.watchlist.filter(id => id !== contentId);
    await user.save();

    res.json({ message: 'Removed from watchlist', watchlist: user.watchlist });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update continue watching
router.post('/continue-watching', auth, async (req, res) => {
  try {
    const { contentId, currentTime } = req.body;
    const user = await User.findById(req.user._id);

    const existingIndex = user.continueWatching.findIndex(
      item => item.contentId === contentId
    );

    if (existingIndex !== -1) {
      user.continueWatching[existingIndex] = {
        contentId,
        currentTime,
        lastWatched: new Date()
      };
    } else {
      user.continueWatching.push({
        contentId,
        currentTime,
        lastWatched: new Date()
      });
    }

    await user.save();
    res.json({ message: 'Continue watching updated' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
