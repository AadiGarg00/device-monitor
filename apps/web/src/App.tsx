import { useState } from 'react';
import LoginScreen from './components/LoginScreen';
import ChoiceScreen from './components/ChoiceScreen';
import JoinScreen from './components/JoinScreen';
import AdminScreen from './components/AdminScreen';

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [role, setRole] = useState<'admin' | 'worker' | null>(null);

  return (
    <main style={{ display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
      {!token && <LoginScreen onLogin={setToken} />}
      {token && !role && <ChoiceScreen onChoose={setRole} />}
      {token && role === 'worker' && <JoinScreen token={token} />}
      {token && role === 'admin' && <AdminScreen token={token} />}
    </main>
  );
}
