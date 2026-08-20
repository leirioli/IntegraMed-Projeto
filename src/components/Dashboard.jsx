import { useState, useEffect } from 'react';
import pillImg from '../assets/pill.png';

function Dashboard({ usuarioLogado, setUsuarioLogado }) {
  const nomeLogado = localStorage.getItem('usuarioNome');
  const chaveBanco = `remedios_${usuarioLogado}`;
  
  const [medicamentos, setMedicamentos] = useState(() => JSON.parse(localStorage.getItem(chaveBanco)) || []);
  const [idEditando, setIdEditando] = useState(null);
  
  // Estados do formulário
  const [nome, setNome] = useState('');
  const [frequencia, setFrequencia] = useState('8');
  const [horario, setHorario] = useState('');
  const [capsulas, setCapsulas] = useState('');
  const [agora, setAgora] = useState(new Date());

  // Atualiza o relógio a cada segundo para o cálculo do tempo restante
  useEffect(() => {
    const timer = setInterval(() => setAgora(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Salva no localStorage sempre que 'medicamentos' mudar
  useEffect(() => {
    localStorage.setItem(chaveBanco, JSON.stringify(medicamentos));
  }, [medicamentos, chaveBanco]);

  const sairDoSistema = () => {
    localStorage.removeItem('usuarioLogado');
    setUsuarioLogado(null);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const maiorIdAtual = medicamentos.reduce(
      (maiorId, medicamento) => {
        const idNumerico = Number(medicamento.id) || 0;
        return Math.max(maiorId, idNumerico);
      },
      0
    );

    const proximoId = maiorIdAtual + 1;

    const novoRemedio = {
      id: idEditando || proximoId,
      nome,
      frequencia,
      horario,
      capsulas: parseInt(capsulas)
    };

    if (idEditando) {
      setMedicamentos(medicamentos.map(m => m.id === idEditando ? novoRemedio : m));
      cancelarEdicao();
    } else {
      setMedicamentos([...medicamentos, novoRemedio]);
      setNome(''); setHorario(''); setCapsulas(''); setFrequencia('8');
    }
  };

  const tomarRemedio = (id) => {
    setMedicamentos(medicamentos.map(med => {
      if (med.id === id && med.capsulas > 0) {
        const agoraStr = `${String(agora.getHours()).padStart(2, '0')}:${String(agora.getMinutes()).padStart(2, '0')}:${String(agora.getSeconds()).padStart(2, '0')}`;
        return { ...med, capsulas: med.capsulas - 1, horario: agoraStr };
      }
      return med;
    }));
  };

  const removerMedicamento = (id) => {
    if (window.confirm("Tem certeza que deseja excluir este lembrete?")) {
      setMedicamentos(medicamentos.filter(med => med.id !== id));
    }
  };

  const editarMedicamento = (med) => {
    setNome(med.nome); setFrequencia(med.frequencia);
    setHorario(med.horario); setCapsulas(med.capsulas);
    setIdEditando(med.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelarEdicao = () => {
    setIdEditando(null);
    setNome(''); setHorario(''); setCapsulas(''); setFrequencia('8');
  };

  const calcularTempoRestante = (horarioInicio, frequenciaHoras) => {
    const [horas, minutos, segundos] = horarioInicio.split(':').map(Number);
    let proximaDose = new Date();
    proximaDose.setHours(horas, minutos, segundos || 0, 0);

    if (agora > proximaDose) {
      const diffMs = agora - proximaDose;
      const diffHoras = diffMs / (1000 * 60 * 60);
      const intervalosPassados = Math.floor(diffHoras / frequenciaHoras) + 1;
      proximaDose.setHours(proximaDose.getHours() + (intervalosPassados * frequenciaHoras));
    }

    const restanteMs = proximaDose - agora;
    const restanteHoras = Math.floor(restanteMs / (1000 * 60 * 60));
    const restanteMinutos = Math.floor((restanteMs % (1000 * 60 * 60)) / (1000 * 60));
    const restanteSegundos = Math.floor((restanteMs % (1000 * 60)) / 1000);

    return `${restanteHoras}h ${restanteMinutos}min ${restanteSegundos}s`;
  };

  return (
    <div className="container">
      <img src={pillImg} alt="Imagem de Remédio" />
      <h1>IntegraMed</h1>
      
      <div className="header-usuario">
        <span>Olá, {nomeLogado}</span>
        <button onClick={sairDoSistema} className="btn-sair">Sair</button>
      </div>

      <form onSubmit={handleSubmit}>
        <label>Nome do Medicamento:</label>
        <input type="text" value={nome} onChange={(e) => setNome(e.target.value)} required />

        <label>Tomar a cada (horas):</label>
        <select value={frequencia} onChange={(e) => setFrequencia(e.target.value)} required>
          <option value="8">8 em 8 horas</option>
          <option value="12">12 em 12 horas</option>
          <option value="24">1 vez ao dia (24h)</option>
        </select>

        <label>Horário da 1ª dose:</label>
        <input type="time" step="1" value={horario} onChange={(e) => setHorario(e.target.value)} required />

        <label>Total de Cápsulas na caixa:</label>
        <input type="number" min="1" value={capsulas} onChange={(e) => setCapsulas(e.target.value)} required />

        <button type="submit" className={`btn-salvar ${idEditando ? 'modo-edicao' : ''}`}>
          {idEditando ? 'Atualizar Lembrete' : 'Adicionar Remédio'}
        </button>
        {idEditando && <button type="button" onClick={cancelarEdicao} className="btn-cancelar">Cancelar</button>}
      </form>

      <h2>Meus Remédios</h2>
      <div>
        {medicamentos.length === 0 ? (
          <p style={{textAlign:'center', color:'#7f8c8d'}}>Nenhum remédio cadastrado ainda.</p>
        ) : (
          medicamentos.map(med => (
            <div key={med.id} className="card">
              <h3>{med.nome}</h3>
              <div className="card-details">
                <p><strong>Frequência:</strong> A cada {med.frequencia}h</p>
                <p><strong>Horário dose:</strong> {med.horario.split(':').slice(0, 2).join(':')}</p>
                <p><strong>Estoque:</strong> {med.capsulas} unidades</p>
              </div>
              <div className="info-tempo">
                ⏳ Próxima dose em: <span>{calcularTempoRestante(med.horario, parseInt(med.frequencia))}</span>
              </div>
              
              {med.capsulas <= 5 && med.capsulas > 0 && (
                <div className="alerta-estoque">⚠️ Atenção: Restam apenas {med.capsulas} cápsulas!</div>
              )}
              {med.capsulas === 0 && (
                <div className="alerta-estoque" style={{background:'#ff7675', color:'#fff'}}>🚨 Acabou! Você precisa comprar mais.</div>
              )}

              <button className="btn-tomar" onClick={() => tomarRemedio(med.id)} disabled={med.capsulas === 0}>
                Registrar Dose
              </button>
              <div className="acoes-card">
                <button className="btn-editar" onClick={() => editarMedicamento(med)}>Editar</button>
                <button className="btn-excluir" onClick={() => removerMedicamento(med.id)}>Excluir</button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Dashboard;