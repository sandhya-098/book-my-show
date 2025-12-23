const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema(
  {
    seatId: { type: String, required: true },
    status: { type: String, enum: ['AVAILABLE', 'BOOKED'], default: 'AVAILABLE' },
  },
  { _id: false }
);

const showSchema = new mongoose.Schema(
  {
    movieId: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
    theatreName: { type: String, required: true },
    city: { type: String, required: true },
    startTime: { type: Date, required: true },
    seats: { type: [seatSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Show', showSchema);

