const express = require('express');
const Show = require('../models/Show');
const Booking = require('../models/Booking');
const auth = require('../middleware/auth');
const { acquireLock, validateLock, releaseLock, LOCK_TTL_MS } = require('../utils/seatLock');

const router = express.Router();

// GET /api/bookings/seats/:showId
router.get('/seats/:showId', async (req, res) => {
  try {
    const show = await Show.findById(req.params.showId);
    if (!show) {
      return res.status(404).json({ message: 'Show not found' });
    }
    return res.json(show.seats);
  } catch (err) {
    return res.status(500).json({ message: 'Cannot load seats' });
  }
});

// POST /api/bookings/hold
router.post('/hold', auth, async (req, res) => {
  try {
    const { showId, seatId } = req.body;
    if (!showId || !seatId) {
      return res.status(400).json({ message: 'showId and seatId are required' });
    }

    // Ensure seat exists and is available
    const show = await Show.findOne({
      _id: showId,
      'seats.seatId': seatId,
      'seats.status': 'AVAILABLE',
    });

    if (!show) {
      return res.status(409).json({ message: 'Seat already booked' });
    }

    const lock = acquireLock(showId, seatId, req.userId);
    if (!lock) {
      return res.status(409).json({ message: 'Seat already held by someone else' });
    }

    return res.json({
      message: 'Seat held',
      ...lock,
      expiresInMs: LOCK_TTL_MS,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Hold failed' });
  }
});

// POST /api/bookings/confirm
router.post('/confirm', auth, async (req, res) => {
  try {
    const { showId, seatId, lockKey, lockValue } = req.body;
    if (!showId || !seatId || !lockKey || !lockValue) {
      return res.status(400).json({ message: 'showId, seatId, lockKey, lockValue required' });
    }

    if (!validateLock(lockKey, lockValue, req.userId)) {
      return res.status(409).json({ message: 'Seat lock expired or not owned' });
    }

    // Re-check in Mongo to avoid double booking
    const show = await Show.findOne({
      _id: showId,
      'seats.seatId': seatId,
      'seats.status': 'AVAILABLE',
    });
    if (!show) {
      releaseLock(lockKey, lockValue);
      return res.status(409).json({ message: 'Seat already booked' });
    }

    await Show.updateOne(
      { _id: showId, 'seats.seatId': seatId },
      { $set: { 'seats.$.status': 'BOOKED' } }
    );

    const booking = await Booking.create({
      userId: req.userId,
      showId,
      seatId,
    });

    releaseLock(lockKey, lockValue);
    return res.json({ message: 'Booked', bookingId: booking._id });
  } catch (err) {
    return res.status(500).json({ message: 'Booking failed' });
  }
});

module.exports = router;

