import { useEffect, useState } from 'react';
import { supabase } from './supabase';
import Login from './components/Login';
import PacienteDashboard from './pages/paciente/PacienteDashboard';

function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    async function buscarProfile(userId) {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error(error);
        return;
      }

      setProfile(data);
    }

    async function buscarSessao() {
      const {
        data: { session: sessaoAtual }
      } = await supabase.auth.getSession();

      setSession(sessaoAtual);

      if (sessaoAtual) {
        await buscarProfile(sessaoAtual.user.id);
      }

      setCarregando(false);
    }

    buscarSessao();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, sessaoAtual) => {
      setSession(sessaoAtual);

      if (sessaoAtual) {
        buscarProfile(sessaoAtual.user.id);
      } else {
        setProfile(null);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  if (carregando) {
    return <p>Carregando...</p>;
  }

  if (!session) {
    return <Login />;
  }

  if (!profile) {
    return <p>Carregando perfil...</p>;
  }

  if (profile.role === 'paciente') {
    return (
      <PacienteDashboard
        profile={profile}
        usuarioLogado={session.user.email}
      />
    );
  }

  return (
    <div>
      <h1>IntegraMed</h1>
      <p>
        O perfil "{profile.role}" ainda não possui dashboard configurado.
      </p>

      <button onClick={() => supabase.auth.signOut()}>
        Sair
      </button>
    </div>
  );
}

export default App;