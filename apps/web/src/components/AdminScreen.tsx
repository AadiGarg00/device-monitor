import { useState } from 'react';
import { api } from '../api/client';
import TeamScreen from './TeamScreen';
import TeamMap from './TeamMap';

export default function AdminScreen({
  token,
  groupId,
  groupName,
  onBack,
}: {
  token: string;
  groupId: string;
  groupName: string;
  onBack: () => void;
}) {
  const [code, setCode] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [inviting, setInviting] = useState(false);
  const [error, setError] = useState('');

  async function generateCode() {
    setInviting(true);
    setCode(null);
    try {
      const res = await api.post(`/groups/${groupId}/invitations`, {}, { headers: { Authorization: `Bearer ${token}` } });
      setCode(res.data.code);
      setExpiresAt(res.data.expiresAt);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Could not generate code');
    } finally {
      setInviting(false);
    }
  }

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.5rem' }}>{groupName}</h1>
        <button className="btn-ghost" onClick={onBack}>? All teams</button>
      </div>

      <div className="dashboard-grid">
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <div className="card" style={{ display: 'grid', gap: '1rem', padding: '1.5rem' }}>
            <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
              Generate a code and share it with someone to add them to your team.
            </p>
            <button className="btn" onClick={generateCode} disabled={inviting}>
              {inviting ? 'Generating?' : 'Generate invite code'}
            </button>
            {code && (
              <div style={{ background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 12, padding: '1rem', textAlign: 'center' }}>
                <div style={{ fontFamily: 'ui-monospace, monospace', fontSize: '1.3rem', letterSpacing: '0.1em' }}>
                  {code}
                </div>
                <div className="pill" style={{ marginTop: '0.6rem' }}>
                  Expires {expiresAt ? new Date(expiresAt).toLocaleTimeString() : ''}
                </div>
              </div>
            )}
            {error && <p className="error">{error}</p>}
          </div>

          <TeamScreen token={token} groupId={groupId} />
        </div>

        <TeamMap token={token} groupId={groupId} />
      </div>
    </div>
  );
}
