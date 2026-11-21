// Agenda do veterinário no app (arquivo da Lara), com as mesmas rotas e regras
// da Agenda do vet na web (VetAgendaPage + vetAgendaService):
// - consultas e vacinas dos pacientes compartilhados com o vet;
// - pedidos dos tutores: o vet confirma ou recusa (o tutor é avisado pelo backend);
// - rotina dos pacientes: só para ver;
// - agendamento feito pelo vet: já nasce confirmado.

import api from "@/lib/api";
import { lerDataHora, nomeDoTipo, type EventoRotina } from "@/lib/agendaApi";
import {
  STATUS_CONSULTA_LABEL,
  buscarConsultasDoPet,
  buscarVacinasDoPet,
  dataDaVacina,
  hojeIso,
  vacinaExpirada,
  type Consulta,
  type Vacina,
} from "@/lib/agendaSaudeApi";
import { Colors } from "@/constants/theme";

export type PacienteDoVet = {
  id: string;
  nome: string;
  especie?: string;
  tutor_id?: string | null;
  tutor_nome?: string | null;
};

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

// ---------- Cores (iguais às da Agenda do vet na web) ----------

export const CORES_VET = {
  solicitada: Colors.orangeMedium,
  confirmada: Colors.blueMedium,
  realizada: Colors.greenMedium,
  naoCompareceu: Colors.textLight,
  vacina: "#7c5cbf",
  rotina: "#8b95a7",
};

/** Legenda da Agenda do vet (mesma ordem da web). */
export const LEGENDA_VET = [
  { nome: "Solicitada", cor: CORES_VET.solicitada },
  { nome: "Confirmada", cor: CORES_VET.confirmada },
  { nome: "Realizada", cor: CORES_VET.realizada },
  { nome: "Não compareceu", cor: CORES_VET.naoCompareceu },
  { nome: "Vacina", cor: CORES_VET.vacina },
];

const COR_DA_CONSULTA: Record<string, string> = {
  SOLICITADA: CORES_VET.solicitada,
  CONFIRMADA: CORES_VET.confirmada,
  REALIZADA: CORES_VET.realizada,
  NAO_COMPARECEU: CORES_VET.naoCompareceu,
};

// ---------- Chamadas ----------

/** Pacientes (pets) que os tutores compartilharam com o vet logado. */
export async function buscarPacientesDoVet(): Promise<PacienteDoVet[]> {
  const r = await api.get<PacienteDoVet[]>("/api/pets/shared");
  return asArray<PacienteDoVet>(r.data);
}

/** Rotina (tosa, vermífugo...) que o tutor criou para um pet. */
export async function buscarRotinaDoPet(petId: string): Promise<EventoRotina[]> {
  const r = await api.get<EventoRotina[]>(`/api/EventosRotina/pet/${encodeURIComponent(petId)}`);
  return asArray<EventoRotina>(r.data);
}

/** Consultas e vacinas de todos os pacientes. Um paciente com erro não derruba a agenda. */
export async function buscarConsultasEVacinas(
  pacientes: PacienteDoVet[],
): Promise<{ consultas: Consulta[]; vacinas: Vacina[] }> {
  const [resConsultas, resVacinas] = await Promise.all([
    Promise.allSettled(pacientes.map((p) => buscarConsultasDoPet(p.id))),
    Promise.allSettled(pacientes.map((p) => buscarVacinasDoPet(p.id))),
  ]);
  return {
    consultas: resConsultas.flatMap((r) => (r.status === "fulfilled" ? r.value : [])),
    vacinas: resVacinas.flatMap((r) => (r.status === "fulfilled" ? r.value : [])),
  };
}

/** Rotina de todos os pacientes (só quando o vet liga "Mostrar rotina"). */
export async function buscarRotinaDosPacientes(pacientes: PacienteDoVet[]): Promise<EventoRotina[]> {
  const respostas = await Promise.allSettled(pacientes.map((p) => buscarRotinaDoPet(p.id)));
  return respostas.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}

/** O vet confirma ou recusa o pedido de consulta do tutor (o tutor é avisado). */
export async function responderPedidoDeConsulta(
  consultaId: string,
  status: "CONFIRMADA" | "CANCELADA",
  vetId: string,
): Promise<void> {
  await api.put(`/api/consultas/${encodeURIComponent(consultaId)}`, {
    status,
    solicitante_id: vetId,
  });
}

/** O vet confirma a vacina que o tutor agendou com ele. */
export async function confirmarVacinaAgendada(vacinaId: string): Promise<void> {
  await api.post(`/api/vaccines/${encodeURIComponent(vacinaId)}/confirmar`);
}

/** Consulta marcada pelo próprio vet: já fica confirmada (igual à web). */
export async function criarConsultaDoVet(dados: {
  paciente: PacienteDoVet;
  vetId: string;
  data: string; // "2026-11-20"
  hora: string; // "14:30"
}): Promise<void> {
  await api.post("/api/consultas", {
    pet_id: dados.paciente.id,
    tutor_id: dados.paciente.tutor_id ?? null,
    veterinario_id: dados.vetId,
    autor_id: dados.vetId,
    origem_registro: "VETERINARIO",
    tipo_atendimento: "Rotina",
    data: dados.data,
    hora: dados.hora,
    status: "CONFIRMADA",
  });
}

/**
 * Vacina marcada pelo vet (igual à web): se a data e a hora ainda não chegaram,
 * fica agendada e já confirmada; se já passaram, fica como aplicada.
 */
export async function criarVacinaDoVet(dados: {
  paciente: PacienteDoVet;
  vetId: string;
  tipo: string;
  data: string; // "2026-11-20"
  hora: string; // "14:30"
}): Promise<void> {
  const aindaVai = new Date(`${dados.data}T${dados.hora}:00`).getTime() > Date.now();
  await api.post("/api/vaccines", {
    pet_id: dados.paciente.id,
    veterinario_id: dados.vetId,
    tipo: dados.tipo.trim(),
    data_aplicacao: dados.data,
    hora: dados.hora,
    status: aindaVai ? "CONFIRMADA" : "APLICADA",
    data_agendada: aindaVai ? dados.data : null,
    situacao: aindaVai ? "Agendada" : "Concluída",
    origem_registro: "VETERINARIO",
    alerta_reforco: true,
  });
}

// ---------- Itens da agenda ----------

export type ItemAgendaVet = {
  chave: string;
  origem: "consulta" | "vacina" | "rotina";
  titulo: string;
  petNome: string;
  tutorNome: string;
  quando: Date;
  temHora: boolean;
  selo: string;
  cor: string;
  apagado: boolean;
  /** Pedido do tutor com este vet, esperando resposta. */
  podeResponder: boolean;
  consulta?: Consulta;
  vacina?: Vacina;
};

/** Junta "2026-11-20" e "14:30" num Date local. */
function dataLocal(iso: string, hora?: string | null): Date {
  const [ano, mes, dia] = iso.split("-").map(Number);
  const [h, m] = (hora ?? "").split(":").map(Number);
  return new Date(ano, (mes || 1) - 1, dia || 1, h || 0, m || 0);
}

function soData(texto?: string | null) {
  return (texto ?? "").split("T")[0];
}

export function montarAgendaDoVet(
  pacientes: PacienteDoVet[],
  consultas: Consulta[],
  vacinas: Vacina[],
  rotina: EventoRotina[],
  vetId: string | null,
): ItemAgendaVet[] {
  const paciente = (petId?: string | null) => pacientes.find((p) => p.id === petId);
  const nome = (petId?: string | null) => paciente(petId)?.nome ?? "Paciente";
  const tutor = (petId?: string | null) => paciente(petId)?.tutor_nome ?? "";

  // Consultas canceladas (inclusive pedidos recusados) saem da agenda do vet, como na web.
  const dasConsultas = consultas
    .filter((c) => c.status !== "CANCELADA")
    .map(
      (c): ItemAgendaVet => ({
        chave: "consulta-" + c.id,
        origem: "consulta",
        titulo: c.tipo_atendimento ? `Consulta • ${c.tipo_atendimento}` : "Consulta",
        petNome: nome(c.pet_id),
        tutorNome: tutor(c.pet_id),
        quando: dataLocal(soData(c.data), c.hora),
        temHora: !!c.hora,
        selo: STATUS_CONSULTA_LABEL[c.status] ?? c.status,
        cor: COR_DA_CONSULTA[c.status] ?? CORES_VET.confirmada,
        apagado: c.status === "NAO_COMPARECEU",
        podeResponder:
          c.status === "SOLICITADA" && c.origem_registro === "TUTOR" && !!vetId && c.veterinario_id === vetId,
        consulta: c,
      }),
    );

  // Vacina agendada pelo tutor aparece como Solicitada; o reforço aparece no dia dele.
  const dasVacinas = vacinas.flatMap((v): ItemAgendaVet[] => {
    const expirada = v.status === "EXPIRADA" || vacinaExpirada(v);
    const pedido = v.status === "AGENDADA" && !expirada;
    const lista: ItemAgendaVet[] = [
      {
        chave: "vacina-" + v.id,
        origem: "vacina",
        titulo: `Vacina ${v.tipo}`,
        petNome: nome(v.pet_id),
        tutorNome: tutor(v.pet_id),
        quando: dataLocal(dataDaVacina(v), v.hora),
        temHora: !!v.hora,
        selo: expirada ? "Expirada" : pedido ? "Solicitada" : v.status === "CONFIRMADA" ? "Confirmada" : "Aplicada",
        cor: expirada ? CORES_VET.naoCompareceu : pedido ? CORES_VET.solicitada : CORES_VET.vacina,
        apagado: expirada,
        podeResponder: pedido && !!vetId && v.veterinario_id === vetId,
        vacina: v,
      },
    ];
    if (v.data_proxima_dose) {
      lista.push({
        chave: "reforco-" + v.id,
        origem: "vacina",
        titulo: `Reforço ${v.tipo}`,
        petNome: nome(v.pet_id),
        tutorNome: tutor(v.pet_id),
        quando: dataLocal(soData(v.data_proxima_dose)),
        temHora: false,
        selo: "Reforço",
        cor: CORES_VET.vacina,
        apagado: false,
        podeResponder: false,
        vacina: v,
      });
    }
    return lista;
  });

  // Rotina do tutor: só para ver.
  const daRotina = rotina.map(
    (e): ItemAgendaVet => ({
      chave: "rotina-" + e.id,
      origem: "rotina",
      titulo: nomeDoTipo(e.tipo),
      petNome: nome(e.petId),
      tutorNome: tutor(e.petId),
      quando: lerDataHora(e.dataHora),
      temHora: true,
      selo: "Rotina do tutor",
      cor: CORES_VET.rotina,
      apagado: e.status === "cancelado",
      podeResponder: false,
    }),
  );

  return [...dasConsultas, ...dasVacinas, ...daRotina].sort(
    (a, b) => a.quando.getTime() - b.quando.getTime(),
  );
}

/** Pedidos de tutores (consulta ou vacina) de hoje em diante, esperando o vet. */
export function contarPedidosPendentes(itens: ItemAgendaVet[]): number {
  const hoje = hojeIso();
  return itens.filter((i) => {
    if (!i.podeResponder) return false;
    const d = i.quando;
    const dia = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return dia >= hoje;
  }).length;
}
