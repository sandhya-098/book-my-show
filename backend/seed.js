const Movie = require('./models/Movie');
const Show = require('./models/Show');

function buildSeats(rows = ['A', 'B', 'C'], perRow = 10) {
  const seats = [];
  for (const row of rows) {
    for (let i = 1; i <= perRow; i += 1) {
      seats.push({ seatId: `${row}${i}`, status: 'AVAILABLE' });
    }
  }
  return seats;
}

async function seed() {
  const movieCount = await Movie.countDocuments();
  if (movieCount > 0) {
    return; // already seeded
  }

  const movies = await Movie.insertMany([
    {
      title: 'Leo',
      language: 'Tamil',
      posterUrl: 'https://m.media-amazon.com/images/M/MV5BZjgzYzE4NDQt.jpg',
    },
    {
      title: 'Vikram',
      language: 'Tamil',
      posterUrl: 'https://m.media-amazon.com/images/M/MV5BYmRiMjNmZWIt.jpg',
    },
  ]);

  const shows = [
    {
      movieId: movies[0]._id,
      theatreName: 'Arthi Cinemas',
      city: 'Pollachi',
      startTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
      seats: buildSeats(),
    },
    {
      movieId: movies[1]._id,
      theatreName: 'KG Theatres',
      city: 'Coimbatore',
      startTime: new Date(Date.now() + 5 * 60 * 60 * 1000),
      seats: buildSeats(['A', 'B', 'C', 'D']),
    },
  ];

  await Show.insertMany(shows);
  console.log('Seeded sample movies and shows');
}

module.exports = seed;

