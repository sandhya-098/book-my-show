import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api from './api.js';

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

export default function Shows() {
  const { movieId } = useParams();
  const query = useQuery();
  const city = query.get('city') || 'Pollachi';
  const [shows, setShows] = useState([]);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const load = async () => {
      try {
        const res = await api.get(`/movies/${movieId}/shows?city=${city}`);
        setShows(res.data);
      } catch (err) {
        setError('Cannot load shows');
      }
    };
    load();
  }, [movieId, city]);

  const openShow = (showId) => {
    navigate(`/show/${showId}`);
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Shows in {city}</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {shows.map((s) => (
        <div
          key={s._id}
          style={{
            border: '1px solid #ccc',
            padding: 10,
            marginBottom: 10,
            cursor: 'pointer',
          }}
          onClick={() => openShow(s._id)}
        >
          <p>Theatre: {s.theatreName}</p>
          <p>Time: {new Date(s.startTime).toLocaleString()}</p>
        </div>
      ))}
      {shows.length === 0 && <p>No shows found.</p>}
    </div>
  );
}
