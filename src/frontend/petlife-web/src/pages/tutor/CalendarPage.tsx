import { useEffect, useState } from "react";
import { CalendarDays, PawPrint, Plus, Stethoscope, Syringe } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import TutorLayout from "../../components/layout/TutorLayout";
import NewEventModal, {
  type EventoParaEditar,
} from "../../components/tutor/NewEventModal";
import AgendaGrade, {
  formatarData,
  type ItemDaGrade,
} from "../../components/agenda/AgendaGrade";
import {
  buscarEventosDoUsuario,
  buscarPetsDoTutor,
  type EventoRotina,
} from "../../services/eventoRotinaService";
import { fetchConsultasByPet } from "../../services/consultaService";
import { fetchVaccinesByPet } from "../../services/vaccineService";
import {
  buscarVeterinariosDosPets,
  type VacinaComHora,
  type VeterinariosPorPet,
} from "../../services/agendaService";
import type { Consulta, Pet, Vaccine } from "../../types";
import styles from "./CalendarPage.module.css";

// Página da Agenda do tutor: mostra os agendamentos de rotina
// (vermífugo, tosa...), as consultas e as vacinas dos pets no mesmo lugar,
// nas visões Mês, Semana e Dia. Consultas e vacinas são as mesmas do prontuário.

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
      hora: string;
      titulo: string;
      tipo: string;
      origem: "rotina";
      original: EventoRotina;
    }
  | {
      chave: string;
      data: string;
      hora: string;
      titulo: string;
      tipo: string;
      origem: "consulta";
      consulta: Consulta;
    }
  | {
      chave: string;
      data: string;
      hora: string;
      titulo: string;
      tipo: string;
      origem: "vacina";
      vacina: Vaccine;
    };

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
  if (t === "tosa") return styles.eventTosa;
  return styles.eventConsulta;
}

// Agendamento cancelado (consulta ou rotina) fica apagado e riscado na grade.
function classeDoItem(item: ItemDaAgenda) {
  const cancelado =
    (item.origem === "consulta" &&
      (item.consulta.status === "CANCELADA" || item.consulta.status === "NAO_COMPARECEU")) ||
    (item.origem === "rotina" && item.original.status === "cancelado") ||
    (item.origem === "vacina" && item.vacina.status === "EXPIRADA");
  return corDoItem(item.tipo) + (cancelado ? " " + styles.eventCancelado : "");
}

const legenda = [
  { classe: styles.eventConsulta, nome: "Consulta" },
  { classe: styles.eventVacina, nome: "Vacina" },
  { classe: styles.eventVermifugo, nome: "Vermífugo" },
  { classe: styles.eventAntipulgas, nome: "Antipulgas" },
  { classe: styles.eventTosa, nome: "Tosa" },
];

// A consulta guarda a data ("2026-11-03") e a hora ("14:30") separadas e já
// no horário local, então basta pegar a parte da data — sem conversão de fuso.
function dataDaConsulta(consulta: Consulta) {
  return (consulta.data ?? "").split("T")[0];
}

// Vacinas também guardam só a data ("2026-11-03"), sem hora.
function soData(texto?: string | null) {
  return (texto ?? "").split("T")[0];
}

// Vacina agendada (ainda não aplicada) aparece no dia agendado.
function dataDaVacina(vacina: Vaccine) {
  const agendada = vacina.status && vacina.status !== "APLICADA";
  return soData((agendada ? vacina.data_agendada : null) ?? vacina.data_aplicacao);
}

export default function CalendarPage() {
  const { user } = useAuth();
  const [itens, setItens] = useState<ItemDaAgenda[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [veterinarios, setVeterinarios] = useState<VeterinariosPorPet>({});
  const [erro, setErro] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [eventoEditando, setEventoEditando] = useState<EventoParaEditar | undefined>(undefined);
  const [consultaEditando, setConsultaEditando] = useState<Consulta | undefined>(undefined);
  const [vacinaEditando, setVacinaEditando] = useState<Vaccine | undefined>(undefined);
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

      // Consultas e vacinas de cada pet (as mesmas que aparecem no prontuário).
      const [resConsultas, resVacinas] = await Promise.all([
        Promise.allSettled(listaPets.map((pet) => fetchConsultasByPet(pet.id))),
        Promise.allSettled(listaPets.map((pet) => fetchVaccinesByPet(pet.id))),
      ]);
      const consultas = resConsultas.flatMap((r) =>
        r.status === "fulfilled" ? r.value : []
      );
      const vacinas = resVacinas.flatMap((r) =>
        r.status === "fulfilled" ? r.value : []
      );

      const nomeDoPet = (id: string) =>
        listaPets.find((p) => p.id === id)?.nome;

      const daRotina: ItemDaAgenda[] = resEventos.value.map((e: EventoRotina) => {
        const nomeTipo = nomesTipos[e.tipo.toLowerCase()] ?? e.tipo;
        const pet = nomeDoPet(e.petId);
        const quando = lerDataHora(e.dataHora);
        return {
          chave: "rotina-" + e.id,
          data: formatarData(quando),
          hora: formatarHora(quando),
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
          hora: c.hora ?? "",
          titulo: pet ? "Consulta " + pet : "Consulta",
          tipo: "consulta",
          origem: "consulta",
          consulta: c,
        };
      });

      // Cada vacina aparece no dia da aplicação e, se tiver, no dia do reforço.
      const dasVacinas: ItemDaAgenda[] = vacinas.flatMap((v) => {
        const pet = nomeDoPet(v.pet_id);
        const comPet = (texto: string) => (pet ? texto + " " + pet : texto);
        const lista: ItemDaAgenda[] = [
          {
            chave: "vacina-" + v.id,
            data: dataDaVacina(v),
            hora: (v as VacinaComHora).hora ?? "",
            titulo: comPet("Vacina " + v.tipo),
            tipo: "vacina",
            origem: "vacina",
            vacina: v,
          },
        ];
        if (v.data_proxima_dose) {
          lista.push({
            chave: "reforco-" + v.id,
            data: soData(v.data_proxima_dose),
            hora: "",
            titulo: comPet("Reforço " + v.tipo),
            tipo: "vacina",
            origem: "vacina",
            vacina: v,
          });
        }
        return lista;
      });

      setItens([...daRotina, ...dasConsultas, ...dasVacinas]);
      setErro(false);
    }

    carregar(user.id)
      .catch(() => setErro(true))
      .finally(() => setCarregando(false));
  }, [user?.id, versao]);

  function abrirNovo() {
    setEventoEditando(undefined);
    setConsultaEditando(undefined);
    setVacinaEditando(undefined);
    setModalAberto(true);
  }

  function abrirItem(item: ItemDaAgenda) {
    if (item.origem === "vacina") {
      setEventoEditando(undefined);
      setConsultaEditando(undefined);
      setVacinaEditando(item.vacina);
      setModalAberto(true);
      return;
    }

    if (item.origem === "consulta") {
      setEventoEditando(undefined);
      setVacinaEditando(undefined);
      setConsultaEditando(item.consulta);
      setModalAberto(true);
      return;
    }

    const o = item.original;
    const quando = lerDataHora(o.dataHora);

    setConsultaEditando(undefined);
    setVacinaEditando(undefined);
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
    setVacinaEditando(undefined);
  }

  function depoisDeSalvar() {
    fecharModal();
    setVersao(versao + 1);
  }

  const itensDaGrade: ItemDaGrade[] = itens.map((item) => ({
    chave: item.chave,
    data: item.data,
    hora: item.hora,
    titulo: item.titulo,
    classeCor: classeDoItem(item),
    icone:
      item.origem === "consulta" ? (
        <Stethoscope size={12} />
      ) : item.origem === "vacina" ? (
        <Syringe size={12} />
      ) : (
        <PawPrint size={12} />
      ),
    aoClicar: () => abrirItem(item),
  }));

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
                Acompanhe os agendamentos, as consultas e as vacinas dos seus pets.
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
            Não foi possível carregar a agenda. Tente novamente em instantes.
          </p>
        )}

        {carregando && <p className={styles.carregando}>Carregando agenda...</p>}

        <AgendaGrade
          itens={itensDaGrade}
          abaixoDaBarra={
            <div className={styles.legenda} aria-label="Legenda">
              {legenda.map((l) => (
                <span key={l.nome}>
                  <i className={l.classe} /> {l.nome}
                </span>
              ))}
              <span>
                <i className={`${styles.eventConsulta} ${styles.eventCancelado}`} /> Cancelado
              </span>
            </div>
          }
        />
      </div>

      {modalAberto && (
        <NewEventModal
          pets={pets}
          evento={eventoEditando}
          consulta={consultaEditando}
          vacina={vacinaEditando}
          veterinarios={veterinarios}
          aoFechar={fecharModal}
          aoSalvar={depoisDeSalvar}
        />
      )}
    </TutorLayout>
  );
}
