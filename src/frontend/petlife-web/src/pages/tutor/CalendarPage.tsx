import { useEffect, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  PawPrint,
  Plus,
  Stethoscope,
} from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import TutorLayout from "../../components/layout/TutorLayout";
import NewEventModal, {
  type EventoParaEditar,
} from "../../components/tutor/NewEventModal";
import {
  buscarEventosDoUsuario,
  buscarPetsDoTutor,
  type EventoRotina,
} from "../../services/eventoRotinaService";
import { fetchConsultasByPet } from "../../services/consultaService";
import {
  buscarVeterinariosDosPets,
  type VeterinariosPorPet,
} from "../../services/agendaService";
import type { Consulta, Pet } from "../../types";
import styles from "./CalendarPage.module.css";

// Página da Agenda do tutor: mostra os agendamentos de rotina
// (vacina, vermífugo, tosa...) e as consultas dos pets no mesmo lugar.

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

type ItemDaAgenda =
  | {
      chave: string;
      data: string;
      titulo: string;
      tipo: string;
      origem: "rotina";
      original: EventoRotina;
    }
  | {
      chave: string;
      data: string;
      titulo: string;
      tipo: string;
      origem: "consulta";
      consulta: Consulta;
    };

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

function corDoItem(tipo: string) {
  const t = tipo.toLowerCase();
  if (t === "vacina") return styles.eventVacina;
  if (t === "vermifugo") return styles.eventVermifugo;
  if (t === "antipulgas") return styles.eventAntipulgas;
  return styles.eventConsulta;
}

// A consulta guarda a data ("2026-11-03") e a hora ("14:30") separadas e já
// no horário local, então basta pegar a parte da data — sem conversão de fuso.
function dataDaConsulta(consulta: Consulta) {
  return (consulta.data ?? "").split("T")[0];
}

export default function CalendarPage() {
  const { user } = useAuth();
  const hoje = new Date();
  const [mes, setMes] = useState(hoje.getMonth());
  const [ano, setAno] = useState(hoje.getFullYear());
  const [itens, setItens] = useState<ItemDaAgenda[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [veterinarios, setVeterinarios] = useState<VeterinariosPorPet>({});
  const [erro, setErro] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [eventoEditando, setEventoEditando] = useState<EventoParaEditar | undefined>(undefined);
  const [consultaEditando, setConsultaEditando] = useState<Consulta | undefined>(undefined);
  const [versao, setVersao] = useState(0);

  useEffect(() => {
    if (!user?.id) return;

    async function carregar(userId: string) {
      const [resEventos, resPets, resVets] = await Promise.allSettled([
        buscarEventosDoUsuario(userId),
        buscarPetsDoTutor(),
        buscarVeterinariosDosPets(),
      ]);

      // Se não der para saber os veterinários, a Agenda continua funcionando.
      setVeterinarios(resVets.status === "fulfilled" ? resVets.value : {});

      if (resEventos.status !== "fulfilled") {
        setErro(true);
        return;
      }

      const listaPets = resPets.status === "fulfilled" ? resPets.value : [];
      setPets(listaPets);

      // Consultas de cada pet (as mesmas que aparecem no prontuário).
      const resConsultas = await Promise.allSettled(
        listaPets.map((pet) => fetchConsultasByPet(pet.id))
      );
      const consultas = resConsultas.flatMap((r) =>
        r.status === "fulfilled" ? r.value : []
      );

      const nomeDoPet = (id: string) =>
        listaPets.find((p) => p.id === id)?.nome;

      const daRotina: ItemDaAgenda[] = resEventos.value.map((e: EventoRotina) => {
        const nomeTipo = nomesTipos[e.tipo.toLowerCase()] ?? e.tipo;
        const pet = nomeDoPet(e.petId);
        return {
          chave: "rotina-" + e.id,
          data: formatarData(lerDataHora(e.dataHora)),
          titulo: pet ? nomeTipo + " " + pet : nomeTipo,
          tipo: e.tipo,
          origem: "rotina",
          original: e,
        };
      });

      const dasConsultas: ItemDaAgenda[] = consultas.map((c) => {
        const pet = nomeDoPet(c.pet_id);
        return {
          chave: "consulta-" + c.id,
          data: dataDaConsulta(c),
          titulo: pet ? "Consulta " + pet : "Consulta",
          tipo: "consulta",
          origem: "consulta",
          consulta: c,
        };
      });

      setItens([...daRotina, ...dasConsultas]);
      setErro(false);
    }

    carregar(user.id).catch(() => setErro(true));
  }, [user?.id, versao]);

  function abrirNovo() {
    setEventoEditando(undefined);
    setConsultaEditando(undefined);
    setModalAberto(true);
  }

  function abrirItem(item: ItemDaAgenda) {
    if (item.origem === "consulta") {
      setEventoEditando(undefined);
      setConsultaEditando(item.consulta);
      setModalAberto(true);
      return;
    }

    const o = item.original;
    const quando = lerDataHora(o.dataHora);

    setConsultaEditando(undefined);
    setEventoEditando({
      id: o.id,
      petId: o.petId,
      tipo: o.tipo,
      data: formatarData(quando),
      hora: formatarHora(quando),
      observacoes: o.observacoes ?? "",
      status: o.status ?? "agendado",
    });
    setModalAberto(true);
  }

  function fecharModal() {
    setModalAberto(false);
    setEventoEditando(undefined);
    setConsultaEditando(undefined);
  }

  function depoisDeSalvar() {
    fecharModal();
    setVersao(versao + 1);
  }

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

  const primeiroDiaDaSemana = new Date(ano, mes, 1).getDay();
  const diasNoMes = new Date(ano, mes + 1, 0).getDate();
  const totalQuadrados = Math.ceil((primeiroDiaDaSemana + diasNoMes) / 7) * 7;

  const dias: Date[] = [];
  for (let i = 0; i < totalQuadrados; i++) {
    dias.push(new Date(ano, mes, 1 - primeiroDiaDaSemana + i));
  }

  return (
    <TutorLayout>
      <div className={styles.pageContainer}>
        <header className={styles.topHeader}>
          <div className={styles.titleGroup}>
            <div className={styles.iconCircle}>
              <CalendarDays size={28} />
            </div>
            <div>
              <h1 className={styles.title}>Agenda</h1>
              <p className={styles.subtitle}>
                Acompanhe os agendamentos e as consultas dos seus pets.
              </p>
            </div>
          </div>

          <button
            type="button"
            className={styles.btnPrimary}
            onClick={abrirNovo}
          >
            <Plus size={20} />
            Novo agendamento
          </button>
        </header>

        {erro && (
          <p className={styles.erro}>
            Não foi possível carregar a agenda. Confira se o backend está rodando.
          </p>
        )}

        <section className={styles.calendarCard}>
          <div className={styles.calendarToolbar}>
            <div className={styles.monthNav}>
              <button
                type="button"
                className={styles.navBtn}
                onClick={mesAnterior}
                aria-label="Mês anterior"
              >
                <ChevronLeft size={20} />
              </button>
              <h2 className={styles.monthTitle}>
                {nomesMeses[mes]} {ano}
              </h2>
              <button
                type="button"
                className={styles.navBtn}
                onClick={proximoMes}
                aria-label="Próximo mês"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className={styles.viewToggle}>
              <button type="button" className={`${styles.viewBtn} ${styles.viewBtnActive}`}>
                Mês
              </button>
              <button type="button" className={styles.viewBtn} disabled>
                Semana
              </button>
              <button type="button" className={styles.viewBtn} disabled>
                Dia
              </button>
            </div>
          </div>

          <div className={styles.weekdays}>
            {diasSemana.map((nome) => (
              <div key={nome} className={styles.weekday}>
                {nome}
              </div>
            ))}
          </div>

          <div className={styles.daysGrid}>
            {dias.map((dia) => {
              const data = formatarData(dia);
              const ehHoje = data === formatarData(hoje);
              const foraDoMes = dia.getMonth() !== mes;
              const itensDoDia = itens.filter((item) => item.data === data);

              let classe = styles.dayCell;
              if (foraDoMes) classe += " " + styles.outsideMonth;
              if (ehHoje) classe += " " + styles.today;

              return (
                <div key={data} className={classe}>
                  <span className={styles.dayNumber}>{dia.getDate()}</span>

                  {itensDoDia.map((item) => (
                    <div
                      key={item.chave}
                      className={`${styles.eventChip} ${corDoItem(item.tipo)}`}
                      onClick={() => abrirItem(item)}
                    >
                      {item.origem === "consulta" ? (
                        <Stethoscope size={12} />
                      ) : (
                        <PawPrint size={12} />
                      )}
                      <span className={styles.eventText}>{item.titulo}</span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {modalAberto && (
        <NewEventModal
          pets={pets}
          evento={eventoEditando}
          consulta={consultaEditando}
          veterinarios={veterinarios}
          aoFechar={fecharModal}
          aoSalvar={depoisDeSalvar}
        />
      )}
    </TutorLayout>
  );
}
