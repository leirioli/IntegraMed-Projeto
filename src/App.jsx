import { useState, useEffect } from 'react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import './index.css';

function App() {
  const [usuarioLogado, setUsuarioLogado] = useState(localStorage.getItem('usuarioLogado'));
  const [temaEscuro, setTemaEscuro] = useState(localStorage.getItem('temaEscuro') === 'ativo');

  useEffect(() => {
    if (temaEscuro) {
      document.body.classList.add('dark-mode');
      localStorage.setItem('temaEscuro', 'ativo');
    } else {
      document.body.classList.remove('dark-mode');
      localStorage.setItem('temaEscuro', 'inativo');
    }
  }, [temaEscuro]);

  return (
    <div className="app-container">
      <button className="btn-tema" onClick={() => setTemaEscuro(!temaEscuro)}>
        {temaEscuro ? '☀️ Modo Claro' : '🌙 Modo Escuro'}
      </button>

      {usuarioLogado ? (
        <Dashboard 
          usuarioLogado={usuarioLogado} 
          setUsuarioLogado={setUsuarioLogado} 
        />
      ) : (
        <Login setUsuarioLogado={setUsuarioLogado} />
      )}
    </div>
  );
}

export default App;