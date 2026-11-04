import api from "../api/client";
import type { Notificacao } from "../types";

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

// O backend grava a data em UTC. Se ela vier sem fuso (ex.: "2026-11-03T14:30:00"),
// o navegador entenderia como horário local, então acrescentamos o "Z".
function normalizarDataUtc(value?: string): string | undefined {
  if (!value) return value;
  return /([zZ]|[+-]\d{2}:?\d{2})$/.test(value) ? value : `${value}Z`;
}

/**
 * Lista as notificações do usuário logado (mais recentes primeiro).
 * O backend grava uma cópia por canal (email e push); na tela mostramos só a do app.
 */
export async function fetchNotificacoes(): Promise<Notificacao[]> {
  const response = await api.get<Notificacao[]>("/api/Notificacoes");
  return asArray<Notificacao>(response.data)
    .filter((n) => (n.canal ?? "").toLowerCase() !== "email")
    .map((n) => ({ ...n, dataHora: normalizarDataUtc(n.dataHora) }));
}

export async function marcarComoLida(id: string): Promise<void> {
  await api.patch(`/api/Notificacoes/${id}/lida`);
}

/**
 * Marca várias notificações como lidas usando a mesma rota de uma por vez
 * (o backend não tem rota de "marcar todas"). Devolve os ids que deram certo.
 */
export async function marcarTodasComoLidas(ids: string[]): Promise<string[]> {
  const resultados = await Promise.allSettled(ids.map((id) => marcarComoLida(id)));
  return ids.filter((_, i) => resultados[i].status === "fulfilled");
}

/** Preferências de notificação do usuário logado (GET/PUT /api/Notificacoes/config). */
export interface PreferenciasNotificacao {
  id?: string;
  userId?: string;
  emailAtivo: boolean;
  pushAtivo: boolean;
  fcmToken?: string | null;
}

export async function fetchPreferencias(): Promise<PreferenciasNotificacao> {
  const response = await api.get<PreferenciasNotificacao>("/api/Notificacoes/config");
  return response.data;
}

/**
 * Salva as preferências. O backend substitui o registro inteiro (inclusive o
 * fcmToken), então é preciso mandar de volta o objeto completo que foi lido.
 */
export async function salvarPreferencias(
  preferencias: PreferenciasNotificacao,
): Promise<PreferenciasNotificacao> {
  const response = await api.put<PreferenciasNotificacao>("/api/Notificacoes/config", preferencias);
  return response.data;
}
