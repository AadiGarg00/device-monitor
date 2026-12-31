export default function ChoiceScreen({ onChoose }: { onChoose: (role: 'admin' | 'worker') => void }) {
  return (
    <div className="card" style={{ display: 'grid', gap: '0.75rem' }}>
      <h1 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Welcome back</h1>
      <button className="option" onClick={() => onChoose('admin')}>
        <div className="title">Set up a team</div>
        <div className="sub">Create a group and invite members to monitor</div>
      </button>
      <button className="option" onClick={() => onChoose('worker')}>
        <div className="title">Join a team</div>
        <div className="sub">Use an invite code from your team admin</div>
      </button>
    </div>
  );
}
