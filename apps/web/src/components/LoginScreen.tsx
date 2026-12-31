import { useState } from 'react';
import { GoogleLogin } from '@react-oauth/google';
import { api } from '../api/client';

export default function LoginScreen({ onLogin }: { onLogin: (token: string) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  async function handleLogin() {
    setError('');
    try {
      const res = await api.post('/auth/login', { email, password });
      onLogin(res.data.accessToken);
    } catch {
      setError('Invalid email or password');
    }
  }

  async function handleGoogleSuccess(credentialResponse: { credential?: string }) {
    setError('');
    try {
      const res = await api.post('/auth/google', { idToken: credentialResponse.credential });
      onLogin(res.data.accessToken);
    } catch {
      setError('Google sign-in failed');
    }
  }

  return (
    <div className="card" style={{ display: 'grid', gap: '1rem', width: 360 }}>
      <h1 style={{ fontSize: '1.4rem' }}>Sign in</h1>

      <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setError('Google sign-in failed')} />

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--muted)', fontSize: '0.85rem' }}>
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
        or
        <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
      </div>

      <input className="field" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" />
      <input
        className="field"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        type="password"
      />
      <button className="btn" onClick={handleLogin}>Sign in</button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
