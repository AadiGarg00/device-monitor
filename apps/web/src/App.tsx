import { useState } from 'react';
import LoginScreen from './components/LoginScreen';
import ChoiceScreen from './components/ChoiceScreen';
import JoinScreen from './components/JoinScreen';
import TeamListScreen from './components/TeamListScreen';
import AdminScreen from './components/AdminScreen';
import Shell from './components/Shell';

function useStoredState(key: string) {
  const [value, setValue] = useState<string | null>(() => localStorage.getItem(key));
  const update = (v: string | null) => {
    setValue(v);
    if (v === null) localStorage.removeItem(key);
    else localStorage.setItem(key, v);
  };
  return [value, update] as const;
}

export default function App() {
  const [token, setToken] = useStoredState('token');
  const [role, setRole] = useStoredState('role');
  const [groupId, setGroupId] = useStoredState('groupId');
  const [groupName, setGroupName] = useStoredState('groupName');

  function logout() {
    setToken(null);
    setRole(null);
    setGroupId(null);
    setGroupName(null);
  }

  function openTeam(id: string, name: string) {
    setGroupId(id);
    setGroupName(name);
  }

  function backToTeams() {
    setGroupId(null);
    setGroupName(null);
  }

  if (!token) {
    return (
      <main style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
        <LoginScreen onLogin={setToken} />
      </main>
    );
  }

  return (
    <Shell onLogout={logout}>
      {!role && <ChoiceScreen onChoose={setRole} />}
      {role === 'worker' && <JoinScreen token={token} />}
      {role === 'admin' && !groupId && <TeamListScreen token={token} onOpen={openTeam} />}
      {role === 'admin' && groupId && (
        <AdminScreen token={token} groupId={groupId} groupName={groupName ?? ''} onBack={backToTeams} />
      )}
    </Shell>
  );
}
