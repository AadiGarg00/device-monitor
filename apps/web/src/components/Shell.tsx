export default function Shell({ onLogout, children }: { onLogout?: () => void; children: React.ReactNode }) {
  return (
    <div style={{ minHeight: '100vh' }}>
      <div className="topbar">
        <span className="topbar-brand">FieldTrack</span>
        {onLogout && (
          <button className="topbar-action" onClick={onLogout}>
            Log out
          </button>
        )}
      </div>
      <div className="page">{children}</div>
    </div>
  );
}
