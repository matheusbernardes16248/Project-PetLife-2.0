// Notificações no app, usando a API .NET do PetLife (mesmo banco da web).
// Rotas: GET /api/Notificacoes, PATCH /api/Notificacoes/{id}/lida, DELETE /api/Notificacoes/{id}.
// Quem cria as notificações é o backend (consultas, vacinas, agenda...), não o app.

import api from "@/lib/api";

export type Notificacao = {
  id: string;
  userId: string;
  titulo: string;
  mensagem: string;
  tipo: string;
  dataHora: string;
  lida: boolean;
  canal?: string;
  referenciaId?: string | null;
};

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

// O backend grava a data em UTC. Se vier sem fuso, acrescentamos o "Z".
function normalizarDataUtc(value?: string): string {
  if (!value) return "";
  return /([zZ]|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}Z`;
}

/**
 * Notificações do usuário logado, mais recentes primeiro.
 * O backend grava uma cópia por canal (email e push); no app mostramos só a do app.
 */
export async function buscarNotificacoes(): Promise<Notificacao[]> {
  const resposta = await api.get<Notificacao[]>("/api/Notificacoes");
  return asArray<Notificacao>(resposta.data)
    .filter((n) => (n.canal ?? "").toLowerCase() !== "email")
    .map((n) => ({ ...n, dataHora: normalizarDataUtc(n.dataHora) }))
    .sort((a, b) => new Date(b.dataHora).getTime() - new Date(a.dataHora).getTime());
}

export async function marcarComoLida(id: string): Promise<void> {
  await api.patch(`/api/Notificacoes/${encodeURIComponent(id)}/lida`);
}

export async function apagarNotificacao(id: string): Promise<void> {
  await api.delete(`/api/Notificacoes/${encodeURIComponent(id)}`);
}

/** "15/11/2026 às 14:30" no horário do celular. */
export function formatarDataNotificacao(dataHora: string): string {
  const d = new Date(dataHora);
  if (Number.isNaN(d.getTime())) return "";
  const data = d.toLocaleDateString("pt-BR");
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${data} às ${h}:${m}`;
}
