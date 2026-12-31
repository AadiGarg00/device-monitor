export default function ChoiceScreen({ onChoose }: { onChoose: (role: 'admin' | 'worker') => void }) {
  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <h1 style={{ fontSize: '1.5rem' }}>Welcome back</h1>
      <div className="tile-grid">
        <button className="tile" onClick={() => onChoose('admin')}>
          <div className="tile-icon">??</div>
          <div className="tile-title">Set up a team</div>
          <div className="tile-sub">Create a group and invite members to monitor their devices.</div>
        </button>
        <button className="tile" onClick={() => onChoose('worker')}>
          <div className="tile-icon">??</div>
          <div className="tile-title">Join a team</div>
          <div className="tile-sub">Use an invite code from your team admin to connect your device.</div>
        </button>
      </div>
    </div>
  );
}
