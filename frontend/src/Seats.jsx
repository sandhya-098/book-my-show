import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from './api.js';

export default function Seats() {
  const { showId } = useParams();
  const [seats, setSeats] = useState([]);
  const [message, setMessage] = useState('');
  const [selected, setSelected] = useState(null); // seatId
  const [lockInfo, setLockInfo] = useState(null); // { lockKey, lockValue }
  const [loading, setLoading] = useState(false);

  const loadSeats = async () => {
    try {
      const res = await api.get(`/bookings/seats/${showId}`);
      setSeats(res.data);
    } catch (err) {
      setMessage('Cannot load seats');
    }
  };

  useEffect(() => {
    loadSeats();
  }, [showId]);

  const holdSeat = async (seatId) => {
    setMessage('');
    setLoading(true);
    try {
      const res = await api.post('/bookings/hold', { showId, seatId });
      setSelected(seatId);
      setLockInfo({ lockKey: res.data.lockKey, lockValue: res.data.lockValue });
      setMessage(`Seat ${seatId} held for 2 minutes. Click confirm.`);
    } catch (err) {
      setMessage(
        err.response?.data?.message || 'Seat cannot be held'
      );
    } finally {
      setLoading(false);
    }
  };

  const confirmSeat = async () => {
    if (!selected || !lockInfo) return;
    setLoading(true);
    setMessage('');
    try {
      const res = await api.post('/bookings/confirm', {
        showId,
        seatId: selected,
        lockKey: lockInfo.lockKey,
        lockValue: lockInfo.lockValue,
      });
      setMessage(`Booked! Booking id: ${res.data.bookingId}`);
      setSelected(null);
      setLockInfo(null);
      await loadSeats();
    } catch (err) {
      setMessage(
        err.response?.data?.message || 'Booking failed'
      );
    } finally {
      setLoading(false);
    }
  };

  const getSeatColor = (seat) => {
    if (seat.status === 'BOOKED') return '#ffb3b3'; // red-ish
    if (selected === seat.seatId) return '#fff0b3'; // yellow
    return '#c8ffc8'; // green
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Seats</h2>
      {message && <p>{message}</p>}
      <div
        style={{
          marginTop: 20,
          display: 'grid',
          gridTemplateColumns: 'repeat(10, 50px)',
          gap: 5,
        }}
      >
        {seats.map((seat) => (
          <button
            key={seat.seatId}
            style={{
              width: 50,
              height: 40,
              fontSize: 12,
              backgroundColor: getSeatColor(seat),
              border: '1px solid #333',
              cursor: seat.status === 'BOOKED' ? 'not-allowed' : 'pointer',
            }}
            disabled={seat.status === 'BOOKED' || loading}
            onClick={() => holdSeat(seat.seatId)}
          >
            {seat.seatId}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 20 }}>
        <button
          onClick={confirmSeat}
          disabled={!selected || !lockInfo || loading}
        >
          Confirm (mock payment)
        </button>
      </div>
    </div>
  );
}
