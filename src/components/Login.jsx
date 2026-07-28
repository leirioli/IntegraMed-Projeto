import { useState } from 'react';
import pillImg from '../assets/pill.png';

function Login({ setUsuarioLogado }) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const obterUsuarios = () => JSON.parse(localStorage.getItem('usuariosDb')) || {};

  const handleEntrar = () => {
    if (!email || !senha) return alert("Por favor, preencha o e-mail e a senha.");
    
    let usuarios = obterUsuarios();
    if (!usuarios[email]) return alert("E-mail não encontrado. Clique em 'Criar Nova Conta'.");
    if (usuarios[email].senha !== senha) return alert("❌ Senha incorreta. Tente novamente.");

    localStorage.setItem('usuarioLogado', email);
    localStorage.setItem('usuarioNome', usuarios[email].nome || email);
    setUsuarioLogado(email);
  };

  const handleCadastrar = () => {
    if (!nome || !email || !senha) return alert("Por favor, preencha seu Nome, e-mail e senha para criar a conta.");

    let usuarios = obterUsuarios();
    if (usuarios[email]) return alert("Este e-mail já existe! Clique em 'Entrar'.");

    usuarios[email] = { senha, nome };
    localStorage.setItem('usuariosDb', JSON.stringify(usuarios));
    localStorage.setItem('usuarioLogado', email);
    localStorage.setItem('usuarioNome', nome);
    
    alert("Conta criada com sucesso!");
    setUsuarioLogado(email);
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