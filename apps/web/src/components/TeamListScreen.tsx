import { useEffect, useState } from 'react';
import { api } from '../api/client';

interface GroupSummary {
  role: 'ADMIN' | 'MEMBER';
  group: { id: string; name: string; createdAt: string };
}

export default function TeamListScreen({
  token,
  onOpen,
}: {
  token: string;
  onOpen: (groupId: string, groupName: string) => void;
}) {
  const [groups, setGroups] = useState<GroupSummary[]>([]);
  const [newName, setNewName] = useState('');
  const [creating, setCreating] = useState(false);
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const headers = { Authorization: `Bearer ${token}` };

  async function load() {
    try {
      const res = await api.get('/groups', { headers });
      setGroups(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Could not load teams');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createTeam() {
    if (newName.trim().length < 2) return;
    setCreating(true);
    setError('');
    try {
      const res = await api.post('/groups', { name: newName.trim() }, { headers });
      setNewName('');
      onOpen(res.data.id, res.data.name);
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Could not create team');
    } finally {
      setCreating(false);
    }
  }

  async function deleteTeam(groupId: string) {
    setError('');
    try {
      await api.delete(`/groups/${groupId}`, { headers });
      setConfirmingId(null);
      load();
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Could not delete team');
    }
  }

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem' }}>Your teams</h1>

      {error && <p className="error">{error}</p>}

      <div className="tile-grid">
        {groups.map((g) => (
          <div key={g.group.id} className="tile" style={{ cursor: 'default' }}>
            <div onClick={() => onOpen(g.group.id, g.group.name)} style={{ cursor: 'pointer' }}>
              <div className="tile-icon">??</div>
              <div className="tile-title">{g.group.name}</div>
              <div className="tile-sub">{g.role === 'ADMIN' ? 'You manage this team' : 'Member'}</div>
            </div>

            {g.role === 'ADMIN' && (
              <div style={{ marginTop: '0.9rem' }}>
                {confirmingId !== g.group.id ? (
                  <button className="btn-ghost" onClick={() => setConfirmingId(g.group.id)} style={{ color: 'var(--danger)' }}>
                    Delete team
                  </button>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span className="tile-sub">Delete permanently?</span>
                    <button className="btn-ghost" style={{ color: 'var(--danger)' }} onClick={() => deleteTeam(g.group.id)}>
                      Yes
                    </button>
                    <button className="btn-ghost" onClick={() => setConfirmingId(null)}>Cancel</button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}

        <div className="tile" style={{ cursor: 'default', display: 'grid', gap: '0.75rem', alignContent: 'start' }}>
          <div className="tile-icon">+</div>
          <div className="tile-title">New team</div>
          <input className="field" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Team name" />
          <button className="btn" onClick={createTeam} disabled={creating || newName.trim().length < 2}>
            {creating ? 'Creating?' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  );
}
