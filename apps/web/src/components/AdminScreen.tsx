import { useState } from 'react';
import { api } from '../api/client';
import TeamScreen from './TeamScreen';

export default function AdminScreen({ token }: { token: string }) {
  const [groupName, setGroupName] = useState('');
  const [groupId, setGroupId] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'creating' | 'created' | 'error'>('idle');
  const [error, setError] = useState('');

  const [code, setCode] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [inviting, setInviting] = useState(false);

  async function createGroup() {
    setStatus('creating');
    setError('');
    try {
      const res = await api.post(
        '/groups',
        { name: groupName.trim() },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setGroupId(res.data.id);
      setStatus('created');
    } catch (err: any) {
      setStatus('error');
      setError(err.response?.data?.message ?? 'Could not create team');
    }
  }

  async function generateCode() {
    if (!groupId) return;
    setInviting(true);
    setCode(null);
    try {
      const res = await api.post(
        `/groups/${groupId}/invitations`,
        {},
        { headers: { Authorization: `Bearer ${token}` } },
      );
      setCode(res.data.code);
      setExpiresAt(res.data.expiresAt);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Could not generate code');
    } finally {
      setInviting(false);
    }
  }

  if (!groupId) {
    return (
      <div className="card" style={{ display: 'grid', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.3rem' }}>Name your team</h1>
        <input
          className="field"
          value={groupName}
          onChange={(e) => setGroupName(e.target.value)}
          placeholder="e.g. Sharma Transport"
        />
        <button
          className="btn"
          onClick={createGroup}
          disabled={status === 'creating' || groupName.trim().length < 2}
        >
          {status === 'creating' ? 'Creating?' : 'Create team'}
        </button>
        {error && <p className="error">{error}</p>}
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div className="card" style={{ display: 'grid', gap: '1rem' }}>
        <h1 style={{ fontSize: '1.3rem' }}>{groupName}</h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
          Generate a code and share it with someone to add them to your team.
        </p>

        <button className="btn" onClick={generateCode} disabled={inviting}>
          {inviting ? 'Generating?' : 'Generate invite code'}
        </button>

        {code && (
          <div
            style={{
              background: 'var(--bg)',
              border: '1px solid var(--border)',
              borderRadius: 8,
              padding: '1rem',
              textAlign: 'center',
            }}
          >
            <div style={{ fontFamily: 'monospace', fontSize: '1.4rem', letterSpacing: '0.1em' }}>
              {code}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '0.5rem' }}>
              Expires {expiresAt ? new Date(expiresAt).toLocaleTimeString() : ''}
            </div>
          </div>
        )}

        {error && <p className="error">{error}</p>}
      </div>

      <TeamScreen token={token} groupId={groupId} />
    </div>
  );
}
