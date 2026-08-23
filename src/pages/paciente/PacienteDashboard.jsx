import { useEffect, useState } from 'react';
import pillImg from '../../assets/pill.png';
import { supabase } from '../../supabase';

function PacienteDashboard({ profile }) {
  const [medicamentos, setMedicamentos] = useState([]);

  const [idEditando, setIdEditando] = useState(null);

  const [nome, setNome] = useState('');
  const [doseAmount, setDoseAmount] = useState('');
  const [doseUnit, setDoseUnit] = useState('');
  const [frequencia, setFrequencia] = useState('8');
  const [horario, setHorario] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [capsulas, setCapsulas] = useState('');
  const [agora, setAgora] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setAgora(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function buscarMedicamentos() {
      const { data, error } = await supabase
        .from('medications')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error(
          'Erro ao buscar medicamentos:',
          error
        );
        return;
      }

      setMedicamentos(data);
    }

    buscarMedicamentos();
  }, []);

  const sairDoSistema = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error('Erro ao sair:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (idEditando) {
      const {
        data: medicamentoAtualizado,
        error
      } = await supabase
        .from('medications')
        .update({
          name: nome.trim(),
          dose_amount: Number(doseAmount),
          dose_unit: doseUnit.trim(),
          frequency_hours: Number(frequencia),
          first_dose_time: horario,
          start_date: startDate,
          end_date: endDate || null,
          stock_quantity: Number(capsulas)
        })
        .eq('id', idEditando)
        .select()
        .single();

      if (error) {
        console.error(
          'Erro ao atualizar medicamento:',
          error
        );

        alert(
          'Não foi possível atualizar o medicamento.'
        );

        return;
      }

      setMedicamentos((medicamentosAtuais) =>
        medicamentosAtuais.map((medicamento) =>
          medicamento.id === idEditando
            ? medicamentoAtualizado
            : medicamento
        )
      );

      alert('Medicamento atualizado com sucesso!');

      cancelarEdicao();
      return;
    }

  const {
    data: medicamentoCriado,
    error
  } = await supabase
    .from('medications')
    .insert({
      patient_id: profile.id,
      name: nome.trim(),
      dose_amount: Number(doseAmount),
      dose_unit: doseUnit.trim(),
      frequency_hours: Number(frequencia),
      first_dose_time: horario,
      start_date: startDate,
      end_date: endDate || null,
      stock_quantity: Number(capsulas)
    })
    .select()
    .single();

    if (error) {
      console.error(
        'Erro ao cadastrar medicamento:',
        error
      );

      alert(
        'Não foi possível cadastrar o medicamento. Veja o Console para identificar o erro.'
      );

      return;
    }

    setMedicamentos((medicamentosAtuais) => [
      medicamentoCriado,
      ...medicamentosAtuais
    ]);

    alert('Medicamento cadastrado com sucesso!');

    setNome('');
    setDoseAmount('');
    setDoseUnit('');
    setHorario('');
    setStartDate('');
    setEndDate('');
    setCapsulas('');
    setFrequencia('8');
  };

    const removerMedicamento = async (id) => {
      const confirmou = window.confirm(
        'Tem certeza que deseja excluir este medicamento?'
      );

      if (!confirmou) {
        return;
      }

      const { error } = await supabase
        .from('medications')
        .delete()
        .eq('id', id);

      if (error) {
        console.error(
          'Erro ao excluir medicamento:',
          error
        );

        alert(
          'Não foi possível excluir o medicamento. Veja o Console para identificar o erro.'
        );

        return;
      }

      setMedicamentos(
        medicamentos.filter(
          (medicamento) => medicamento.id !== id
        )
      );

      alert('Medicamento excluído com sucesso!');
  };

  const editarMedicamento = (med) => {
    setIdEditando(med.id);
    setNome(med.name);
    setDoseAmount(String(med.dose_amount));
    setDoseUnit(med.dose_unit);
    setFrequencia(String(med.frequency_hours));
    setHorario(med.first_dose_time);
    setStartDate(med.start_date);
    setEndDate(med.end_date || '');
    setCapsulas(String(med.stock_quantity));

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const cancelarEdicao = () => {
    setIdEditando(null);
    setNome('');
    setDoseAmount('');
    setDoseUnit('');
    setFrequencia('8');
    setHorario('');
    setStartDate('');
    setEndDate('');
    setCapsulas('');
  };

  const calcularTempoRestante = (
    horarioInicio,
    frequenciaHoras
  ) => {
    const [horas, minutos, segundos] =
      horarioInicio.split(':').map(Number);

    const proximaDose = new Date();

    proximaDose.setHours(
      horas,
      minutos,
      segundos || 0,
      0
    );

    if (agora > proximaDose) {
      const diffMs = agora - proximaDose;
      const diffHoras =
        diffMs / (1000 * 60 * 60);

      const intervalosPassados =
        Math.floor(
          diffHoras / frequenciaHoras
        ) + 1;

      proximaDose.setHours(
        proximaDose.getHours() +
          intervalosPassados * frequenciaHoras
      );
    }

    const restanteMs =
      proximaDose - agora;

    const restanteHoras =
      Math.floor(
        restanteMs / (1000 * 60 * 60)
      );

    const restanteMinutos =
      Math.floor(
        (restanteMs % (1000 * 60 * 60)) /
          (1000 * 60)
      );

    const restanteSegundos =
      Math.floor(
        (restanteMs % (1000 * 60)) /
          1000
      );

    return (
      `${restanteHoras}h ` +
      `${restanteMinutos}min ` +
      `${restanteSegundos}s`
    );
  };

  return (
    <div className="container">
      <img
        src={pillImg}
        alt="Imagem de Remédio"
      />

      <h1>IntegraMed</h1>

      <div className="header-usuario">
        <span>
          Olá, {profile.full_name}
        </span>

        <button
          onClick={sairDoSistema}
          className="btn-sair"
        >
          Sair
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <label>
          Nome do Medicamento:
        </label>

        <input
          type="text"
          value={nome}
          onChange={(e) =>
            setNome(e.target.value)
          }
          required
        />

        <label>
          Dose:
        </label>

        <input
          type="number"
          step="any"
          min="0.01"
          value={doseAmount}
          onChange={(e) =>
            setDoseAmount(e.target.value)
          }
          required={!idEditando}
        />

        <label>
          Unidade da dose:
        </label>

        <input
          type="text"
          value={doseUnit}
          onChange={(e) =>
            setDoseUnit(e.target.value)
          }
          placeholder="Ex.: mg"
          required={!idEditando}
        />

        <label>
          Tomar a cada (horas):
        </label>

        <select
          value={frequencia}
          onChange={(e) =>
            setFrequencia(e.target.value)
          }
          required
        >
          <option value="8">
            8 em 8 horas
          </option>

          <option value="12">
            12 em 12 horas
          </option>

          <option value="24">
            1 vez ao dia (24h)
          </option>
        </select>

        <label>
          Horário da 1ª dose:
        </label>

        <input
          type="time"
          step="1"
          value={horario}
          onChange={(e) =>
            setHorario(e.target.value)
          }
          required
        />

        <label>
          Data de início:
        </label>

        <input
          type="date"
          value={startDate}
          onChange={(e) =>
            setStartDate(e.target.value)
          }
          required={!idEditando}
        />

        <label>
          Data final (opcional):
        </label>

        <input
          type="date"
          value={endDate}
          onChange={(e) =>
            setEndDate(e.target.value)
          }
        />

        <label>
          Total de Cápsulas na caixa:
        </label>

        <input
          type="number"
          min="1"
          value={capsulas}
          onChange={(e) =>
            setCapsulas(e.target.value)
          }
          required
        />

        <button
          type="submit"
          className={
            `btn-salvar ${
              idEditando
                ? 'modo-edicao'
                : ''
            }`
          }
        >
          {idEditando
            ? 'Atualizar Lembrete'
            : 'Adicionar Remédio'}
        </button>

        {idEditando && (
          <button
            type="button"
            onClick={cancelarEdicao}
            className="btn-cancelar"
          >
            Cancelar
          </button>
        )}
      </form>

      <h2>Meus Remédios</h2>

      <div>
        {medicamentos.length === 0 ? (
          <p
            style={{
              textAlign: 'center',
              color: '#7f8c8d'
            }}
          >
            Nenhum remédio cadastrado ainda.
          </p>
        ) : (
          medicamentos.map((med) => (
            <div
              key={med.id}
              className="card"
            >
              <h3>{med.name}</h3>

              <div className="card-details">
                <p>
                  <strong>
                    Dose:
                  </strong>{' '}
                  {med.dose_amount} {med.dose_unit}
                </p>

                <p>
                  <strong>
                    Frequência:
                  </strong>{' '}
                  A cada {med.frequency_hours}h
                </p>

                <p>
                  <strong>
                    Horário dose:
                  </strong>{' '}
                  {med.first_dose_time
                    .split(':')
                    .slice(0, 2)
                    .join(':')}
                </p>

                <p>
                  <strong>
                    Estoque:
                  </strong>{' '}
                  {med.stock_quantity} unidades
                </p>
              </div>

              <div className="info-tempo">
                ⏳ Próxima dose em:{' '}
                <span>
                  {calcularTempoRestante(
                    med.first_dose_time,
                    med.frequency_hours
                  )}
                </span>
              </div>

              {med.stock_quantity <= 5 &&
                med.stock_quantity > 0 && (
                  <div className="alerta-estoque">
                    ⚠️ Atenção: Restam apenas{' '}
                    {med.stock_quantity} cápsulas!
                  </div>
                )}

              {med.stock_quantity === 0 && (
                <div
                  className="alerta-estoque"
                  style={{
                    background: '#ff7675',
                    color: '#fff'
                  }}
                >
                  🚨 Acabou! Você precisa comprar mais.
                </div>
              )}

              <button
                className="btn-tomar"
                disabled
                title="Registro de dose será conectado ao Supabase em uma próxima etapa."
              >
                Registrar Dose
              </button>

              <div className="acoes-card">
                <button
                  className="btn-editar"
                  onClick={() =>
                    editarMedicamento(med)
                  }
                >
                  Editar
                </button>

                <button
                  className="btn-excluir"
                  onClick={() =>
                    removerMedicamento(med.id)
                  }
                >
                  Excluir
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default PacienteDashboard;