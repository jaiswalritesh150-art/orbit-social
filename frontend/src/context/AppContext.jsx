import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api, { errorText } from '../services/api';

const Ctx = createContext();
export const useApp = () => useContext(Ctx);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState(localStorage.getItem('token') ? 'loading' : 'ready');
  const [toast, setToast] = useState(null);
  const notify = useCallback((text, error) => setToast({ text, error, key: Date.now() }), []);
  const logout = useCallback(() => { localStorage.removeItem('token'); setUser(null); setStatus('ready'); }, []);
  const restore = useCallback(async () => {
    if (!localStorage.getItem('token')) return;
    setStatus('loading');
    try { setUser((await api.get('/auth/me')).data.user); setStatus('ready'); }
    catch (e) { if (e.response?.status === 401) logout(); else { notify(errorText(e), true); setStatus('offline'); } }
  }, [logout, notify]);
  useEffect(() => { restore(); window.addEventListener('logout', logout); return () => window.removeEventListener('logout', logout); }, [restore, logout]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3500); return () => clearTimeout(t); }, [toast]);
  const signIn = async (mode, values) => {
    const { data } = await api.post(`/auth/${mode}`, values);
    localStorage.setItem('token', data.token);
    setUser(data.user);
  };
  return (
    <Ctx.Provider value={{ user, signIn, logout, notify }}>
      {status === 'ready' ? children : (
        <div className="center">{status === 'loading' ? 'Loading your account…' : <button className="btn" onClick={restore}>Retry connection</button>}</div>
      )}
      {toast && <div key={toast.key} role="status" className={`toast ${toast.error ? 'error' : ''}`}>{toast.text}</div>}
    </Ctx.Provider>
  );
}
