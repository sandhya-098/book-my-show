// Import required modules
const express = require('express');
require('dotenv').config(); // Load environment variables from .env

// Create Express app
const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Basic route for testing
app.get('/', (req, res) => {
  res.json({
    message: 'Book My Show Backend is running!',
    status: 'success'
  });
});

// Example route for movies (you can expand this later)
app.get('/api/movies', (req, res) => {
  const movies = [
    { id: 1, title: 'Movie 1', genre: 'Action', rating: 4.5 },
    { id: 2, title: 'Movie 2', genre: 'Comedy', rating: 4.0 },
    { id: 3, title: 'Movie 3', genre: 'Drama', rating: 4.7 }
  ];
  res.json({ movies });
});

// Set port from environment or default to 3000
const PORT = process.env.PORT || 3000;

// Start the server
app.listen(PORT, () => {
  console.log(`✅ Book My Show backend server is running on http://localhost:${PORT}`);
});

// Export app (useful if you want to test with supertest later)
module.exports = app;
