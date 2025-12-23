const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    language: { type: String, required: true },
    posterUrl: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Movie', movieSchema);

