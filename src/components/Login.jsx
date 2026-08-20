import { useState } from 'react';
import pillImg from '../assets/pill.png';
import { supabase } from '../supabase';

function Login() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const handleEntrar = async () => {
    if (!email || !senha) {
      alert('Preencha e-mail e senha.');
      return;
    }

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: senha
    });

    if (error) {
      alert('E-mail ou senha inválidos.');
      return;
    }
  };

  const handleCadastrar = async () => {
    if (!nome || !email || !senha) {
      alert('Preencha nome, e-mail e senha.');
      return;
    }

    const { error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: {
        data: {
          full_name: nome
        }
      }
    });

    if (error) {
      alert(error.message);
      return;
    }

    alert('Conta criada com sucesso!');
  };

  return (
    <div className="container" style={{ marginTop: '1vh' }}>
      <img src={pillImg} alt="Imagem de Remédio" />
      <h1>Entrar no IntegraMed</h1>

      <form onSubmit={(e) => e.preventDefault()}>
        <label>Nome:</label>
        <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Seu nome completo" />

        <label>E-mail:</label>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@email.com" />

        <label>Senha:</label>
        <input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} placeholder="Sua senha" />

        <div className="botoes-login">
          <button type="button" onClick={handleEntrar} className="btn-salvar">Entrar</button>
          <button type="button" onClick={handleCadastrar} className="btn-secundario">Criar Nova Conta</button>
        </div>
      </form>
    </div>
  );
}

export default Login;