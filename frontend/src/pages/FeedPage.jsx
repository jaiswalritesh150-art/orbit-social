import { useCallback, useEffect, useState } from 'react';
import { Home, PenSquare, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api, { errorText } from '../services/api';
import Composer from '../components/Composer';
import PostCard, { Avatar } from '../components/PostCard';

export default function FeedPage() {
  const { user, logout } = useApp();
  const [posts, setPosts] = useState([]);
  const [more, setMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const load = useCallback(async (before) => {
    setLoading(true); setError('');
    try {
      const { data } = await api.get('/posts', { params: { before, limit: 10 } });
      setPosts((old) => (before ? [...old, ...data.posts] : data.posts));
      setMore(data.hasMore);
    } catch (e) { setError(errorText(e)); }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);
  const replace = (p) => setPosts((old) => old.map((x) => (x._id === p._id ? p : x)));
  return (
    <div className="layout">
      <nav>
        <strong className="brand">Orbit</strong>
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}><Home /> Feed</button>
        <button onClick={() => document.getElementById('composer').focus()}><PenSquare /> New post</button>
        <button onClick={logout}><LogOut /> Log out</button>
        <div className="me"><Avatar name={user.name} /> {user.name}</div>
      </nav>
      <main>
        <h1>Social feed</h1>
        <Composer onCreate={(p) => setPosts((old) => [p, ...old])} />
        {posts.map((p) => <PostCard key={p._id} post={p} onChange={replace} onDelete={(id) => setPosts((old) => old.filter((x) => x._id !== id))} />)}
        {loading && [1, 2].map((n) => <div key={n} className="card skeleton" />)}
        {error && <div className="card"><p className="danger">{error}</p><button className="btn" onClick={() => load(posts.length && more ? posts.at(-1)._id : undefined)}>Try again</button></div>}
        {!loading && !error && !posts.length && !more && <div className="card">No posts yet. Write the first one above.</div>}
        {!loading && !error && more && <button className="btn" onClick={() => load(posts.at(-1)?._id)}>Load more</button>}
      </main>
    </div>
  );
}
