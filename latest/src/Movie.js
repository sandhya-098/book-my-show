import mongoose from 'mongoose';

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  language: { type: String, required: true }, // "Tamil"
  posterUrl: String,
});

export default mongoose.model('Movie', movieSchema);
