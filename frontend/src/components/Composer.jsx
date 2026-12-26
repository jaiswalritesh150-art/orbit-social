import { useEffect, useState, useRef } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api, { errorText } from '../services/api';

export default function Composer({ onCreate }) {
  const { notify } = useApp();
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef();
  useEffect(() => {
    if (!file) return setPreview('');
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  function pick(e) {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    if (!/^image\/(jpeg|png|webp|gif)$/.test(f.type) || f.size > 5 * 1024 * 1024) return notify('Choose a JPG, PNG, WEBP or GIF up to 5 MB', true);
    setFile(f);
  }
  async function publish() {
    setBusy(true);
    const form = new FormData();
    form.append('text', text);
    if (file) form.append('image', file);
    try { onCreate((await api.post('/posts', form)).data); setText(''); setFile(null); notify('Post published'); }
    catch (e) { notify(errorText(e), true); }
    setBusy(false);
  }
  return (
    <div className="card">
      <textarea id="composer" value={text} onChange={(e) => setText(e.target.value)} maxLength={2000} rows={3} placeholder="What’s on your mind?" aria-label="Post text" />
      {preview && <div className="preview"><img src={preview} alt="Selected upload" /><button onClick={() => setFile(null)} aria-label="Remove image"><X size={18} /></button></div>}
      <div className="row between">
        <button className="ghost" onClick={() => input.current.click()}><ImagePlus size={20} /> Add image</button>
        <input ref={input} type="file" hidden accept="image/jpeg,image/png,image/webp,image/gif" onChange={pick} />
        <button className="btn" disabled={busy || (!text.trim() && !file)} onClick={publish}>{busy ? 'Publishing…' : 'Publish'}</button>
      </div>
    </div>
  );
}
