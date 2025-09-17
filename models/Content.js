const mongoose = require('mongoose');

const episodeSchema = new mongoose.Schema({
  episodeNumber: { type: Number, required: true },
  title: { type: String, required: true },
  description: { type: String },
  duration: { type: String },
  videoUrl: { type: String, required: true },
  thumbnail: { type: String }
});

const seasonSchema = new mongoose.Schema({
  seasonNumber: { type: Number, required: true },
  episodes: [episodeSchema]
});

const contentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  type: { type: String, required: true, enum: ['movie', 'series'] },
  genres: [{ type: String }],
  releaseYear: { type: Number, required: true },
  duration: { type: String },
  rating: { type: String },
  posterUrl: { type: String, required: true },
  thumbnailUrl: { type: String, required: true },
  videoUrl: { type: String },
  trailerUrl: { type: String },
  quality: [{ type: String }],
  languages: [{ type: String }],
  imdbRating: { type: Number },
  seasons: [seasonSchema],
  isFeatured: { type: Boolean, default: false },
  isTrending: { type: Boolean, default: false },
  viewCount: { type: Number, default: 0 },
  cast: [{ type: String }],
  director: [{ type: String }],
  tags: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('Content', contentSchema);
