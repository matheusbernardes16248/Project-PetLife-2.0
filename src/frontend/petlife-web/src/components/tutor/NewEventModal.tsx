import { useState, type FormEvent } from "react";
import { Trash2, X } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import {
  criarEvento,
  atualizarEvento,
  apagarEvento,
} from "../../services/eventoRotinaService";
import {
  createConsulta,
  updateConsulta,
  deleteConsulta,
  STATUS_CONSULTA_LABEL,
} from "../../services/consultaService";
import { getApiErrorMessage } from "../../utils/apiError";
import type { VeterinariosPorPet } from "../../services/agendaService";
import type { Consulta, Pet, StatusConsulta } from "../../types";
import styles from "./NewEventModal.module.css";

export type EventoParaEditar = {
  id: string;
  petId: string;
  tipo: string;
  data: string;
  hora: string;
  observacoes: string;
  status: string;
};

type Props = {
  pets: Pet[];
  // Agendamento de rotina (vacina, vermífugo, tosa...) que está sendo editado.
  evento?: EventoParaEditar;
  // Consulta (mesma do prontuário) que está sendo vista ou editada.
  consulta?: Consulta;
  // Veterinários que têm acesso a cada pet (para escolher com quem é a consulta).
  veterinarios?: VeterinariosPorPet;
  aoFechar: () => void;
  aoSalvar: () => void;
};

const TIPOS_DE_CONSULTA = ["Rotina", "Retorno", "Emergência", "Acompanhamento"];

const STATUS_DA_CONSULTA: StatusConsulta[] = [
  "SOLICITADA",
  "CONFIRMADA",
  "REALIZADA",
  "CANCELADA",
  "NAO_COMPARECEU",
];

// Os lembretes automáticos ignoram agendamentos "concluido" e "cancelado".
const STATUS_DA_ROTINA: { valor: string; rotulo: string }[] = [
  { valor: "agendado", rotulo: "Agendado" },
  { valor: "concluido", rotulo: "Concluído" },
  { valor: "cancelado", rotulo: "Cancelado" },
];

function somarDias(data: string, hora: string, dias: number) {
  const d = new Date(`${data}T${hora}:00`);
  d.setDate(d.getDate() + dias);
  const p = (n: number) => String(n).padStart(2, "0");
  return (
    d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate()) +
    "T" + p(d.getHours()) + ":" + p(d.getMinutes()) + ":00"
  );
}

function valorInicial(valor?: number | null) {
  return valor === null || valor === undefined ? "" : String(valor);
}

export default function NewEventModal({
  pets,
  evento,
  consulta,
  veterinarios = {},
  aoFechar,
  aoSalvar,
}: Props) {
  const { user } = useAuth();
  const editandoEvento = evento !== undefined;
  const editandoConsulta = consulta !== undefined;
  const editando = editandoEvento || editandoConsulta;

  // O backend só deixa editar/apagar a consulta quem a registrou.
  const somenteLeitura =
    editandoConsulta && !!consulta && consulta.autor_id !== user?.id;
  const podeApagar =
    editandoEvento ||
    (editandoConsulta && !somenteLeitura && consulta?.status !== "REALIZADA");

  const [petId, setPetId] = useState(
    consulta?.pet_id ?? evento?.petId ?? (pets.length > 0 ? pets[0].id : "")
  );
  // Se o pet tem um único veterinário, ele já vem escolhido.
  const primeiroVetDoPet = (id: string) =>
    veterinarios[id]?.length === 1 ? veterinarios[id][0].id : "";
  const [veterinarioId, setVeterinarioId] = useState(
    consulta ? consulta.veterinario_id ?? "" : primeiroVetDoPet(petId)
  );
  const [tipo, setTipo] = useState(
    consulta ? "consulta" : evento ? evento.tipo.toLowerCase() : "vacina"
  );
  const [data, setData] = useState(
    consulta ? consulta.data.split("T")[0] : evento ? evento.data : ""
  );
  const [hora, setHora] = useState(consulta?.hora ?? evento?.hora ?? "");
  const [recorrente, setRecorrente] = useState(false);
  const [intervaloDias, setIntervaloDias] = useState("30");
  const [quantidade, setQuantidade] = useState("6");
  const [observacoes, setObservacoes] = useState(
    consulta?.observacoes ?? evento?.observacoes ?? ""
  );

  // Campos que só aparecem quando o agendamento é uma consulta.
  const [tipoConsulta, setTipoConsulta] = useState(
    consulta?.tipo_atendimento ?? "Rotina"
  );
  const [clinica, setClinica] = useState(consulta?.clinica ?? "");
  const [valor, setValor] = useState(valorInicial(consulta?.valor));
  const [motivo, setMotivo] = useState(consulta?.motivo ?? "");
  const [statusConsulta, setStatusConsulta] = useState<StatusConsulta>(
    consulta?.status ?? "SOLICITADA"
  );
  const [statusRotina, setStatusRotina] = useState(
    evento?.status || "agendado"
  );

  const [salvando, setSalvando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [erro, setErro] = useState("");

  // Agendamentos antigos do tipo "consulta" (feitos antes desta mudança)
  // continuam usando o formulário simples.
  const ehConsulta = tipo === "consulta" && !editandoEvento;

  const vetsDoPet = veterinarios[petId] ?? [];
  const opcoesVeterinario =
    veterinarioId && !vetsDoPet.some((v) => v.id === veterinarioId)
      ? [...vetsDoPet, { id: veterinarioId, nome: "Veterinário atual", crmv: null }]
      : vetsDoPet;

  function trocarPet(novoPetId: string) {
    setPetId(novoPetId);
    setVeterinarioId(primeiroVetDoPet(novoPetId));
  }

  const opcoesStatusRotina = STATUS_DA_ROTINA.some((s) => s.valor === statusRotina)
    ? STATUS_DA_ROTINA
    : [...STATUS_DA_ROTINA, { valor: statusRotina, rotulo: statusRotina }];

  const opcoesTipoConsulta = TIPOS_DE_CONSULTA.includes(tipoConsulta)
    ? TIPOS_DE_CONSULTA
    : [...TIPOS_DE_CONSULTA, tipoConsulta];

  async function salvarConsulta() {
    const dados = {
      clinica: clinica.trim() || null,
      data,
      hora: hora || null,
      tipo_atendimento: tipoConsulta,
      motivo: motivo.trim() || null,
      observacoes: observacoes.trim() || null,
      valor: valor ? Number(valor) : null,
      status: statusConsulta,
    };

    if (editandoConsulta && consulta) {
      await updateConsulta(consulta.id, {
        ...dados,
        // Texto vazio tira o veterinário da consulta; null não mudaria nada.
        veterinario_id: veterinarioId,
        solicitante_id: user?.id ?? null,
      });
      return;
    }

    await createConsulta({
      ...dados,
      pet_id: petId,
      autor_id: user?.id ?? "",
      tutor_id: user?.id ?? null,
      // Com o veterinário escolhido, ele recebe o aviso do pedido.
      veterinario_id: veterinarioId || null,
      origem_registro: "TUTOR",
    });
  }

  async function salvarRotina() {
    if (editandoEvento && evento) {
      await atualizarEvento(evento.id, {
        userId: user?.id ?? "",
        petId: petId,
        tipo: tipo,
        dataHora: `${data}T${hora}:00`,
        recorrente: false,
        intervaloDias: null,
        observacoes: observacoes,
        status: statusRotina,
      });
      return;
    }

    const intervalo = Number(intervaloDias);
    const vezes = recorrente ? Number(quantidade) : 1;

    for (let i = 0; i < vezes; i++) {
      await criarEvento({
        userId: user?.id ?? "",
        petId: petId,
        tipo: tipo,
        dataHora: i === 0 ? `${data}T${hora}:00` : somarDias(data, hora, intervalo * i),
        recorrente: false,
        intervaloDias: null,
        observacoes: observacoes,
        status: statusRotina,
      });
    }
  }

  async function enviar(e: FormEvent) {
    e.preventDefault();
    if (somenteLeitura) return;

    if (!petId) {
      setErro("Escolha um pet.");
      return;
    }

    if (!data) {
      setErro("Escolha a data do agendamento.");
      return;
    }

    if (!hora) {
      setErro("Escolha o horário do agendamento.");
      return;
    }

    if (!ehConsulta && recorrente && !editando) {
      const intervalo = Number(intervaloDias);
      const vezes = Number(quantidade);
      if (intervalo < 1 || vezes < 1 || vezes > 24) {
        setErro("Use um intervalo de 1 dia ou mais e de 1 a 24 repetições.");
        return;
      }
    }

    if (ehConsulta && valor && Number(valor) < 0) {
      setErro("O valor não pode ser negativo.");
      return;
    }

    setSalvando(true);
    setErro("");

    try {
      if (ehConsulta) {
        await salvarConsulta();
      } else {
        await salvarRotina();
      }
      aoSalvar();
    } catch (err) {
      setErro(
        getApiErrorMessage(
          err,
          "Não foi possível salvar o agendamento. Tente novamente."
        )
      );
      setSalvando(false);
    }
  }

  async function confirmarApagar() {
    setSalvando(true);
    setErro("");

    try {
      if (editandoConsulta && consulta) {
        await deleteConsulta(consulta.id, user?.id);
      } else if (evento) {
        await apagarEvento(evento.id);
      }
      aoSalvar();
    } catch (err) {
      setConfirmando(false);
      setErro(
        getApiErrorMessage(
          err,
          "Não foi possível apagar o agendamento. Tente novamente."
        )
      );
      setSalvando(false);
    }
  }

  let titulo = "Novo agendamento";
  let subtitulo = "Adicione um novo compromisso para o seu pet.";
  if (somenteLeitura) {
    titulo = "Detalhes da consulta";
    subtitulo = "Consulta registrada pelo veterinário. Só ele pode alterá-la.";
  } else if (editando) {
    titulo = "Editar agendamento";
    subtitulo = "Altere os dados ou apague este compromisso.";
  }

  return (
    <div className={styles.fundo} onClick={aoFechar}>
      <div
        className={styles.janela}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.cabecalho}>
          <div className={styles.infoCabecalho}>
            <h2 className={styles.titulo}>{titulo}</h2>
            <p className={styles.subtitulo}>{subtitulo}</p>
          </div>

          <button
            type="button"
            className={styles.btnFechar}
            onClick={aoFechar}
            aria-label="Fechar modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={enviar} className={styles.formulario}>
          <fieldset className={styles.grupoCampos} disabled={somenteLeitura}>
            <label className={`${styles.campo} ${styles.cheio}`}>
              Pet

              <select
                value={petId}
                onChange={(e) => trocarPet(e.target.value)}
                disabled={editandoConsulta}
                required
              >
                {pets.length === 0 && (
                  <option value="">Nenhum pet cadastrado</option>
                )}

                {pets.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {pet.nome}
                  </option>
                ))}
              </select>
            </label>

            <label className={`${styles.campo} ${styles.cheio}`}>
              Tipo

              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                disabled={editandoConsulta}
                required
              >
                <option value="vacina">Vacina</option>
                <option value="vermifugo">Vermífugo</option>
                <option value="antipulgas">Antipulgas</option>
                <option value="consulta">Consulta</option>
                <option value="tosa">Tosa</option>
              </select>
            </label>

            {ehConsulta && (
              <>
                <div className={`${styles.campo} ${styles.cheio}`}>
                  <span id="tipo-consulta-label">Tipo de consulta</span>
                  <div
                    className={styles.radios}
                    role="radiogroup"
                    aria-labelledby="tipo-consulta-label"
                  >
                    {opcoesTipoConsulta.map((opcao) => (
                      <label key={opcao} className={styles.radio}>
                        <input
                          type="radio"
                          name="tipoConsulta"
                          value={opcao}
                          checked={tipoConsulta === opcao}
                          onChange={(e) => setTipoConsulta(e.target.value)}
                        />
                        {opcao}
                      </label>
                    ))}
                  </div>
                </div>

                <label className={`${styles.campo} ${styles.cheio}`}>
                  Clínica

                  <input
                    type="text"
                    value={clinica}
                    onChange={(e) => setClinica(e.target.value)}
                    placeholder="Nome da clínica"
                  />
                </label>

                <label className={`${styles.campo} ${styles.cheio}`}>
                  Veterinário

                  <select
                    value={veterinarioId}
                    onChange={(e) => setVeterinarioId(e.target.value)}
                  >
                    <option value="">Nenhum (veterinário fora do PetLife)</option>
                    {opcoesVeterinario.map((vet) => (
                      <option key={vet.id} value={vet.id}>
                        {vet.nome}
                        {vet.crmv ? ` (CRMV ${vet.crmv})` : ""}
                      </option>
                    ))}
                  </select>
                </label>

                {!somenteLeitura && vetsDoPet.length === 0 && (
                  <p className={`${styles.aviso} ${styles.cheio}`}>
                    Nenhum veterinário tem acesso a este pet. Para ele ser avisado
                    do pedido, compartilhe o pet com ele em Buscar.
                  </p>
                )}
                {!somenteLeitura && vetsDoPet.length > 0 && !veterinarioId && (
                  <p className={`${styles.aviso} ${styles.cheio}`}>
                    Sem um veterinário escolhido, ninguém é avisado do pedido.
                  </p>
                )}
              </>
            )}

            <label className={styles.campo}>
              Data

              <input
                type="date"
                value={data}
                onChange={(e) => setData(e.target.value)}
                required
              />
            </label>

            <label className={styles.campo}>
              Horário

              <input
                type="time"
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                required
              />
            </label>

            {ehConsulta && (
              <>
                <label className={styles.campo}>
                  Valor (R$)

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={valor}
                    onChange={(e) => setValor(e.target.value)}
                    placeholder="0,00"
                  />
                </label>

                <label className={styles.campo}>
                  Status

                  <select
                    value={statusConsulta}
                    onChange={(e) => setStatusConsulta(e.target.value as StatusConsulta)}
                  >
                    {STATUS_DA_CONSULTA.map((valor) => (
                      <option key={valor} value={valor}>
                        {STATUS_CONSULTA_LABEL[valor]}
                      </option>
                    ))}
                  </select>
                </label>

                <label className={`${styles.campo} ${styles.cheio}`}>
                  Motivo

                  <input
                    type="text"
                    value={motivo}
                    onChange={(e) => setMotivo(e.target.value)}
                    placeholder="Motivo da consulta"
                  />
                </label>
              </>
            )}

            {!ehConsulta && (
              <label className={`${styles.campo} ${styles.cheio}`}>
                Status

                <select
                  value={statusRotina}
                  onChange={(e) => setStatusRotina(e.target.value)}
                >
                  {opcoesStatusRotina.map((opcao) => (
                    <option key={opcao.valor} value={opcao.valor}>
                      {opcao.rotulo}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {!editando && !ehConsulta && (
              <label className={`${styles.checkbox} ${styles.cheio}`}>
                <input
                  type="checkbox"
                  checked={recorrente}
                  onChange={(e) => setRecorrente(e.target.checked)}
                />

                Repetir este agendamento
              </label>
            )}

            {recorrente && !editando && !ehConsulta && (
              <>
                <label className={styles.campo}>
                  Repetir a cada quantos dias?

                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={intervaloDias}
                    onChange={(e) => setIntervaloDias(e.target.value)}
                    required
                  />
                </label>

                <label className={styles.campo}>
                  Quantas vezes no total?

                  <input
                    type="number"
                    min="1"
                    max="24"
                    step="1"
                    value={quantidade}
                    onChange={(e) => setQuantidade(e.target.value)}
                    required
                  />
                </label>
              </>
            )}

            <label className={`${styles.campo} ${styles.cheio}`}>
              Observações

              <textarea
                rows={3}
                value={observacoes}
                onChange={(e) => setObservacoes(e.target.value)}
                placeholder="Adicione detalhes sobre o agendamento..."
              />
            </label>
          </fieldset>

          {ehConsulta && !editandoConsulta && (
            <p className={`${styles.aviso} ${styles.cheio}`}>
              A consulta também aparece no prontuário do pet.
            </p>
          )}

          {erro && (
            <p className={`${styles.erro} ${styles.cheio}`} role="alert">
              {erro}
            </p>
          )}

          <div className={`${styles.botoes} ${styles.cheio}`}>
            {podeApagar && (
              <button
                type="button"
                className={styles.btnApagar}
                onClick={() => setConfirmando(true)}
                disabled={salvando}
              >
                Apagar
              </button>
            )}

            <button
              type="button"
              className={styles.btnCancelar}
              onClick={aoFechar}
              disabled={salvando}
            >
              {somenteLeitura ? "Fechar" : "Cancelar"}
            </button>

            {!somenteLeitura && (
              <button
                type="submit"
                className={styles.btnSalvar}
                disabled={salvando || pets.length === 0}
              >
                {salvando ? "Salvando..." : editando ? "Salvar alterações" : "Salvar"}
              </button>
            )}
          </div>
        </form>
      </div>

      {confirmando && (
        <div
          className={styles.fundoConfirmacao}
          onClick={(e) => {
            e.stopPropagation();
            setConfirmando(false);
          }}
        >
          <div
            className={styles.confirmacao}
            onClick={(e) => e.stopPropagation()}
          >
            <div className={styles.iconeConfirmacao}>
              <Trash2 size={26} />
            </div>

            <h3 className={styles.tituloConfirmacao}>Apagar agendamento?</h3>
            <p className={styles.textoConfirmacao}>
              {editandoConsulta
                ? "Esta ação não pode ser desfeita. A consulta será removida da agenda e do prontuário."
                : "Esta ação não pode ser desfeita. O agendamento será removido da agenda."}
            </p>

            <div className={styles.botoesConfirmacao}>
              <button
                type="button"
                className={styles.btnCancelar}
                onClick={() => setConfirmando(false)}
                disabled={salvando}
              >
                Cancelar
              </button>

              <button
                type="button"
                className={styles.btnConfirmarApagar}
                onClick={confirmarApagar}
                disabled={salvando}
              >
                {salvando ? "Apagando..." : "Sim, apagar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
