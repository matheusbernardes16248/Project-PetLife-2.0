// Agenda (rotina) do tutor no app, usando a API .NET do PetLife (mesmo banco da web).
// Rotas: /api/EventosRotina e /api/pets. O token vai automático pelo lib/api.ts.

import api from "@/lib/api";
import { listPets } from "@/lib/petApi";

/** Evento de rotina como a API devolve. */
export type EventoRotina = {
  id: string;
  userId: string;
  petId: string;
  tipo: string;
  dataHora: string; // gravado em UTC; pode vir sem o "Z"
  recorrente?: boolean;
  intervaloDias?: number | null;
  observacoes?: string | null;
  status?: string;
};

/** O que o app manda para criar/editar. A data vai no horário de Brasília, sem fuso. */
export type EventoRotinaPayload = {
  petId: string;
  tipo: string;
  dataHora: string; // "AAAA-MM-DDTHH:mm:00"
  recorrente: boolean;
  intervaloDias: number | null;
  observacoes: string;
  status: string;
};

export type PetDoTutor = {
  id: string;
  nome: string;
  especie: string;
};

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

/**
 * Id do usuário logado. Usa o que a tela já sabe (useUsuarioLogado); se ainda não
 * tiver (sessão sendo restaurada), pergunta à API quem é o dono do token.
 */
export async function obterIdUsuario(idConhecido?: string | null): Promise<string | null> {
  if (idConhecido) return String(idConhecido);
  try {
    const resposta = await api.get<{ id?: string }>("/api/users/me");
    return resposta.data?.id ? String(resposta.data.id) : null;
  } catch {
    return null;
  }
}

// ---------- Datas ----------

/** Lê a data da API (UTC) e devolve um Date no horário do celular. */
export function lerDataHora(texto: string): Date {
  const temFuso = /([zZ]|[+-]\d{2}:?\d{2})$/.test(texto);
  return new Date(temFuso ? texto : texto + "Z");
}

/** "20/11/2026" */
export function formatarData(data: Date): string {
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  return `${dia}/${mes}/${data.getFullYear()}`;
}

/** "14:30" */
export function formatarHora(data: Date): string {
  const h = String(data.getHours()).padStart(2, "0");
  const m = String(data.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
}

/** Monta a data no formato que a API espera: "2026-11-20T14:30:00" (horário de Brasília). */
export function montarDataHora(dataBr: string, hora: string): string {
  const [dia, mes, ano] = dataBr.split("/");
  return `${ano}-${mes}-${dia}T${hora || "00:00"}:00`;
}

// ---------- Tipos de evento ----------
// A web grava o tipo em minúsculo (vacina, tosa...). O app mostra com letra maiúscula.

// Tipos de rotina (os mesmos da web + os que o app já tinha).
// Consulta e vacina não são rotina: vão para o prontuário (ver lib/agendaSaudeApi.ts).
export const TIPOS_EVENTO = [
  "Vermífugo",
  "Antipulgas",
  "Tosa",
  "Banho",
  "Medicamento",
  "Cuidado",
  "Lembrete",
];

const NOMES_TIPOS: Record<string, string> = {
  lembrete: "Lembrete",
  cuidado: "Cuidado",
  banho: "Banho",
  tosa: "Tosa",
  medicamento: "Medicamento",
  vacina: "Vacina",
  vermifugo: "Vermífugo",
  antipulgas: "Antipulgas",
  consulta: "Consulta",
};

/** "tosa" -> "Tosa" */
export function nomeDoTipo(tipo?: string | null): string {
  if (!tipo) return "Lembrete";
  const chave = tipo.toLowerCase().trim();
  return NOMES_TIPOS[chave] ?? tipo.charAt(0).toUpperCase() + tipo.slice(1);
}

/** "Tosa" -> "tosa" (como a web grava) */
export function chaveDoTipo(nome: string): string {
  const achado = Object.entries(NOMES_TIPOS).find(([, n]) => n === nome);
  return achado ? achado[0] : nome.toLowerCase().trim();
}

/** Título do card: o que o tutor escreveu; se não tiver (evento criado na web), o nome do tipo. */
export function tituloDoEvento(evento: EventoRotina): string {
  const obs = evento.observacoes?.trim();
  return obs ? obs : nomeDoTipo(evento.tipo);
}

// ---------- Chamadas ----------

export async function buscarEventosDoUsuario(userId: string): Promise<EventoRotina[]> {
  const resposta = await api.get<EventoRotina[]>(
    `/api/EventosRotina/usuario/${encodeURIComponent(userId)}`,
  );
  return asArray<EventoRotina>(resposta.data);
}

export async function buscarEvento(id: string): Promise<EventoRotina> {
  const resposta = await api.get<EventoRotina>(`/api/EventosRotina/${encodeURIComponent(id)}`);
  return resposta.data;
}

export async function criarEvento(dados: EventoRotinaPayload): Promise<EventoRotina> {
  const resposta = await api.post<EventoRotina>("/api/EventosRotina", dados);
  return resposta.data;
}

export async function atualizarEvento(id: string, dados: EventoRotinaPayload): Promise<EventoRotina> {
  const resposta = await api.put<EventoRotina>(`/api/EventosRotina/${encodeURIComponent(id)}`, dados);
  return resposta.data;
}

export async function apagarEvento(id: string): Promise<void> {
  await api.delete(`/api/EventosRotina/${encodeURIComponent(id)}`);
}

/** Pets do tutor logado. Usa o cliente de pets do projeto (lib/petApi.ts, GET /api/pets). */
export async function buscarPetsDoTutor(): Promise<PetDoTutor[]> {
  const pets = await listPets();
  return pets.map((p) => ({ id: p.id, nome: p.nome, especie: p.especie }));
}

/** Mapa petId -> nome, para mostrar o nome do pet nos cards. */
export async function buscarNomesDosPets(): Promise<Record<string, string>> {
  const pets = await buscarPetsDoTutor();
  const mapa: Record<string, string> = {};
  for (const p of pets) mapa[p.id] = p.nome;
  return mapa;
}
