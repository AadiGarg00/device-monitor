import { useState } from 'react';
import { api } from '../api/client';

export default function JoinScreen({ token }: { token: string }) {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');

  async function handleJoin() {
    setStatus('loading');
    setMessage('');
    try {
      await api.post(
        '/groups/join',
        {
          code: code.trim().toUpperCase(),
          consent: true,
          deviceName: 'My phone',
          os: 'android',
          model: 'Web test device',
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setStatus('done');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.response?.data?.message ?? 'Something went wrong');
    }
  }

  if (status === 'done') {
    return <p>You're connected. Location sharing is on.</p>;
  }

  return (
    <div className="card" style={{ display: 'grid', gap: '1rem' }}>
      <h1 style={{ fontSize: '1.3rem' }}>Enter your invite code</h1>
      <input
        className="field"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="e.g. A1B2C3D4E5"
        maxLength={10}
      />
      <label style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
        <input type="checkbox" required /> I agree to share my location with my team
      </label>
      <button className="btn" onClick={handleJoin} disabled={status === 'loading' || code.length < 10}>
        {status === 'loading' ? 'Joining?' : 'Join team'}
      </button>
      {status === 'error' && <p className="error">{message}</p>}
    </div>
  );
}
