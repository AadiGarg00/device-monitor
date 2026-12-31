import { useEffect, useState } from 'react';
import { api } from '../api/client';

interface Member {
  role: 'ADMIN' | 'MEMBER';
  user: { id: string; name: string; email: string };
}

interface DeviceSummary {
  id: string;
  name: string;
  os: string;
  model: string;
  lastSeenAt: string | null;
  revokedAt: string | null;
  user: { name: string };
}

interface DeviceDetail {
  lastSeenAt: string | null;
  sharingPaused: boolean;
  location: { latitude: number; longitude: number } | null;
  telemetry: { battery: number; charging: boolean } | null;
}

function timeAgo(iso: string | null) {
  if (!iso) return 'Never';
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  return `${Math.floor(seconds / 86400)}d ago`;
}

export default function TeamScreen({ token, groupId }: { token: string; groupId: string }) {
  const [members, setMembers] = useState<Member[]>([]);
  const [devices, setDevices] = useState<DeviceSummary[]>([]);
  const [details, setDetails] = useState<Record<string, DeviceDetail>>({});
  const [error, setError] = useState('');

  const headers = { Authorization: `Bearer ${token}` };

  async function loadAll() {
    try {
      const [membersRes, devicesRes] = await Promise.all([
        api.get(`/groups/${groupId}/members`, { headers }),
        api.get(`/devices`, { params: { groupId }, headers }),
      ]);
      setMembers(membersRes.data);
      setDevices(devicesRes.data);

      const entries = await Promise.all(
        devicesRes.data.map(async (d: DeviceSummary) => {
          try {
            const r = await api.get(`/devices/${d.id}/latest`, { headers });
            return [d.id, r.data] as const;
          } catch {
            return [d.id, null] as const;
          }
        }),
      );
      setDetails(Object.fromEntries(entries.filter(([, v]) => v)));
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Could not load team');
    }
  }

  useEffect(() => {
    loadAll();
    const interval = setInterval(loadAll, 15000);
    return () => clearInterval(interval);
  }, [groupId]);

  return (
    <div className="card" style={{ display: 'grid', gap: '1.25rem', width: 440 }}>
      <h1 style={{ fontSize: '1.3rem' }}>Team members</h1>
      {error && <p className="error">{error}</p>}

      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {members.map((m) => {
          const memberDevices = devices.filter((d) => d.user.name === m.user.name);
          return (
            <div
              key={m.user.id}
              style={{
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '0.9rem',
                display: 'grid',
                gap: '0.5rem',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontFamily: 'Space Grotesk, sans-serif' }}>{m.user.name}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                  {m.role === 'ADMIN' ? 'Admin' : 'Member'}
                </span>
              </div>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>{m.user.email}</div>

              {memberDevices.length === 0 && (
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>No device added yet</div>
              )}

              {memberDevices.map((d) => {
                const detail = details[d.id];
                return (
                  <div
                    key={d.id}
                    style={{
                      background: 'var(--bg)',
                      borderRadius: 8,
                      padding: '0.6rem 0.75rem',
                      fontSize: '0.85rem',
                      display: 'grid',
                      gap: '0.25rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>{d.name} ? {d.model}</span>
                      <span>{timeAgo(d.lastSeenAt)}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '0.75rem', color: 'var(--muted)' }}>
                      {detail?.telemetry && (
                        <span>
                          ?? {detail.telemetry.battery}%{detail.telemetry.charging ? ' ?' : ''}
                        </span>
                      )}
                      {detail?.sharingPaused && <span style={{ color: '#f1c40f' }}>Paused</span>}
                      {d.revokedAt && <span style={{ color: '#f17171' }}>Revoked</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
