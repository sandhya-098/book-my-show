import express from 'express';
import { randomUUID } from 'crypto';
import Show from '../models/Show.js';
import Booking from '../models/Booking.js';
import auth from '../middleware/auth.js';
import redisClient from '../redisClient.js';

const router = express.Router();

// get seat layout for a show
router.get('/seats/:showId', async (req, res) => {
  try {
    const show = await Show.findById(req.params.showId);
    if (!show) return res.status(404).json({ message: 'Show not found' });
    return res.json(show.seats);
  } catch (err) {
    return res.status(500).json({ message: 'Cannot load seats' });
  }
});

// hold seat (use Redis lock)
router.post('/hold', auth, async (req, res) => {
  try {
    const { showId, seatId } = req.body;
    const lockKey = `show:${showId}:seat:${seatId}`;
    const lockValue = randomUUID();
    const ttlMs = 2 * 60 * 1000; // 2 minutes

    // SET key value NX PX ttl => lock if not exists, with expiry
    const result = await redisClient.set(lockKey, lockValue, {
      NX: true,
      PX: ttlMs,
    });

    if (!result) {
      return res.status(409).json({ message: 'Seat already held by someone else' });
    }

    return res.json({
      message: 'Seat held',
      lockKey,
      lockValue,
      expiresInMs: ttlMs,
    });
  } catch (err) {
    return res.status(500).json({ message: 'Hold failed' });
  }
});

// confirm booking (mock payment + Mongo update)
router.post('/confirm', auth, async (req, res) => {
  try {
    const { showId, seatId, lockKey, lockValue } = req.body;

    // 1) check lock is still owned by this user
    const current = await redisClient.get(lockKey);
    if (current !== lockValue) {
      return res.status(409).json({ message: 'Seat lock expired or not owned' });
    }

    // 2) check in Mongo that seat is still AVAILABLE
    const show = await Show.findOne({
      _id: showId,
      'seats.seatId': seatId,
      'seats.status': 'AVAILABLE',
    });
    if (!show) {
      return res.status(409).json({ message: 'Seat already booked' });
    }

    // 3) mark seat as BOOKED
    await Show.updateOne(
      { _id: showId, 'seats.seatId': seatId },
      { $set: { 'seats.$.status': 'BOOKED' } }
    );

    // 4) create booking document
    const booking = await Booking.create({
      userId: req.userId,
      showId,
      seatId,
    });

    // 5) safely remove lock if still same owner (Lua script)
    const script = `
      if redis.call("get", KEYS[1]) == ARGV[1] then
        return redis.call("del", KEYS[1])
      else
        return 0
      end
    `;
    await redisClient.eval(script, { keys: [lockKey], arguments: [lockValue] });

    return res.json({ message: 'Booked', bookingId: booking._id });
  } catch (err) {
    return res.status(500).json({ message: 'Booking failed' });
  }
});

export default router;
