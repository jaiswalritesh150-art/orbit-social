import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { errorText } from '../services/api';

export default function AuthPage({ mode }) {
  const isNew = mode === 'register';
  const { signIn } = useApp();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault(); setBusy(true); setError('');
    try { await signIn(mode, Object.fromEntries(new FormData(e.target))); }
    catch (err) { setError(errorText(err)); setBusy(false); }
  }
  return (
    <main className="auth">
      <section><h1>Orbit</h1><p>Share what you’re working on and see what everyone else is up to.</p></section>
      <form className="card" onSubmit={submit}>
        <h2>{isNew ? 'Create your account' : 'Welcome back'}</h2>
        {isNew && <label>Name<input name="name" required minLength={2} maxLength={50} autoComplete="name" /></label>}
        <label>Email<input name="email" type="email" required autoComplete="email" /></label>
        <label>Password<input name="password" type="password" required minLength={isNew ? 8 : 1} autoComplete={isNew ? 'new-password' : 'current-password'} /></label>
        {error && <p className="danger" role="alert">{error}</p>}
        <button className="btn" disabled={busy}>{busy ? 'Please wait…' : isNew ? 'Sign up' : 'Log in'}</button>
        <p>{isNew ? 'Have an account?' : 'New here?'} <Link to={isNew ? '/login' : '/signup'}>{isNew ? 'Log in' : 'Sign up'}</Link></p>
      </form>
    </main>
  );
}
