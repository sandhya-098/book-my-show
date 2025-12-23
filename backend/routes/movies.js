const express = require('express');
const Movie = require('../models/Movie');
const Show = require('../models/Show');

const router = express.Router();

// GET /api/movies/tamil - list tamil movies
router.get('/tamil', async (_req, res) => {
  try {
    const movies = await Movie.find({ language: 'Tamil' });
    return res.json(movies);
  } catch (err) {
    return res.status(500).json({ message: 'Cannot load movies' });
  }
});

// GET /api/movies/:movieId/shows?city=Pollachi
router.get('/:movieId/shows', async (req, res) => {
  try {
    const { city } = req.query;
    const { movieId } = req.params;

    const filter = { movieId };
    if (city) filter.city = city;

    const shows = await Show.find(filter).sort({ startTime: 1 });
    return res.json(shows);
  } catch (err) {
    return res.status(500).json({ message: 'Cannot load shows' });
  }
});

module.exports = router;

