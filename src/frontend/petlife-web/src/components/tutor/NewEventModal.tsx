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
import {
  deleteVaccine,
  STATUS_VACINA_LABEL,
} from "../../services/vaccineService";
import { getApiErrorMessage } from "../../utils/apiError";
import {
  atualizarVacina,
  criarVacinaComHora,
  type VacinaComHora,
  type VeterinariosPorPet,
} from "../../services/agendaService";
import type { Consulta, Pet, StatusConsulta, Vaccine } from "../../types";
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
  // Vacina (mesma do prontuário) que está sendo vista ou editada.
  vacina?: Vaccine;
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

// Data e hora escolhidas (horário do navegador) convertidas para UTC com "Z",
// para o horário não mudar quando a API roda num servidor em outro fuso.
function paraUtc(data: string, hora: string, dias = 0) {
  const d = new Date(`${data}T${hora}:00`);
  d.setDate(d.getDate() + dias);
  return d.toISOString();
}

// Vacina antiga (já aplicada) registrada pelo tutor: a data máxima é ontem.
function ontem() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const p = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}

// Na Agenda, o tutor só agenda vacinas futuras: a data mínima é amanhã.
function amanha() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  const p = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}

// Hoje no formato "2026-11-05" (horário local).
function hojeTexto() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}

function valorInicial(valor?: number | null) {
  return valor === null || valor === undefined ? "" : String(valor);
}

export default function NewEventModal({
  pets,
  evento,
  consulta,
  vacina,
  veterinarios = {},
  aoFechar,
  aoSalvar,
}: Props) {
  const { user } = useAuth();
  const editandoEvento = evento !== undefined;
  const editandoConsulta = consulta !== undefined;
  const editandoVacina = vacina !== undefined;
  const editando = editandoEvento || editandoConsulta || editandoVacina;

  // O backend só deixa editar/apagar a consulta quem a registrou.
  // A vacina registrada pelo veterinário também fica só para leitura.
  const consultaDeOutro =
    editandoConsulta && !!consulta && consulta.autor_id !== user?.id;
  const vacinaDoVet =
    editandoVacina && !!vacina && vacina.origem_registro !== "TUTOR";
  // Vacina agendada (ainda não aplicada): Agendada, Confirmada ou Expirada.
  // Ela só é vista aqui; o tutor pode apagar enquanto o vet não confirmou.
  const statusVacina = vacina?.status ?? "APLICADA";
  const vacinaAgendada = editandoVacina && statusVacina !== "APLICADA";
  const somenteLeitura = consultaDeOutro || vacinaDoVet || vacinaAgendada;
  const podeApagar =
    editandoEvento ||
    (editandoVacina && !somenteLeitura) ||
    (vacinaAgendada && !vacinaDoVet && statusVacina !== "CONFIRMADA") ||
    (editandoConsulta && !somenteLeitura && consulta?.status !== "REALIZADA");

  const [petId, setPetId] = useState(
    consulta?.pet_id ??
      vacina?.pet_id ??
      evento?.petId ??
      (pets.length > 0 ? pets[0].id : "")
  );
  // Se o pet tem um único veterinário, ele já vem escolhido.
  const primeiroVetDoPet = (id: string) =>
    veterinarios[id]?.length === 1 ? veterinarios[id][0].id : "";
  const [veterinarioId, setVeterinarioId] = useState(
    consulta
      ? consulta.veterinario_id ?? ""
      : vacina
        ? vacina.veterinario_id ?? ""
        : primeiroVetDoPet(petId)
  );
  const [tipo, setTipo] = useState(
    consulta
      ? "consulta"
      : vacina
        ? "vacina"
        : evento
          ? evento.tipo.toLowerCase()
          : "vermifugo"
  );
  const [data, setData] = useState(
    consulta ? consulta.data.split("T")[0] : evento ? evento.data : ""
  );
  const [hora, setHora] = useState(consulta?.hora ?? evento?.hora ?? "");
  const [recorrente, setRecorrente] = useState(false);
  const [intervaloDias, setIntervaloDias] = useState("30");
  const [quantidade, setQuantidade] = useState("6");
  const [observacoes, setObservacoes] = useState(
    consulta?.observacoes ?? vacina?.observacoes ?? evento?.observacoes ?? ""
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

  // Campos que só aparecem quando o agendamento é uma vacina
  // (os mesmos do formulário de vacina do tutor no prontuário).
  const [nomeVacina, setNomeVacina] = useState(vacina?.tipo ?? "");
  const [dataAplicacao, setDataAplicacao] = useState(
    ((vacinaAgendada ? vacina?.data_agendada : null) ?? vacina?.data_aplicacao ?? "").split("T")[0]
  );
  const [horaVacina, setHoraVacina] = useState(
    (vacina as VacinaComHora | undefined)?.hora ?? ""
  );
  const [fabricante, setFabricante] = useState(vacina?.fabricante ?? "");
  const [lote, setLote] = useState(vacina?.lote ?? "");
  const [dataProximaDose, setDataProximaDose] = useState(
    (vacina?.data_proxima_dose ?? "").split("T")[0]
  );
  const [comprovanteUrl, setComprovanteUrl] = useState(vacina?.comprovante_url ?? "");
  const [alertaReforco, setAlertaReforco] = useState(vacina?.alerta_reforco ?? true);

  const [salvando, setSalvando] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const [erro, setErro] = useState("");

  // Agendamentos antigos do tipo "consulta" (feitos antes desta mudança)
  // continuam usando o formulário simples.
  const ehConsulta = tipo === "consulta" && !editandoEvento;
  // Agendamentos antigos do tipo "vacina" também continuam no formulário simples;
  // vacinas novas vão para o prontuário (coleção "vacinas").
  const ehVacina = tipo === "vacina" && !editandoEvento;
  // Formulário simples (vacina, data e horário): vacina nova ou agendada.
  // Vacinas antigas já aplicadas continuam com os campos do prontuário.
  const vacinaSimples = ehVacina && (!editandoVacina || vacinaAgendada);

  const vetsDoPet = veterinarios[petId] ?? [];
  const opcoesVeterinario =
    veterinarioId && !vetsDoPet.some((v) => v.id === veterinarioId)
      ? [...vetsDoPet, { id: veterinarioId, nome: "Veterinário atual", crmv: null }]
      : vetsDoPet;

  // Status que o tutor pode escolher. Com um vet do PetLife, quem confirma é ele:
  // - pedido novo: Solicitada;
  // - Solicitada: só cancelar;
  // - Confirmada: cancelar e, a partir do dia da consulta, Realizada ou Não compareceu.
  function statusPermitidos(comVet: boolean): StatusConsulta[] {
    if (!comVet) return STATUS_DA_CONSULTA;
    const atual = consulta?.status;
    if (!consulta) return ["SOLICITADA"];
    if (atual === "SOLICITADA") return ["SOLICITADA", "CANCELADA"];
    if (atual === "CONFIRMADA") {
      const lista: StatusConsulta[] = ["CONFIRMADA", "CANCELADA"];
      if (data && data <= hojeTexto()) lista.push("REALIZADA", "NAO_COMPARECEU");
      return lista;
    }
    return atual ? [atual] : ["SOLICITADA"];
  }

  // Ao trocar o veterinário, o status volta para um permitido (normalmente Solicitada).
  function escolherVeterinario(id: string) {
    setVeterinarioId(id);
    const permitidos = statusPermitidos(!!id && consulta?.origem_registro !== "VETERINARIO");
    if (!permitidos.includes(statusConsulta)) {
      setStatusConsulta(permitidos[0]);
    }
  }

  function trocarPet(novoPetId: string) {
    setPetId(novoPetId);
    escolherVeterinario(primeiroVetDoPet(novoPetId));
  }

  const opcoesStatusRotina = STATUS_DA_ROTINA.some((s) => s.valor === statusRotina)
    ? STATUS_DA_ROTINA
    : [...STATUS_DA_ROTINA, { valor: statusRotina, rotulo: statusRotina }];

  // Com um veterinário do PetLife escolhido, quem confirma é ele (o tutor é avisado).
  const vetConfirma = !!veterinarioId && consulta?.origem_registro !== "VETERINARIO";
  const opcoesStatusConsulta = statusPermitidos(vetConfirma);
  // Mudar data, hora ou vet de uma consulta confirmada pede nova confirmação.
  const remarcandoConfirmada =
    vetConfirma &&
    consulta?.status === "CONFIRMADA" &&
    (data !== consulta.data.split("T")[0] ||
      hora !== (consulta.hora ?? "") ||
      veterinarioId !== (consulta.veterinario_id ?? ""));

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

  async function salvarVacina() {
    // Vacina nova na Agenda: fica agendada para o futuro e o vet confirma.
    if (!editandoVacina) {
      const criada = await criarVacinaComHora({
        pet_id: petId,
        veterinario_id: null,
        tipo: nomeVacina.trim(),
        data_aplicacao: dataAplicacao,
        data_agendada: dataAplicacao,
        status: "AGENDADA",
        hora: horaVacina,
        origem_registro: "TUTOR",
        alerta_reforco: true,
        observacoes: observacoes.trim() || null,
      });
      // Ao criar, o backend não guarda o vet de um registro do tutor;
      // por isso o vet escolhido é salvo logo em seguida.
      if (veterinarioId && criada?.id) {
        await atualizarVacina(criada.id, { veterinario_id: veterinarioId });
      }
      return;
    }

    const dados = {
      tipo: nomeVacina.trim(),
      data_aplicacao: dataAplicacao,
      data_proxima_dose: dataProximaDose || null,
      comprovante_url: comprovanteUrl.trim() || null,
      lote: lote.trim() || null,
      fabricante: fabricante.trim() || null,
      alerta_reforco: alertaReforco,
      observacoes: observacoes.trim() || null,
    };

    if (vacina) {
      await atualizarVacina(vacina.id, dados);
    }
  }

  async function salvarRotina() {
    if (editandoEvento && evento) {
      await atualizarEvento(evento.id, {
        userId: user?.id ?? "",
        petId: petId,
        tipo: tipo,
        dataHora: paraUtc(data, hora),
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
        dataHora: paraUtc(data, hora, intervalo * i),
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

    if (vacinaSimples && (!nomeVacina.trim() || !dataAplicacao || !horaVacina)) {
      setErro("Preencha a vacina, a data e o horário.");
      return;
    }

    if (vacinaSimples && dataAplicacao < amanha()) {
      setErro("Escolha uma data a partir de amanhã. Vacinas já tomadas são registradas no prontuário.");
      return;
    }

    if (ehVacina && !vacinaSimples && (!nomeVacina.trim() || !dataAplicacao)) {
      setErro("Preencha pelo menos o nome da vacina e a data de aplicação.");
      return;
    }

    if (!ehVacina && !data) {
      setErro("Escolha a data do agendamento.");
      return;
    }

    if (!ehVacina && !hora) {
      setErro("Escolha o horário do agendamento.");
      return;
    }

    if (!ehConsulta && !ehVacina && recorrente && !editando) {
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
      } else if (ehVacina) {
        await salvarVacina();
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
      } else if (editandoVacina && vacina) {
        await deleteVaccine(vacina.id);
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
  if (vacinaAgendada) {
    titulo = "Vacina agendada";
    subtitulo =
      statusVacina === "AGENDADA"
        ? "Aguardando o veterinário confirmar."
        : statusVacina === "CONFIRMADA"
          ? "Confirmada pelo veterinário."
          : "A data passou sem a vacina ser aplicada.";
  } else if (vacinaDoVet) {
    titulo = "Detalhes da vacina";
    subtitulo = "Vacina registrada pelo veterinário. Só ele pode alterá-la.";
  } else if (somenteLeitura) {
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
                disabled={editandoConsulta || editandoVacina}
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
                disabled={editandoConsulta || editandoVacina}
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
                    onChange={(e) => escolherVeterinario(e.target.value)}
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

            {vacinaSimples && (
              <>
                <label className={`${styles.campo} ${styles.cheio}`}>
                  Vacina

                  <input
                    type="text"
                    value={nomeVacina}
                    onChange={(e) => setNomeVacina(e.target.value)}
                    placeholder="Ex: V10 (Polivalente)"
                  />
                </label>

                <label className={styles.campo}>
                  Data

                  <input
                    type="date"
                    value={dataAplicacao}
                    onChange={(e) => setDataAplicacao(e.target.value)}
                    min={editandoVacina ? undefined : amanha()}
                  />
                </label>

                <label className={styles.campo}>
                  Horário

                  <input
                    type="time"
                    value={horaVacina}
                    onChange={(e) => setHoraVacina(e.target.value)}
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

                {vacinaAgendada && (
                  <p className={`${styles.aviso} ${styles.cheio}`}>
                    Situação: {STATUS_VACINA_LABEL[statusVacina]}
                  </p>
                )}
              </>
            )}

            {ehVacina && !vacinaSimples && (
              <>
                <label className={`${styles.campo} ${styles.cheio}`}>
                  Vacina

                  <input
                    type="text"
                    value={nomeVacina}
                    onChange={(e) => setNomeVacina(e.target.value)}
                    placeholder="Ex: V10 (Polivalente)"
                  />
                </label>

                <label className={styles.campo}>
                  Data de aplicação

                  <input
                    type="date"
                    value={dataAplicacao}
                    onChange={(e) => setDataAplicacao(e.target.value)}
                    max={ontem()}
                  />
                </label>

                <label className={styles.campo}>
                  Fabricante

                  <input
                    type="text"
                    value={fabricante}
                    onChange={(e) => setFabricante(e.target.value)}
                    placeholder="Ex: Zoetis"
                  />
                </label>

                <label className={styles.campo}>
                  Lote

                  <input
                    type="text"
                    value={lote}
                    onChange={(e) => setLote(e.target.value)}
                    placeholder="Ex: LT-2026-0987"
                  />
                </label>

                <label className={styles.campo}>
                  Data prevista do reforço

                  <input
                    type="date"
                    value={dataProximaDose}
                    onChange={(e) => setDataProximaDose(e.target.value)}
                  />
                </label>

                <label className={`${styles.campo} ${styles.cheio}`}>
                  Comprovante (URL)

                  <input
                    type="url"
                    value={comprovanteUrl}
                    onChange={(e) => setComprovanteUrl(e.target.value)}
                    placeholder="Link do comprovante/carteirinha"
                  />
                </label>

                <label className={`${styles.checkbox} ${styles.cheio}`}>
                  <input
                    type="checkbox"
                    checked={alertaReforco}
                    onChange={(e) => setAlertaReforco(e.target.checked)}
                  />

                  Emitir alerta de reforço
                </label>
              </>
            )}

            {!ehVacina && (
              <>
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
                      {opcoesStatusConsulta.map((valor) => (
                        <option key={valor} value={valor}>
                          {STATUS_CONSULTA_LABEL[valor]}
                        </option>
                      ))}
                    </select>
                  </label>

                  {vetConfirma && statusConsulta === "SOLICITADA" && !somenteLeitura && (
                    <p className={`${styles.aviso} ${styles.cheio}`}>
                      O veterinário escolhido confirma a consulta. Até lá, você só
                      pode cancelar. Você recebe um aviso quando ele responder.
                    </p>
                  )}

                  {remarcandoConfirmada && !somenteLeitura && (
                    <p className={`${styles.aviso} ${styles.cheio}`}>
                      Com a nova data, hora ou veterinário, a consulta volta para
                      Solicitada até o veterinário confirmar de novo.
                    </p>
                  )}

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

          {vacinaSimples && !editandoVacina && (
            <p className={`${styles.aviso} ${styles.cheio}`}>
              A vacina fica agendada e aparece no prontuário do pet. O veterinário
              confirma o agendamento. Vacinas já tomadas são registradas no prontuário.
            </p>
          )}

          {ehVacina && !vacinaSimples && !somenteLeitura && (
            <p className={`${styles.aviso} ${styles.cheio}`}>
              A vacina também aparece no prontuário do pet. O reforço aparece na agenda.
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
                : vacinaAgendada
                  ? "Esta ação não pode ser desfeita. O agendamento da vacina será removido da agenda e do prontuário."
                  : editandoVacina
                  ? "Esta ação não pode ser desfeita. A vacina será removida da agenda e do prontuário."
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
