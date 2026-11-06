import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CalendarDays, PawPrint, Plus, Stethoscope, Syringe } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import VetLayout from "../../components/layout/VetLayout";
import { Modal } from "../../components/Modal";
import { fetchVaccinesByPet } from "../../services/vaccineService";
import { criarVacinaComHora, type VacinaComHora } from "../../services/agendaService";
import ConsultaFormModal from "../../components/prontuario/ConsultaFormModal";
import AgendaGrade, {
  formatarData,
  type ItemDaGrade,
} from "../../components/agenda/AgendaGrade";
import {
  STATUS_CONSULTA_LABEL,
  fetchConsultasByPet,
  formatConsultaDate,
  formatConsultaValor,
  updateConsulta,
  createConsulta,
} from "../../services/consultaService";
import { getApiErrorMessage } from "../../utils/apiError";
import {
  buscarPacientesDoVet,
  buscarRotinaDoPet,
} from "../../services/vetAgendaService";
import type { EventoRotina } from "../../services/eventoRotinaService";
import type { Consulta, SharedPet, StatusConsulta, Vaccine } from "../../types";
import calendario from "../tutor/CalendarPage.module.css";
import styles from "./VetAgendaPage.module.css";

// Agenda do veterinário (VET-10): mostra as consultas dos pacientes
// compartilhados com ele. A rotina criada pelo tutor (VET-08) pode ser
// exibida com um filtro, sempre só para leitura.

const nomesTipos: Record<string, string> = {
  vacina: "Vacina",
  vermifugo: "Vermífugo",
  antipulgas: "Antipulgas",
  consulta: "Consulta",
  tosa: "Tosa",
};

const corDoStatus: Record<StatusConsulta, string> = {
  SOLICITADA: styles.chipSolicitada,
  CONFIRMADA: styles.chipConfirmada,
  REALIZADA: styles.chipRealizada,
  CANCELADA: styles.chipCancelada,
  NAO_COMPARECEU: styles.chipCancelada,
};

type RotinaDoPaciente = EventoRotina & { quando: Date };


function formatarHora(data: Date) {
  const h = String(data.getHours()).padStart(2, "0");
  const m = String(data.getMinutes()).padStart(2, "0");
  return h + ":" + m;
}

function lerDataHora(texto: string) {
  const temFuso = /(Z|[+-]\d{2}:\d{2})$/.test(texto);
  return new Date(temFuso ? texto : texto + "Z");
}

export default function VetAgendaPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const hoje = new Date();
  const textoDeHoje = formatarData(hoje);

  const [pacientes, setPacientes] = useState<SharedPet[]>([]);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [vacinas, setVacinas] = useState<Vaccine[]>([]);
  const [rotina, setRotina] = useState<RotinaDoPaciente[]>([]);
  const [mostrarRotina, setMostrarRotina] = useState(false);
  const [erro, setErro] = useState(false);
  const [carregando, setCarregando] = useState(true);
  // Consulta confirmada que o vet vai atender (mesmo formulário do prontuário).
  const [consultaParaAtender, setConsultaParaAtender] = useState<Consulta | null>(null);
  const [versao, setVersao] = useState(0);

  const [consultaAberta, setConsultaAberta] = useState<Consulta | null>(null);
  const [rotinaAberta, setRotinaAberta] = useState<RotinaDoPaciente | null>(null);
  const [escolhendoPaciente, setEscolhendoPaciente] = useState(false);
  const [pacienteEscolhido, setPacienteEscolhido] = useState("");
  // Novo agendamento do vet: consulta (pet, data, hora) ou vacina (vacina, data, hora).
  const [tipoNovo, setTipoNovo] = useState<"consulta" | "vacina">("consulta");
  const [dataNova, setDataNova] = useState("");
  const [horaNova, setHoraNova] = useState("");
  const [nomeVacina, setNomeVacina] = useState("");
  const [salvandoNovo, setSalvandoNovo] = useState(false);
  const [erroNovo, setErroNovo] = useState("");
  const [respondendo, setRespondendo] = useState(false);
  const [perguntandoRecusa, setPerguntandoRecusa] = useState(false);
  const [erroConfirmar, setErroConfirmar] = useState("");

  // Pacientes + consultas de cada um.
  useEffect(() => {
    async function carregar() {
      const lista = await buscarPacientesDoVet();
      setPacientes(lista);

      const [respostas, respostasVacinas] = await Promise.all([
        Promise.allSettled(lista.map((pet) => fetchConsultasByPet(pet.id))),
        Promise.allSettled(lista.map((pet) => fetchVaccinesByPet(pet.id))),
      ]);
      setConsultas(
        respostas.flatMap((r) => (r.status === "fulfilled" ? r.value : []))
      );
      setVacinas(
        respostasVacinas.flatMap((r) => (r.status === "fulfilled" ? r.value : []))
      );
      setErro(false);
    }

    carregar()
      .catch(() => setErro(true))
      .finally(() => setCarregando(false));
  }, [versao]);

  // Rotina dos pacientes: só é buscada quando o filtro está ligado.
  useEffect(() => {
    if (!mostrarRotina || pacientes.length === 0) {
      setRotina([]);
      return;
    }

    Promise.allSettled(pacientes.map((pet) => buscarRotinaDoPet(pet.id))).then(
      (respostas) => {
        setRotina(
          respostas
            .flatMap((r) => (r.status === "fulfilled" ? r.value : []))
            .map((e) => ({ ...e, quando: lerDataHora(e.dataHora) }))
        );
      }
    );
  }, [mostrarRotina, pacientes]);

  const paciente = (petId: string) => pacientes.find((p) => p.id === petId);

  // Consultas canceladas (inclusive pedidos recusados) saem da agenda do vet.
  const consultasAtivas = consultas.filter((c) => c.status !== "CANCELADA");

  const itens: ItemDaGrade[] = [
    ...consultasAtivas.map((c): ItemDaGrade => ({
      chave: "consulta-" + c.id,
      data: (c.data ?? "").split("T")[0],
      hora: c.hora ?? "",
      titulo: paciente(c.pet_id)?.nome ?? "Paciente",
      classeCor: corDoStatus[c.status] ?? styles.chipConfirmada,
      icone: <Stethoscope size={12} />,
      aoClicar: () => abrirConsulta(c),
    })),
    // Vacinas dos pacientes: no dia da aplicação e, se tiver, no dia do reforço.
    ...vacinas.flatMap((v): ItemDaGrade[] => {
      const nome = paciente(v.pet_id)?.nome ?? "Paciente";
      const abrir = () => navigate(`/vet/pacientes/${v.pet_id}/vacinas`);
      const lista: ItemDaGrade[] = [
        {
          chave: "vacina-" + v.id,
          data: (v.data_aplicacao ?? "").split("T")[0],
          hora: (v as VacinaComHora).hora ?? "",
          titulo: `Vacina ${v.tipo} ${nome}`,
          classeCor: styles.chipVacina,
          icone: <Syringe size={12} />,
          aoClicar: abrir,
        },
      ];
      if (v.data_proxima_dose) {
        lista.push({
          chave: "reforco-" + v.id,
          data: v.data_proxima_dose.split("T")[0],
          titulo: `Reforço ${v.tipo} ${nome}`,
          classeCor: styles.chipVacina,
          icone: <Syringe size={12} />,
          aoClicar: abrir,
        });
      }
      return lista;
    }),
    ...rotina.map((r): ItemDaGrade => {
      const nomeTipo = nomesTipos[r.tipo.toLowerCase()] ?? r.tipo;
      const nome = paciente(r.petId)?.nome;
      return {
        chave: "rotina-" + r.id,
        data: formatarData(r.quando),
        hora: formatarHora(r.quando),
        titulo: nome ? nomeTipo + " " + nome : nomeTipo,
        classeCor: styles.chipRotina,
        icone: <PawPrint size={12} />,
        aoClicar: () => setRotinaAberta(r),
      };
    }),
  ];

  const pedidosPendentes = consultas.filter(
    (c) => c.status === "SOLICITADA" && (c.data ?? "").split("T")[0] >= textoDeHoje
  ).length;

  function abrirRegistro() {
    setPacienteEscolhido(pacientes.length > 0 ? pacientes[0].id : "");
    setTipoNovo("consulta");
    setDataNova("");
    setHoraNova("");
    setNomeVacina("");
    setErroNovo("");
    setEscolhendoPaciente(true);
  }

  async function salvarNovo() {
    const pet = paciente(pacienteEscolhido);
    if (!pet || !user?.id) return;

    if (tipoNovo === "consulta" && (!dataNova || !horaNova)) {
      setErroNovo("Escolha a data e o horário da consulta.");
      return;
    }
    if (tipoNovo === "vacina" && (!nomeVacina.trim() || !dataNova || !horaNova)) {
      setErroNovo("Preencha a vacina, a data e o horário.");
      return;
    }

    setSalvandoNovo(true);
    setErroNovo("");
    try {
      if (tipoNovo === "consulta") {
        // Marcada pelo próprio vet: já fica confirmada; o tutor é avisado.
        await createConsulta({
          pet_id: pet.id,
          tutor_id: pet.tutor_id ?? null,
          veterinario_id: user.id,
          autor_id: user.id,
          origem_registro: "VETERINARIO",
          tipo_atendimento: "Rotina",
          data: dataNova,
          hora: horaNova,
          status: "CONFIRMADA",
        });
      } else {
        // Data e hora ainda não chegaram: "Agendada". Já passaram: "Concluída".
        const aindaVai = new Date(`${dataNova}T${horaNova}:00`).getTime() > Date.now();
        await criarVacinaComHora({
          pet_id: pet.id,
          veterinario_id: user.id,
          tipo: nomeVacina.trim(),
          data_aplicacao: dataNova,
          hora: horaNova,
          situacao: aindaVai ? "Agendada" : "Concluída",
          origem_registro: "VETERINARIO",
          alerta_reforco: true,
        });
      }
      setEscolhendoPaciente(false);
      setVersao((v) => v + 1);
    } catch (err) {
      setErroNovo(getApiErrorMessage(err, "Não foi possível salvar. Tente novamente."));
    } finally {
      setSalvandoNovo(false);
    }
  }

  // Consulta confirmada com este vet: ele pode iniciar o atendimento por aqui.
  const podeAtender =
    !!consultaAberta &&
    consultaAberta.status === "CONFIRMADA" &&
    !!user?.id &&
    consultaAberta.veterinario_id === user.id;

  function atenderConsulta() {
    if (!consultaAberta) return;
    setConsultaParaAtender(consultaAberta);
    abrirConsulta(null);
  }

  // O vet confirma ou recusa o pedido do tutor feito com ele; o tutor é avisado.
  const podeConfirmar =
    !!consultaAberta &&
    consultaAberta.status === "SOLICITADA" &&
    consultaAberta.origem_registro === "TUTOR" &&
    !!user?.id &&
    consultaAberta.veterinario_id === user.id;

  function abrirConsulta(c: Consulta | null) {
    setErroConfirmar("");
    setPerguntandoRecusa(false);
    setConsultaAberta(c);
  }

  async function responderPedido(status: "CONFIRMADA" | "CANCELADA") {
    if (!consultaAberta || !user?.id) return;
    setRespondendo(true);
    setErroConfirmar("");
    try {
      await updateConsulta(consultaAberta.id, {
        status,
        solicitante_id: user.id,
      });
      abrirConsulta(null);
      setVersao((v) => v + 1);
    } catch (err) {
      setPerguntandoRecusa(false);
      setErroConfirmar(
        getApiErrorMessage(err, "Não foi possível responder o pedido. Tente novamente.")
      );
    } finally {
      setRespondendo(false);
    }
  }

  function abrirProntuario(petId: string) {
    navigate(`/vet/pacientes/${petId}/consultas`);
  }

  const petDaConsulta = consultaAberta ? paciente(consultaAberta.pet_id) : undefined;
  const petDaRotina = rotinaAberta ? paciente(rotinaAberta.petId) : undefined;

  return (
    <VetLayout>
      <div className={calendario.pageContainer}>
        <header className={calendario.topHeader}>
          <div className={calendario.titleGroup}>
            <div className={`${calendario.iconCircle} ${styles.iconVet}`}>
              <CalendarDays size={28} />
            </div>
            <div>
              <h1 className={calendario.title}>Agenda</h1>
              <p className={calendario.subtitle}>
                Consultas e vacinas dos seus pacientes.
              </p>
            </div>
          </div>

          <button
            type="button"
            className={`${calendario.btnPrimary} ${styles.btnVet}`}
            onClick={abrirRegistro}
          >
            <Plus size={20} />
            Novo agendamento
          </button>
        </header>

        {erro && (
          <p className={calendario.erro}>
            Não foi possível carregar a agenda. Tente novamente em instantes.
          </p>
        )}

        {carregando && <p className={styles.nota}>Carregando agenda...</p>}

        {pedidosPendentes > 0 && (
          <p className={styles.aviso}>
            {pedidosPendentes === 1
              ? "1 consulta solicitada por tutor está aguardando."
              : `${pedidosPendentes} consultas solicitadas por tutores estão aguardando.`}
          </p>
        )}

        <AgendaGrade
          itens={itens}
          mostrarHoraNoMes
          classeHoje={styles.todayVet}
          classeBotaoAtivo={styles.btnVet}
          extraNaBarra={
            <label className={styles.filtro}>
              <input
                type="checkbox"
                checked={mostrarRotina}
                onChange={(e) => setMostrarRotina(e.target.checked)}
              />
              Mostrar rotina dos pacientes
            </label>
          }
          abaixoDaBarra={
            <div className={styles.legenda} aria-label="Legenda">
              <span><i className={styles.chipSolicitada} /> Solicitada</span>
              <span><i className={styles.chipConfirmada} /> Confirmada</span>
              <span><i className={styles.chipRealizada} /> Realizada</span>
              <span><i className={styles.chipCancelada} /> Não compareceu</span>
              <span><i className={styles.chipVacina} /> Vacina</span>
              {mostrarRotina && <span><i className={styles.chipRotina} /> Rotina do tutor</span>}
            </div>
          }
        />
      </div>

      {/* Detalhes da consulta */}
      <Modal
        isOpen={consultaAberta !== null}
        onClose={() => abrirConsulta(null)}
        title="Detalhes da consulta"
        size="sm"
        footer={
          consultaAberta && perguntandoRecusa ? (
            <div className={styles.botoes}>
              <button
                type="button"
                className={styles.btnSecundario}
                onClick={() => setPerguntandoRecusa(false)}
                disabled={respondendo}
              >
                Voltar
              </button>
              <button
                type="button"
                className={styles.btnRecusar}
                onClick={() => responderPedido("CANCELADA")}
                disabled={respondendo}
              >
                {respondendo ? "Recusando..." : "Sim, recusar"}
              </button>
            </div>
          ) : consultaAberta && (
            <div className={styles.botoes}>
              {/* Com Confirmar/Recusar, o X do topo fecha; assim os botões cabem numa linha. */}
              {!podeConfirmar && (
                <button
                  type="button"
                  className={styles.btnSecundario}
                  onClick={() => abrirConsulta(null)}
                >
                  Fechar
                </button>
              )}
              <button
                type="button"
                className={podeConfirmar || podeAtender ? styles.btnSecundario : styles.btnPrincipal}
                onClick={() => abrirProntuario(consultaAberta.pet_id)}
              >
                Abrir prontuário
              </button>
              {podeAtender && (
                <button
                  type="button"
                  className={styles.btnPrincipal}
                  onClick={atenderConsulta}
                >
                  Iniciar atendimento
                </button>
              )}
              {podeConfirmar && (
                <button
                  type="button"
                  className={styles.btnRecusar}
                  onClick={() => setPerguntandoRecusa(true)}
                  disabled={respondendo}
                >
                  Recusar
                </button>
              )}
              {podeConfirmar && (
                <button
                  type="button"
                  className={styles.btnPrincipal}
                  onClick={() => responderPedido("CONFIRMADA")}
                  disabled={respondendo}
                >
                  {respondendo ? "Confirmando..." : "Confirmar consulta"}
                </button>
              )}
            </div>
          )
        }
      >
        {consultaAberta && (
          <dl className={styles.detalhes}>
            <dt>Paciente</dt>
            <dd>{petDaConsulta?.nome ?? "—"}</dd>
            <dt>Tutor</dt>
            <dd>{petDaConsulta?.tutor_nome || "—"}</dd>
            <dt>Tipo</dt>
            <dd>{consultaAberta.tipo_atendimento || "—"}</dd>
            <dt>Status</dt>
            <dd>{STATUS_CONSULTA_LABEL[consultaAberta.status] ?? consultaAberta.status}</dd>
            <dt>Data</dt>
            <dd>{formatConsultaDate(consultaAberta.data) || "—"}</dd>
            <dt>Hora</dt>
            <dd>{consultaAberta.hora || "—"}</dd>
            <dt>Clínica</dt>
            <dd>{consultaAberta.clinica || "—"}</dd>
            <dt>Motivo</dt>
            <dd>{consultaAberta.motivo || "—"}</dd>
            <dt>Valor</dt>
            <dd>{formatConsultaValor(consultaAberta.valor) || "—"}</dd>
            <dt>Registrada por</dt>
            <dd>
              {consultaAberta.autor_id === user?.id
                ? "Você"
                : consultaAberta.origem_registro === "TUTOR"
                  ? "Tutor"
                  : "Outro veterinário"}
            </dd>
          </dl>
        )}
        {podeConfirmar && !erroConfirmar && (
          <p className={styles.nota}>
            {perguntandoRecusa
              ? "Recusar este pedido? A consulta fica cancelada e o tutor é avisado."
              : "Pedido feito pelo tutor com você. Ao confirmar ou recusar, o tutor é avisado."}
          </p>
        )}
        {erroConfirmar && (
          <p className={styles.nota} role="alert">
            {erroConfirmar}
          </p>
        )}
      </Modal>

      {/* Detalhes da rotina (somente leitura) */}
      <Modal
        isOpen={rotinaAberta !== null}
        onClose={() => setRotinaAberta(null)}
        title="Rotina do paciente"
        size="sm"
        footer={
          rotinaAberta && (
            <div className={styles.botoes}>
              <button
                type="button"
                className={styles.btnSecundario}
                onClick={() => setRotinaAberta(null)}
              >
                Fechar
              </button>
              <button
                type="button"
                className={styles.btnPrincipal}
                onClick={() => abrirProntuario(rotinaAberta.petId)}
              >
                Abrir prontuário
              </button>
            </div>
          )
        }
      >
        {rotinaAberta && (
          <>
            <dl className={styles.detalhes}>
              <dt>Paciente</dt>
              <dd>{petDaRotina?.nome ?? "—"}</dd>
              <dt>Tipo</dt>
              <dd>{nomesTipos[rotinaAberta.tipo.toLowerCase()] ?? rotinaAberta.tipo}</dd>
              <dt>Data</dt>
              <dd>{rotinaAberta.quando.toLocaleDateString("pt-BR")}</dd>
              <dt>Hora</dt>
              <dd>{formatarHora(rotinaAberta.quando)}</dd>
              <dt>Observações</dt>
              <dd>{rotinaAberta.observacoes || "—"}</dd>
            </dl>
            <p className={styles.nota}>
              Agendamento criado pelo tutor. Só ele pode alterar.
            </p>
          </>
        )}
      </Modal>

      {/* Novo agendamento: consulta (pet, data, hora) ou vacina (vacina, data, hora) */}
      <Modal
        isOpen={escolhendoPaciente}
        onClose={() => setEscolhendoPaciente(false)}
        title="Novo Agendamento"
        size="sm"
        footer={
          <div className={styles.botoes}>
            <button
              type="button"
              className={styles.btnSecundario}
              onClick={() => setEscolhendoPaciente(false)}
              disabled={salvandoNovo}
            >
              Cancelar
            </button>
            <button
              type="button"
              className={styles.btnPrincipal}
              onClick={salvarNovo}
              disabled={!pacienteEscolhido || salvandoNovo}
            >
              {salvandoNovo ? "Salvando..." : "Salvar"}
            </button>
          </div>
        }
      >
        {pacientes.length === 0 ? (
          <p className={styles.nota}>
            Você ainda não tem pacientes. Peça ao tutor o código de compartilhamento.
          </p>
        ) : (
          <div className={styles.formulario}>
            <label className={styles.campo}>
              Tipo
              <select
                value={tipoNovo}
                onChange={(e) => setTipoNovo(e.target.value as "consulta" | "vacina")}
              >
                <option value="consulta">Consulta</option>
                <option value="vacina">Vacina</option>
              </select>
            </label>

            <label className={styles.campo}>
              Paciente
              <select
                value={pacienteEscolhido}
                onChange={(e) => setPacienteEscolhido(e.target.value)}
              >
                {pacientes.map((pet) => (
                  <option key={pet.id} value={pet.id}>
                    {pet.nome}
                    {pet.tutor_nome ? ` (tutor: ${pet.tutor_nome})` : ""}
                  </option>
                ))}
              </select>
            </label>

            {tipoNovo === "vacina" && (
              <label className={styles.campo}>
                Vacina
                <input
                  type="text"
                  value={nomeVacina}
                  onChange={(e) => setNomeVacina(e.target.value)}
                  placeholder="Ex: V10 (Polivalente)"
                />
              </label>
            )}

            <label className={styles.campo}>
              Data
              <input
                type="date"
                value={dataNova}
                onChange={(e) => setDataNova(e.target.value)}
              />
            </label>

            <label className={styles.campo}>
              Horário
              <input
                type="time"
                value={horaNova}
                onChange={(e) => setHoraNova(e.target.value)}
              />
            </label>

            <p className={styles.nota}>
              {tipoNovo === "consulta"
                ? "A consulta já fica confirmada e aparece no prontuário e na agenda do tutor, que é avisado."
                : "A vacina aparece no prontuário e na agenda do tutor, que é avisado."}
            </p>

            {erroNovo && (
              <p className={styles.nota} role="alert">
                {erroNovo}
              </p>
            )}
          </div>
        )}
      </Modal>

      {/* Atender a consulta confirmada: o mesmo formulário do prontuário (modo iniciar) */}
      {consultaParaAtender && (
        <ConsultaFormModal
          isOpen={consultaParaAtender !== null}
          onClose={() => setConsultaParaAtender(null)}
          onCreated={() => setVersao((v) => v + 1)}
          onUpdated={() => {
            setConsultaParaAtender(null);
            setVersao((v) => v + 1);
          }}
          consultaParaIniciar={consultaParaAtender}
          petId={consultaParaAtender.pet_id}
          petName={paciente(consultaParaAtender.pet_id)?.nome}
          isVet={true}
          userId={user?.id}
        />
      )}
    </VetLayout>
  );
}
