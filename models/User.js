const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  profilePicture: { type: String },
  subscription: { type: String, default: 'free' },
  watchlist: [{ type: String }],
  continueWatching: [{
    contentId: { type: String },
    currentTime: { type: Number },
    lastWatched: { type: Date, default: Date.now }
  }],
  preferences: {
    genres: [{ type: String }],
    languages: [{ type: String }]
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
