import mongoose from 'mongoose';

const seatSchema = new mongoose.Schema({
  seatId: String,                         // e.g. "A1"
  status: { type: String, default: 'AVAILABLE' }, // AVAILABLE / BOOKED
});

const showSchema = new mongoose.Schema({
  movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
  theatreName: { type: String, required: true },
  city: { type: String, required: true },        // Pollachi / Coimbatore
  startTime: { type: Date, required: true },
  seats: [seatSchema],
});

export default mongoose.model('Show', showSchema);
