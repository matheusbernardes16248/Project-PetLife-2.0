// Notificações no app, usando a API .NET do PetLife (mesmo banco da web).
// Rotas: GET /api/Notificacoes, PATCH /api/Notificacoes/{id}/lida, DELETE /api/Notificacoes/{id}
// e GET/PUT /api/Notificacoes/config (preferências).
// Quem cria as notificações é o backend (consultas, vacinas, documentos...), não o app.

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

export type PreferenciasNotificacao = {
  id?: string;
  userId?: string;
  emailAtivo: boolean;
  pushAtivo: boolean;
  fcmToken?: string | null;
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
 * O backend grava uma cópia de cada aviso por canal (email e push).
 * No app só vale a cópia do app; a do e-mail é ignorada.
 */
export function ehDoApp(n: Pick<Notificacao, "canal">): boolean {
  return (n.canal ?? "").toLowerCase() !== "email";
}

/** Notificações do usuário logado, mais recentes primeiro. */
export async function buscarNotificacoes(): Promise<Notificacao[]> {
  const resposta = await api.get<Notificacao[]>("/api/Notificacoes");
  return asArray<Notificacao>(resposta.data)
    .filter(ehDoApp)
    .map((n) => ({ ...n, dataHora: normalizarDataUtc(n.dataHora) }))
    .sort((a, b) => new Date(b.dataHora).getTime() - new Date(a.dataHora).getTime());
}

/** Quantas ainda não foram lidas (é o número do sininho). */
export function contarNaoLidas(lista: Notificacao[]): number {
  return lista.filter((n) => !n.lida).length;
}

/**
 * Notificações não lidas que ainda não tinham aparecido antes.
 * Se a lista vier com alguma, o celular vibra.
 */
export function novasNaoLidas(idsJaVistos: Set<string>, lista: Notificacao[]): Notificacao[] {
  return lista.filter((n) => !n.lida && !idsJaVistos.has(n.id));
}

export async function marcarComoLida(id: string): Promise<void> {
  await api.patch(`/api/Notificacoes/${encodeURIComponent(id)}/lida`);
}

/**
 * Marca várias como lidas usando a rota de uma por vez
 * (o backend não tem rota de "marcar todas"). Devolve os ids que deram certo.
 */
export async function marcarTodasComoLidas(ids: string[]): Promise<string[]> {
  const resultados = await Promise.allSettled(ids.map((id) => marcarComoLida(id)));
  return ids.filter((_, i) => resultados[i].status === "fulfilled");
}

export async function apagarNotificacao(id: string): Promise<void> {
  await api.delete(`/api/Notificacoes/${encodeURIComponent(id)}`);
}

export async function buscarPreferencias(): Promise<PreferenciasNotificacao> {
  const resposta = await api.get<PreferenciasNotificacao>("/api/Notificacoes/config");
  return resposta.data;
}

/** O backend troca o registro inteiro, então mandamos de volta o objeto completo que foi lido. */
export async function salvarPreferencias(
  preferencias: PreferenciasNotificacao,
): Promise<PreferenciasNotificacao> {
  const resposta = await api.put<PreferenciasNotificacao>("/api/Notificacoes/config", preferencias);
  return resposta.data;
}

/**
 * Para qual tela a notificação leva quando a pessoa toca nela.
 * - formulario: formulário da Agenda do tutor aberto no item (consulta, vacina ou rotina)
 * - agendaVet: Agenda do vet com os detalhes do item abertos
 * - paciente: perfil do paciente (vet)
 * - petDoTutor: perfil do pet (tutor)
 * - inicioVet: tela inicial do vet (lista de pacientes)
 * null = fica na lista (ex.: lembrete de dose, que não tem tela própria na API ainda).
 */
export type DestinoNotificacao =
  | { tela: "formulario"; consultaId?: string; vacinaId?: string; eventoId?: string }
  | { tela: "agendaVet"; itemId: string }
  | { tela: "paciente"; petId: string }
  | { tela: "petDoTutor"; petId: string }
  | { tela: "inicioVet" };

export function destinoDaNotificacao(
  n: Pick<Notificacao, "tipo" | "referenciaId">,
  ehVeterinario: boolean,
): DestinoNotificacao | null {
  const tipo = (n.tipo ?? "").toLowerCase();
  const ref = n.referenciaId ?? "";

  // O vet não tem mais acesso ao pet: volta para a lista de pacientes.
  if (tipo === "acesso_revogado") return ehVeterinario ? { tela: "inicioVet" } : null;
  if (!ref) return null;

  // Avisos cuja referência é o id do pet: o vet abre o paciente; o tutor, o pet.
  // compartilhamento, documento do tutor e suspeita no diário -> vet
  // tratamento prescrito -> tutor
  const sobreOPet = ["compartilhamento", "documento_tutor", "diario_suspeita", "tratamento_prescrito"];
  if (sobreOPet.includes(tipo)) {
    return ehVeterinario ? { tela: "paciente", petId: ref } : { tela: "petDoTutor", petId: ref };
  }

  // Consultas e vacinas: o vet vê na Agenda dele; o tutor, no formulário da Agenda.
  const ehConsulta =
    tipo.startsWith("consulta") ||
    tipo.startsWith("lembrete_consulta") ||
    tipo === "lembrete_pedido_consulta";
  const ehVacina = tipo.startsWith("vacina") || tipo.startsWith("lembrete_vacina");
  if (ehConsulta || ehVacina) {
    if (ehVeterinario) return { tela: "agendaVet", itemId: ref };
    return ehConsulta
      ? { tela: "formulario", consultaId: ref }
      : { tela: "formulario", vacinaId: ref };
  }

  // Lembrete de rotina (vermífugo, antipulgas, tosa): só o tutor cria rotina.
  if (tipo === "lembrete_evento") {
    return ehVeterinario ? null : { tela: "formulario", eventoId: ref };
  }

  return null;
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
