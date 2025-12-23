import { Routes, Route, Link, Navigate } from 'react-router-dom';
import Login from './Login.jsx';
import Signup from './Signup.jsx';
import Home from './Home.jsx';
import Shows from './Shows.jsx';
import Seats from './Seats.jsx';

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  const token = localStorage.getItem('token');

  const handleLogout = () => {
    localStorage.removeItem('token');
    window.location.href = '/login';
  };

  return (
    <div>
      <nav style={{ padding: 10, borderBottom: '1px solid #ccc' }}>
        <Link to="/">Book My Show (Simple)</Link>
        <span style={{ float: 'right' }}>
          {token ? (
            <button onClick={handleLogout}>Logout</button>
          ) : (
            <>
              <Link to="/login"> Login </Link>
              <Link to="/signup"> Signup </Link>
            </>
          )}
        </span>
      </nav>

      <Routes>
        <Route path="/" element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/movie/:movieId/shows" element={<PrivateRoute><Shows /></PrivateRoute>} />
        <Route path="/show/:showId" element={<PrivateRoute><Seats /></PrivateRoute>} />
      </Routes>
    </div>
  );
}
