// Consultas e vacinas na Agenda do app — as mesmas do prontuário e da Agenda da web.
// Usa a API .NET do PetLife (mesmo banco). Rotas: /api/consultas, /api/vaccines,
// /api/shares/getshares e /api/users/vets. O token vai automático pelo lib/api.ts.
//
// Arquivo da Lara (agenda mobile). As regras seguem a Agenda da web
// (NewEventModal / CalendarPage). Não usa nem altera os serviços de vacina de outras pessoas.

import { Colors } from "@/constants/theme";
import api from "@/lib/api";
import { lerDataHora, tituloDoEvento, type EventoRotina } from "@/lib/agendaApi";

// ---------- Tipos (iguais aos da web) ----------

export type StatusConsulta =
  | "SOLICITADA"
  | "CONFIRMADA"
  | "CANCELADA"
  | "REALIZADA"
  | "NAO_COMPARECEU";

export type StatusVacina = "AGENDADA" | "CONFIRMADA" | "APLICADA" | "EXPIRADA";

export type OrigemRegistro = "TUTOR" | "VETERINARIO";

export type Consulta = {
  id: string;
  pet_id: string;
  tutor_id?: string | null;
  veterinario_id?: string | null;
  clinica?: string | null;
  data: string; // "2026-11-20" (horário local, sem fuso)
  hora?: string | null; // "14:30"
  tipo_atendimento: string;
  motivo?: string | null;
  status: StatusConsulta;
  origem_registro: OrigemRegistro;
  autor_id: string;
  observacoes?: string | null;
  valor?: number | null;
};

export type Vacina = {
  id: string;
  pet_id: string;
  veterinario_id?: string | null;
  tipo: string; // nome da vacina (V10, Antirrábica...)
  data_aplicacao: string;
  data_agendada?: string | null;
  status?: StatusVacina;
  hora?: string | null;
  data_proxima_dose?: string | null;
  lote?: string | null;
  fabricante?: string | null;
  origem_registro: OrigemRegistro;
  alerta_reforco: boolean;
  observacoes?: string | null;
};

export type VeterinarioDoPet = { id: string; nome: string; crmv?: string | null };

/** petId -> veterinários com quem o pet foi compartilhado. */
export type VeterinariosPorPet = Record<string, VeterinarioDoPet[]>;

// ---------- Rótulos e listas ----------

export const STATUS_CONSULTA_LABEL: Record<StatusConsulta, string> = {
  SOLICITADA: "Solicitada",
  CONFIRMADA: "Confirmada",
  CANCELADA: "Cancelada",
  REALIZADA: "Realizada",
  NAO_COMPARECEU: "Não compareceu",
};

export const STATUS_VACINA_LABEL: Record<StatusVacina, string> = {
  AGENDADA: "Agendada",
  CONFIRMADA: "Confirmada",
  APLICADA: "Aplicada",
  EXPIRADA: "Expirada",
};

export const TIPOS_DE_CONSULTA = ["Rotina", "Retorno", "Emergência", "Acompanhamento"];

const TODOS_STATUS_CONSULTA: StatusConsulta[] = [
  "SOLICITADA",
  "CONFIRMADA",
  "REALIZADA",
  "CANCELADA",
  "NAO_COMPARECEU",
];

// ---------- Datas (texto "AAAA-MM-DD", horário local) ----------

function doisDigitos(n: number) {
  return String(n).padStart(2, "0");
}

export function dataIso(d: Date): string {
  return `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`;
}

export function hojeIso(): string {
  return dataIso(new Date());
}

/** Vacina nova na Agenda: só a partir de amanhã (igual à web). */
export function amanhaIso(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return dataIso(d);
}

/** "20/11/2026" -> "2026-11-20" */
export function brParaIso(dataBr: string): string {
  const [dia, mes, ano] = dataBr.split("/");
  return `${ano}-${mes}-${dia}`;
}

/** "2026-11-20T00:00:00" -> "20/11/2026" */
export function isoParaBr(texto?: string | null): string {
  const [ano, mes, dia] = (texto ?? "").split("T")[0].split("-");
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : "";
}

function soData(texto?: string | null) {
  return (texto ?? "").split("T")[0];
}

/** Junta "2026-11-20" e "14:30" num Date local (sem conversão de fuso). */
function dataLocal(iso: string, hora?: string | null): Date {
  const [ano, mes, dia] = iso.split("-").map(Number);
  const [h, m] = (hora ?? "").split(":").map(Number);
  return new Date(ano, (mes || 1) - 1, dia || 1, h || 0, m || 0);
}

/** Vacina agendada (ainda não aplicada) aparece no dia agendado. */
export function dataDaVacina(v: Vacina): string {
  const agendada = !!v.status && v.status !== "APLICADA";
  return soData((agendada ? v.data_agendada : null) ?? v.data_aplicacao);
}

export function vacinaEstaAgendada(v: Vacina): boolean {
  return (v.status ?? "APLICADA") !== "APLICADA";
}

// ---------- Regras (iguais às da Agenda da web) ----------

/**
 * Status que o tutor pode escolher na consulta. Com um vet do PetLife, quem confirma é ele:
 * pedido novo: Solicitada; Solicitada: só cancelar;
 * Confirmada: cancelar e, a partir do dia da consulta, Realizada ou Não compareceu.
 */
export function statusPermitidos(
  consulta: Consulta | null,
  comVetDoPetLife: boolean,
  dataEscolhidaIso: string,
): StatusConsulta[] {
  if (!comVetDoPetLife) return TODOS_STATUS_CONSULTA;
  if (!consulta) return ["SOLICITADA"];
  const atual = consulta.status;
  if (atual === "SOLICITADA") return ["SOLICITADA", "CANCELADA"];
  if (atual === "CONFIRMADA") {
    const lista: StatusConsulta[] = ["CONFIRMADA", "CANCELADA"];
    if (dataEscolhidaIso && dataEscolhidaIso <= hojeIso()) lista.push("REALIZADA", "NAO_COMPARECEU");
    return lista;
  }
  return [atual];
}

/** O backend só deixa o autor editar/apagar a consulta. */
export function consultaSomenteLeitura(c: Consulta, userId: string | null): boolean {
  return c.autor_id !== userId;
}

/** Vacina do veterinário ou ainda agendada: o tutor só vê. */
export function vacinaSomenteLeitura(v: Vacina): boolean {
  return v.origem_registro !== "TUTOR" || vacinaEstaAgendada(v);
}

export function podeApagarConsulta(c: Consulta, userId: string | null): boolean {
  return !consultaSomenteLeitura(c, userId) && c.status !== "REALIZADA";
}

/** Vacina do tutor: aplicada pode apagar; agendada só enquanto o vet não confirmou. */
export function podeApagarVacina(v: Vacina): boolean {
  if (v.origem_registro !== "TUTOR") return false;
  if (!vacinaEstaAgendada(v)) return true;
  return v.status !== "CONFIRMADA";
}

/** Vacina agendada que passou mais de um dia da data marcada. */
export function vacinaExpirada(v: Vacina): boolean {
  if (v.status !== "AGENDADA" && v.status !== "CONFIRMADA") return false;
  const base = soData(v.data_agendada);
  if (!base) return false;
  const limite = dataLocal(base);
  limite.setDate(limite.getDate() + 1);
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return hoje.getTime() > limite.getTime();
}

// ---------- Erros da API ----------

/** Mensagem legível do erro da API ({ Message: "..." }) ou o texto padrão. */
export function mensagemDeErro(err: unknown, padrao: string): string {
  const data = (err as { response?: { data?: unknown } })?.response?.data;
  if (typeof data === "string" && data.trim()) return data.trim();
  const msg =
    (data as { Message?: string; message?: string } | undefined)?.Message ??
    (data as { Message?: string; message?: string } | undefined)?.message;
  return msg?.trim() ? msg.replace(/\s*\(Parameter '.*?'\)\s*$/, "").trim() : padrao;
}

// ---------- Chamadas ----------

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export async function buscarConsultasDoPet(petId: string): Promise<Consulta[]> {
  const r = await api.get<Consulta[]>("/api/consultas", { params: { pet_id: petId } });
  return asArray<Consulta>(r.data);
}

export async function buscarConsulta(id: string): Promise<Consulta> {
  const r = await api.get<Consulta>(`/api/consultas/${encodeURIComponent(id)}`);
  return r.data;
}

export type ConsultaPayload = {
  clinica: string | null;
  data: string;
  hora: string | null;
  tipo_atendimento: string;
  motivo: string | null;
  observacoes: string | null;
  valor: number | null;
  status: StatusConsulta;
};

export async function criarConsulta(
  dados: ConsultaPayload & {
    pet_id: string;
    autor_id: string;
    tutor_id: string | null;
    veterinario_id: string | null;
  },
): Promise<Consulta> {
  const r = await api.post<Consulta>("/api/consultas", { ...dados, origem_registro: "TUTOR" });
  return r.data;
}

export async function atualizarConsulta(
  id: string,
  dados: ConsultaPayload & {
    // Texto vazio tira o veterinário da consulta; null não mudaria nada.
    veterinario_id: string;
    solicitante_id: string | null;
  },
): Promise<Consulta> {
  const r = await api.put<Consulta>(`/api/consultas/${encodeURIComponent(id)}`, dados);
  return r.data;
}

export async function apagarConsulta(id: string, solicitanteId: string | null): Promise<void> {
  await api.delete(`/api/consultas/${encodeURIComponent(id)}`, {
    params: solicitanteId ? { solicitante_id: solicitanteId } : undefined,
  });
}

export async function buscarVacinasDoPet(petId: string): Promise<Vacina[]> {
  const r = await api.get<Vacina[]>("/api/vaccines", { params: { pet_id: petId } });
  return asArray<Vacina>(r.data);
}

export async function buscarVacina(id: string): Promise<Vacina> {
  const r = await api.get<Vacina>(`/api/vaccines/${encodeURIComponent(id)}`);
  return r.data;
}

/**
 * Vacina nova na Agenda: fica AGENDADA para o futuro e o vet confirma (igual à web).
 * Ao criar, o backend não guarda o vet de um registro do tutor; por isso o vet
 * escolhido é salvo logo em seguida com um PUT.
 */
export async function agendarVacina(dados: {
  pet_id: string;
  tipo: string;
  data: string; // "2026-11-20"
  hora: string; // "14:30"
  veterinario_id: string | null;
  observacoes: string | null;
}): Promise<Vacina> {
  const r = await api.post<Vacina>("/api/vaccines", {
    pet_id: dados.pet_id,
    veterinario_id: null,
    tipo: dados.tipo,
    data_aplicacao: dados.data,
    data_agendada: dados.data,
    status: "AGENDADA",
    hora: dados.hora,
    origem_registro: "TUTOR",
    alerta_reforco: true,
    observacoes: dados.observacoes,
  });
  const criada = r.data;
  if (dados.veterinario_id && criada?.id) {
    await api.put(`/api/vaccines/${encodeURIComponent(criada.id)}`, {
      veterinario_id: dados.veterinario_id,
    });
  }
  return criada;
}

/** Edição de vacina já aplicada registrada pelo tutor (só os campos enviados mudam). */
export async function atualizarVacina(
  id: string,
  dados: {
    tipo: string;
    data_aplicacao: string;
    data_proxima_dose: string | null;
    lote: string | null;
    fabricante: string | null;
    observacoes: string | null;
  },
): Promise<Vacina> {
  const r = await api.put<Vacina>(`/api/vaccines/${encodeURIComponent(id)}`, dados);
  return r.data;
}

export async function apagarVacina(id: string): Promise<void> {
  await api.delete(`/api/vaccines/${encodeURIComponent(id)}`);
}

/** Veterinários com quem cada pet do tutor foi compartilhado. */
export async function buscarVeterinariosDosPets(): Promise<VeterinariosPorPet> {
  const [resShares, resVets] = await Promise.all([
    api.get<{ pet_id: string; vet_id: string }[]>("/api/shares/getshares"),
    api.get<{ id: string; name: string; crmv?: string | null }[]>("/api/users/vets"),
  ]);
  const vets = asArray<{ id: string; name: string; crmv?: string | null }>(resVets.data);
  const porPet: VeterinariosPorPet = {};
  for (const share of asArray<{ pet_id: string; vet_id: string }>(resShares.data)) {
    const vet = vets.find((v) => v.id === share.vet_id);
    if (!vet) continue;
    const lista = porPet[share.pet_id] ?? [];
    if (!lista.some((v) => v.id === vet.id)) lista.push({ id: vet.id, nome: vet.name, crmv: vet.crmv });
    porPet[share.pet_id] = lista;
  }
  return porPet;
}

// ---------- Itens da Agenda (rotina + consultas + vacinas) ----------

export type OrigemItem = "rotina" | "consulta" | "vacina";

export type ItemAgenda = {
  chave: string;
  origem: OrigemItem;
  id: string;
  titulo: string;
  petNome: string;
  quando: Date; // dia e hora no horário do celular
  temHora: boolean;
  tipo: string; // define a cor: consulta, vacina, tosa, vermifugo...
  selo: string; // texto do selo (status ou recorrência)
  cancelado: boolean;
  podeApagar: boolean;
  /** Tela que abre ao tocar em editar/ver (texto, só para referência). */
  rota: string;
  /** Parâmetros do formulário (Novo/Editar evento) deste item. */
  parametros: { eventoId?: string; consultaId?: string; vacinaId?: string };
  /** Rotina que se repete: id do evento (todas as repetições têm o mesmo). */
  serie?: string;
};

const UM_DIA = 24 * 60 * 60 * 1000;

/**
 * Datas em que a rotina aparece. Sem recorrência: só a data dela.
 * Com recorrência: a cada "intervaloDias", de um ano atrás até um ano à frente.
 */
export function datasDaRotina(e: EventoRotina, agora: Date = new Date()): Date[] {
  const inicio = lerDataHora(e.dataHora);
  const passo = e.intervaloDias ?? 0;
  if (!e.recorrente || passo <= 0) return [inicio];

  const deste = agora.getTime() - 365 * UM_DIA;
  const ate = agora.getTime() + 365 * UM_DIA;
  // Pula as repetições antigas demais (antes de um ano atrás).
  const pular = Math.max(0, Math.floor((deste - inicio.getTime()) / (passo * UM_DIA)));

  const datas: Date[] = [];
  for (let k = pular; datas.length < 400; k++) {
    const d = new Date(inicio);
    d.setDate(inicio.getDate() + k * passo);
    if (d.getTime() > ate) break;
    datas.push(d);
  }
  return datas;
}

function seloDaRotina(e: EventoRotina): string {
  if (e.status === "cancelado") return "cancelado";
  if (e.status === "concluido") return "concluído";
  if (!e.recorrente) return "único";
  if (e.intervaloDias === 1) return "diário";
  if (e.intervaloDias === 7) return "semanal";
  if (e.intervaloDias === 15) return "quinzenal";
  if (e.intervaloDias === 30) return "mensal";
  return "único";
}

export function montarItensDaAgenda(
  eventos: EventoRotina[],
  consultas: Consulta[],
  vacinas: Vacina[],
  nomesPets: Record<string, string>,
  userId: string | null,
): ItemAgenda[] {
  const nome = (petId?: string | null) => (petId ? nomesPets[petId] ?? "" : "");

  // Rotina que se repete aparece em cada repetição (todas abrem o mesmo evento).
  const daRotina: ItemAgenda[] = eventos.flatMap((e) =>
    datasDaRotina(e).map((quando, i): ItemAgenda => ({
      chave: i === 0 ? "rotina-" + e.id : `rotina-${e.id}-${i}`,
      origem: "rotina",
      id: e.id,
      titulo: tituloDoEvento(e),
      petNome: nome(e.petId),
      quando,
      temHora: true,
      tipo: (e.tipo ?? "").toLowerCase(),
      selo: seloDaRotina(e),
      cancelado: e.status === "cancelado",
      podeApagar: true,
      rota: `/add-evento?eventoId=${encodeURIComponent(e.id)}`,
      parametros: { eventoId: e.id },
      serie: e.recorrente ? e.id : undefined,
    })),
  );

  const dasConsultas: ItemAgenda[] = consultas.map((c) => ({
    chave: "consulta-" + c.id,
    origem: "consulta",
    id: c.id,
    titulo: c.tipo_atendimento ? `Consulta • ${c.tipo_atendimento}` : "Consulta",
    petNome: nome(c.pet_id),
    quando: dataLocal(soData(c.data), c.hora),
    temHora: !!c.hora,
    tipo: "consulta",
    selo: STATUS_CONSULTA_LABEL[c.status] ?? c.status,
    cancelado: c.status === "CANCELADA" || c.status === "NAO_COMPARECEU",
    podeApagar: podeApagarConsulta(c, userId),
    rota: `/add-evento?consultaId=${encodeURIComponent(c.id)}`,
    parametros: { consultaId: c.id },
  }));

  // Cada vacina aparece no dia da aplicação (ou do agendamento) e, se tiver, no dia do reforço.
  const dasVacinas: ItemAgenda[] = vacinas.flatMap((v) => {
    const expirada = vacinaExpirada(v) || v.status === "EXPIRADA";
    const status: StatusVacina = expirada ? "EXPIRADA" : v.status ?? "APLICADA";
    const lista: ItemAgenda[] = [
      {
        chave: "vacina-" + v.id,
        origem: "vacina",
        id: v.id,
        titulo: `Vacina ${v.tipo}`,
        petNome: nome(v.pet_id),
        quando: dataLocal(dataDaVacina(v), v.hora),
        temHora: !!v.hora,
        tipo: "vacina",
        selo: STATUS_VACINA_LABEL[status],
        cancelado: expirada,
        podeApagar: podeApagarVacina(v),
        rota: `/add-evento?vacinaId=${encodeURIComponent(v.id)}`,
        parametros: { vacinaId: v.id },
      },
    ];
    if (v.data_proxima_dose) {
      lista.push({
        chave: "reforco-" + v.id,
        origem: "vacina",
        id: v.id,
        titulo: `Reforço ${v.tipo}`,
        petNome: nome(v.pet_id),
        quando: dataLocal(soData(v.data_proxima_dose)),
        temHora: false,
        tipo: "vacina",
        selo: "Reforço",
        cancelado: false,
        podeApagar: false, // o reforço é parte da vacina; apaga-se pela vacina
        rota: `/add-evento?vacinaId=${encodeURIComponent(v.id)}`,
        parametros: { vacinaId: v.id },
      });
    }
    return lista;
  });

  return [...daRotina, ...dasConsultas, ...dasVacinas].sort(
    (a, b) => a.quando.getTime() - b.quando.getTime(),
  );
}

/** Busca tudo o que aparece na Agenda do tutor. Consultas/vacinas com erro não derrubam a tela. */
export async function buscarItensDaAgenda(
  userId: string,
  buscarEventos: (id: string) => Promise<EventoRotina[]>,
  pets: { id: string; nome: string }[],
): Promise<ItemAgenda[]> {
  const nomesPets: Record<string, string> = {};
  for (const p of pets) nomesPets[p.id] = p.nome;

  const [eventos, resConsultas, resVacinas] = await Promise.all([
    buscarEventos(userId),
    Promise.allSettled(pets.map((p) => buscarConsultasDoPet(p.id))),
    Promise.allSettled(pets.map((p) => buscarVacinasDoPet(p.id))),
  ]);
  const consultas = resConsultas.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  const vacinas = resVacinas.flatMap((r) => (r.status === "fulfilled" ? r.value : []));

  return montarItensDaAgenda(eventos, consultas, vacinas, nomesPets, userId);
}

/** Apaga o item conforme a origem (rotina, consulta ou vacina). */
export async function apagarItem(
  item: Pick<ItemAgenda, "origem" | "id">,
  userId: string | null,
  apagarEvento: (id: string) => Promise<void>,
): Promise<void> {
  if (item.origem === "consulta") return apagarConsulta(item.id, userId);
  if (item.origem === "vacina") return apagarVacina(item.id);
  return apagarEvento(item.id);
}

// Cores por tipo, iguais às da Agenda da web (legenda: Consulta, Vacina,
// Vermífugo, Antipulgas, Tosa). "fundo" é um tom claro da mesma cor.
export function corDoTipo(tipo: string): { cor: string; fundo: string } {
  switch (tipo) {
    case "vacina":
      return { cor: Colors.greenMedium, fundo: "#F0FDF9" };
    case "vermifugo":
      return { cor: Colors.purpleMedium, fundo: "#F3E8FF" };
    case "antipulgas":
      return { cor: Colors.orangeMedium, fundo: "#FFF4EC" };
    case "tosa":
      return { cor: "#d4537e", fundo: "#FCEEF3" };
    default:
      // Consulta e os demais tipos de rotina usam o azul, como na web.
      return { cor: Colors.blueMedium, fundo: "#E8EEFC" };
  }
}

/** Legenda da Agenda (mesma ordem da web). */
export const LEGENDA_AGENDA = [
  { nome: "Consulta", tipo: "consulta" },
  { nome: "Vacina", tipo: "vacina" },
  { nome: "Vermífugo", tipo: "vermifugo" },
  { nome: "Antipulgas", tipo: "antipulgas" },
  { nome: "Tosa", tipo: "tosa" },
] as const;

