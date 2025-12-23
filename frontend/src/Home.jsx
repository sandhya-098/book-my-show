import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from './api.js';

export default function Home() {
  const [movies, setMovies] = useState([]);
  const [city, setCity] = useState('Pollachi');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get('/movies/tamil');
        setMovies(res.data);
      } catch (err) {
        setError('Cannot load movies');
      }
    };
    load();
  }, []);

  const openMovie = (movieId) => {
    navigate(`/movie/${movieId}/shows?city=${encodeURIComponent(city)}`);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Tamil Movies</h2>
      <label>
        Your city:&nbsp;
        <input value={city} onChange={(e) => setCity(e.target.value)} />
      </label>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <div style={{ display: 'flex', flexWrap: 'wrap', marginTop: 20 }}>
        {movies.map((m) => (
          <div
            key={m._id}
            style={{
              border: '1px solid #ccc',
              padding: 10,
              marginRight: 10,
              marginBottom: 10,
              cursor: 'pointer',
            }}
            onClick={() => openMovie(m._id)}
          >
            <p>{m.title}</p>
            {m.posterUrl && (
              <img src={m.posterUrl} alt={m.title} width={120} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
