import { useEffect, useState } from "react";
import { CalendarDays, PawPrint, Plus, Stethoscope } from "lucide-react";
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
import {
  buscarVeterinariosDosPets,
  type VeterinariosPorPet,
} from "../../services/agendaService";
import type { Consulta, Pet } from "../../types";
import styles from "./CalendarPage.module.css";

// Página da Agenda do tutor: mostra os agendamentos de rotina
// (vacina, vermífugo, tosa...) e as consultas dos pets no mesmo lugar,
// nas visões Mês, Semana e Dia.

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
  return styles.eventConsulta;
}

// A consulta guarda a data ("2026-11-03") e a hora ("14:30") separadas e já
// no horário local, então basta pegar a parte da data — sem conversão de fuso.
function dataDaConsulta(consulta: Consulta) {
  return (consulta.data ?? "").split("T")[0];
}

export default function CalendarPage() {
  const { user } = useAuth();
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

  const itensDaGrade: ItemDaGrade[] = itens.map((item) => ({
    chave: item.chave,
    data: item.data,
    hora: item.hora,
    titulo: item.titulo,
    classeCor: corDoItem(item.tipo),
    icone:
      item.origem === "consulta" ? <Stethoscope size={12} /> : <PawPrint size={12} />,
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

        <AgendaGrade itens={itensDaGrade} />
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
