import express from 'express';
import Movie from '../models/Movie.js';
import Show from '../models/Show.js';

const router = express.Router();

// Get all Tamil movies
router.get('/tamil', async (req, res) => {
  try {
    const movies = await Movie.find({ language: 'Tamil' });
    return res.json(movies);
  } catch (err) {
    return res.status(500).json({ message: 'Cannot load movies' });
  }
});

// Get shows for a movie in a city
router.get('/:movieId/shows', async (req, res) => {
  try {
    const { city } = req.query; // e.g. Pollachi
    const { movieId } = req.params;

    const shows = await Show.find({ movieId, city });
    return res.json(shows);
  } catch (err) {
    return res.status(500).json({ message: 'Cannot load shows' });
  }
});

export default router;
