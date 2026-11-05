import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  PawPrint,
  Plus,
  Stethoscope,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import VetLayout from "../../components/layout/VetLayout";
import { Modal } from "../../components/Modal";
import ConsultaFormModal from "../../components/prontuario/ConsultaFormModal";
import {
  STATUS_CONSULTA_LABEL,
  fetchConsultasByPet,
  formatConsultaDate,
  formatConsultaValor,
} from "../../services/consultaService";
import {
  buscarPacientesDoVet,
  buscarRotinaDoPet,
} from "../../services/vetAgendaService";
import type { EventoRotina } from "../../services/eventoRotinaService";
import type { Consulta, SharedPet, StatusConsulta } from "../../types";
import calendario from "../tutor/CalendarPage.module.css";
import styles from "./VetAgendaPage.module.css";

// Agenda do veterinário (VET-10): mostra as consultas dos pacientes
// compartilhados com ele. A rotina criada pelo tutor (VET-08) pode ser
// exibida com um filtro, sempre só para leitura.

const diasSemana = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const nomesMeses = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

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

type ItemDaAgenda =
  | { chave: string; data: string; ordem: string; titulo: string; origem: "consulta"; consulta: Consulta }
  | { chave: string; data: string; ordem: string; titulo: string; origem: "rotina"; rotina: RotinaDoPaciente };

function formatarData(data: Date) {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return ano + "-" + mes + "-" + dia;
}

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

  const [mes, setMes] = useState(hoje.getMonth());
  const [ano, setAno] = useState(hoje.getFullYear());
  const [pacientes, setPacientes] = useState<SharedPet[]>([]);
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  const [rotina, setRotina] = useState<RotinaDoPaciente[]>([]);
  const [mostrarRotina, setMostrarRotina] = useState(false);
  const [erro, setErro] = useState(false);
  const [versao, setVersao] = useState(0);

  const [consultaAberta, setConsultaAberta] = useState<Consulta | null>(null);
  const [rotinaAberta, setRotinaAberta] = useState<RotinaDoPaciente | null>(null);
  const [escolhendoPaciente, setEscolhendoPaciente] = useState(false);
  const [pacienteEscolhido, setPacienteEscolhido] = useState("");
  const [formularioAberto, setFormularioAberto] = useState(false);

  // Pacientes + consultas de cada um.
  useEffect(() => {
    async function carregar() {
      const lista = await buscarPacientesDoVet();
      setPacientes(lista);

      const respostas = await Promise.allSettled(
        lista.map((pet) => fetchConsultasByPet(pet.id))
      );
      setConsultas(
        respostas.flatMap((r) => (r.status === "fulfilled" ? r.value : []))
      );
      setErro(false);
    }

    carregar().catch(() => setErro(true));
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

  const itens: ItemDaAgenda[] = [
    ...consultas.map((c): ItemDaAgenda => {
      const nome = paciente(c.pet_id)?.nome ?? "Paciente";
      return {
        chave: "consulta-" + c.id,
        data: (c.data ?? "").split("T")[0],
        ordem: c.hora ?? "",
        titulo: c.hora ? c.hora + " " + nome : nome,
        origem: "consulta",
        consulta: c,
      };
    }),
    ...rotina.map((r): ItemDaAgenda => {
      const nomeTipo = nomesTipos[r.tipo.toLowerCase()] ?? r.tipo;
      const nome = paciente(r.petId)?.nome;
      return {
        chave: "rotina-" + r.id,
        data: formatarData(r.quando),
        ordem: formatarHora(r.quando),
        titulo: nome ? nomeTipo + " " + nome : nomeTipo,
        origem: "rotina",
        rotina: r,
      };
    }),
  ];

  const pedidosPendentes = consultas.filter(
    (c) => c.status === "SOLICITADA" && (c.data ?? "").split("T")[0] >= textoDeHoje
  ).length;

  function mesAnterior() {
    if (mes === 0) {
      setMes(11);
      setAno(ano - 1);
    } else {
      setMes(mes - 1);
    }
  }

  function proximoMes() {
    if (mes === 11) {
      setMes(0);
      setAno(ano + 1);
    } else {
      setMes(mes + 1);
    }
  }

  function abrirRegistro() {
    setPacienteEscolhido(pacientes.length > 0 ? pacientes[0].id : "");
    setEscolhendoPaciente(true);
  }

  function continuarRegistro() {
    if (!pacienteEscolhido) return;
    setEscolhendoPaciente(false);
    setFormularioAberto(true);
  }

  function abrirProntuario(petId: string) {
    navigate(`/vet/pacientes/${petId}/consultas`);
  }

  const primeiroDiaDaSemana = new Date(ano, mes, 1).getDay();
  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const totalQuadrados = Math.ceil((primeiroDiaDaSemana + diasNoMes) / 7) * 7;

  const dias: Date[] = [];
  for (let i = 0; i < totalQuadrados; i++) {
    dias.push(new Date(ano, mes, 1 - primeiroDiaDaSemana + i));
  }

  const petDoFormulario = paciente(pacienteEscolhido);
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
                Consultas agendadas dos seus pacientes.
              </p>
            </div>
          </div>

          <button
            type="button"
            className={`${calendario.btnPrimary} ${styles.btnVet}`}
            onClick={abrirRegistro}
          >
            <Plus size={20} />
            Registrar consulta
          </button>
        </header>

        {erro && (
          <p className={calendario.erro}>
            Não foi possível carregar a agenda. Confira se o backend está rodando.
          </p>
        )}

        {pedidosPendentes > 0 && (
          <p className={styles.aviso}>
            {pedidosPendentes === 1
              ? "1 consulta solicitada por tutor está aguardando."
              : `${pedidosPendentes} consultas solicitadas por tutores estão aguardando.`}
          </p>
        )}

        <section className={calendario.calendarCard}>
          <div className={calendario.calendarToolbar}>
            <div className={calendario.monthNav}>
              <button
                type="button"
                className={calendario.navBtn}
                onClick={mesAnterior}
                aria-label="Mês anterior"
              >
                <ChevronLeft size={20} />
              </button>
              <h2 className={calendario.monthTitle}>
                {nomesMeses[mes]} {ano}
              </h2>
              <button
                type="button"
                className={calendario.navBtn}
                onClick={proximoMes}
                aria-label="Próximo mês"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <label className={styles.filtro}>
              <input
                type="checkbox"
                checked={mostrarRotina}
                onChange={(e) => setMostrarRotina(e.target.checked)}
              />
              Mostrar rotina dos pacientes
            </label>
          </div>

          <div className={styles.legenda} aria-label="Legenda">
            <span><i className={styles.chipSolicitada} /> Solicitada</span>
            <span><i className={styles.chipConfirmada} /> Confirmada</span>
            <span><i className={styles.chipRealizada} /> Realizada</span>
            <span><i className={styles.chipCancelada} /> Cancelada / faltou</span>
            {mostrarRotina && <span><i className={styles.chipRotina} /> Rotina do tutor</span>}
          </div>

          <div className={calendario.weekdays}>
            {diasSemana.map((nome) => (
              <div key={nome} className={calendario.weekday}>
                {nome}
              </div>
            ))}
          </div>

          <div className={calendario.daysGrid}>
            {dias.map((dia) => {
              const data = formatarData(dia);
              const foraDoMes = dia.getMonth() !== mes;
              const itensDoDia = itens
                .filter((item) => item.data === data)
                .sort((a, b) => a.ordem.localeCompare(b.ordem));

              let classe = calendario.dayCell;
              if (foraDoMes) classe += " " + calendario.outsideMonth;
              if (data === textoDeHoje) classe += " " + calendario.today + " " + styles.todayVet;

              return (
                <div key={data} className={classe}>
                  <span className={calendario.dayNumber}>{dia.getDate()}</span>

                  {itensDoDia.map((item) =>
                    item.origem === "consulta" ? (
                      <div
                        key={item.chave}
                        className={`${calendario.eventChip} ${corDoStatus[item.consulta.status] ?? styles.chipConfirmada}`}
                        onClick={() => setConsultaAberta(item.consulta)}
                      >
                        <Stethoscope size={12} />
                        <span className={calendario.eventText}>{item.titulo}</span>
                      </div>
                    ) : (
                      <div
                        key={item.chave}
                        className={`${calendario.eventChip} ${styles.chipRotina}`}
                        onClick={() => setRotinaAberta(item.rotina)}
                      >
                        <PawPrint size={12} />
                        <span className={calendario.eventText}>{item.titulo}</span>
                      </div>
                    )
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Detalhes da consulta */}
      <Modal
        isOpen={consultaAberta !== null}
        onClose={() => setConsultaAberta(null)}
        title="Detalhes da consulta"
        size="sm"
        footer={
          consultaAberta && (
            <div className={styles.botoes}>
              <button
                type="button"
                className={styles.btnSecundario}
                onClick={() => setConsultaAberta(null)}
              >
                Fechar
              </button>
              <button
                type="button"
                className={styles.btnPrincipal}
                onClick={() => abrirProntuario(consultaAberta.pet_id)}
              >
                Abrir prontuário
              </button>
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

      {/* Passo 1 do registro: escolher o paciente */}
      <Modal
        isOpen={escolhendoPaciente}
        onClose={() => setEscolhendoPaciente(false)}
        title="Registrar consulta"
        size="sm"
        footer={
          <div className={styles.botoes}>
            <button
              type="button"
              className={styles.btnSecundario}
              onClick={() => setEscolhendoPaciente(false)}
            >
              Cancelar
            </button>
            <button
              type="button"
              className={styles.btnPrincipal}
              onClick={continuarRegistro}
              disabled={!pacienteEscolhido}
            >
              Continuar
            </button>
          </div>
        }
      >
        {pacientes.length === 0 ? (
          <p className={styles.nota}>
            Você ainda não tem pacientes. Peça ao tutor o código de compartilhamento.
          </p>
        ) : (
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
        )}
      </Modal>

      {/* Passo 2: o mesmo formulário completo do prontuário */}
      {petDoFormulario && (
        <ConsultaFormModal
          isOpen={formularioAberto}
          onClose={() => setFormularioAberto(false)}
          onCreated={(_consulta, abrirTratamento) => {
            setVersao((v) => v + 1);
            if (abrirTratamento) {
              navigate(`/vet/pacientes/${petDoFormulario.id}/tratamentos`);
            }
          }}
          petId={petDoFormulario.id}
          petName={petDoFormulario.nome}
          isVet={true}
          userId={user?.id}
        />
      )}
    </VetLayout>
  );
}
