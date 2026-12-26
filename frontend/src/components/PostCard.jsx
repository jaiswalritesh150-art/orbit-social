import { useState } from 'react';
import { Heart, MessageCircle, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api, { errorText } from '../services/api';

export const Avatar = ({ name }) => <span className="avatar">{name.slice(0, 1).toUpperCase()}</span>;
const when = (d) => new Date(d).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

export default function PostCard({ post, onChange, onDelete }) {
  const { user, notify } = useApp();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const liked = post.likes.some((u) => u.user === user.id);
  const author = post.user?.name || 'Deleted user';
  // One request at a time per card keeps responses from arriving out of order.
  async function run(action, rollback) {
    setBusy(true);
    try { await action(); } catch (e) { rollback?.(); notify(errorText(e), true); }
    setBusy(false);
  }
  function toggle() {
    const others = post.likes.filter((u) => u.user !== user.id);
    onChange({ ...post, likes: liked ? others : [...others, { user: user.id, username: user.name }] });
    run(async () => onChange((await api.post(`/posts/${post._id}/like`, { liked: !liked })).data), () => onChange(post));
  }
  function comment(e) {
    e.preventDefault();
    if (!text.trim() || busy) return;
    run(async () => { onChange((await api.post(`/posts/${post._id}/comments`, { text })).data); setText(''); });
  }
  const remove = () => run(async () => { await api.delete(`/posts/${post._id}`); onDelete(post._id); notify('Post deleted'); });
  return (
    <article className="card">
      <header className="row">
        <Avatar name={author} />
        <div><b>{author}</b><small>{when(post.createdAt)}</small></div>
        {post.user?._id === user.id && (
          <button className="ghost end" disabled={busy} onClick={() => (confirm ? remove() : setConfirm(true))} onBlur={() => setConfirm(false)} aria-label={confirm ? 'Confirm delete' : 'Delete post'}>
            <Trash2 size={18} />{confirm && 'Confirm delete'}
          </button>
        )}
      </header>
      {post.text && <p className="body">{post.text}</p>}
      {post.imageUrl && <img className="photo" src={post.imageUrl} alt={`Shared by ${author}`} loading="lazy" />}
      <div className="row">
        <button className={`ghost ${liked ? 'liked' : ''}`} disabled={busy} onClick={toggle} aria-pressed={liked}><Heart size={20} fill={liked ? 'currentColor' : 'none'} /> {post.likes.length} likes</button>
        <button className="ghost" onClick={() => setOpen(!open)} aria-expanded={open}><MessageCircle size={20} /> {post.comments.length} comments</button>
      </div>
      {post.likes.length > 0 && <small>Liked by {post.likes.map((u) => u.username).join(', ')}</small>}
      {open && (
        <div>
          {post.comments.map((c) => <div className="comment" key={c._id}><b>{c.username}</b> <small>{when(c.createdAt)}</small><p>{c.text}</p></div>)}
          <form className="row" onSubmit={comment}>
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Write a comment" aria-label="Comment" />
            <button className="btn" disabled={busy || !text.trim()}>Comment</button>
          </form>
        </div>
      )}
    </article>
  );
}
