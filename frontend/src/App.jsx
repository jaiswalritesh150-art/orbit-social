import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './context/AppContext';
import AuthPage from './pages/AuthPage';
import FeedPage from './pages/FeedPage';
export default function App() {
  const { user } = useApp();
  const guest = (mode) => (user ? <Navigate to="/" replace /> : <AuthPage key={mode} mode={mode} />);
  return (
    <Routes>
      <Route path="/login" element={guest('login')} />
      <Route path="/signup" element={guest('register')} />
      <Route path="/" element={user ? <FeedPage /> : <Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
