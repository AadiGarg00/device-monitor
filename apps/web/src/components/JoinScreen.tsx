import { useState } from 'react';
import { api } from '../api/client';

export default function JoinScreen({ token }: { token: string }) {
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [device, setDevice] = useState<{ deviceId: string; secret: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleJoin() {
    setStatus('loading');
    setMessage('');
    try {
      const res = await api.post(
        '/groups/join',
        { code: code.trim().toUpperCase(), consent: true, deviceName: 'My phone', os: 'android', model: 'Web test device' },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setDevice({ deviceId: res.data.deviceId, secret: res.data.secret });
      setStatus('done');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.response?.data?.message ?? 'Something went wrong');
    }
  }

  async function sendTestLocation() {
    if (!device) return;
    setSending(true);
    try {
      await api.post(
        '/telemetry',
        {
          latitude: 28.6139 + (Math.random() - 0.5) * 0.02,
          longitude: 77.2090 + (Math.random() - 0.5) * 0.02,
          accuracy: 10,
          battery: Math.floor(Math.random() * 100),
          charging: Math.random() > 0.5,
        },
        { headers: { 'x-device-id': device.deviceId, 'x-device-secret': device.secret } },
      );
      setSent(true);
      setTimeout(() => setSent(false), 2000);
    } finally {
      setSending(false);
    }
  }

  if (status === 'done') {
    return (
      <div className="card" style={{ display: 'grid', gap: '1rem', width: 360 }}>
        <p>You're connected. Location sharing is on.</p>
        <button className="btn" onClick={sendTestLocation} disabled={sending}>
          {sending ? 'Sending?' : sent ? 'Sent ?' : 'Send test location'}
        </button>
        <p style={{ fontSize: '0.8rem', color: 'var(--muted)', margin: 0 }}>
          For testing only ? sends a random nearby point, simulating your phone.
        </p>
      </div>
    );
  }

  return (
    <div className="card" style={{ display: 'grid', gap: '1rem', width: 360 }}>
      <h1 style={{ fontSize: '1.3rem' }}>Enter your invite code</h1>
      <input className="field" value={code} onChange={(e) => setCode(e.target.value)} placeholder="e.g. A1B2C3D4E5" maxLength={10} />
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
