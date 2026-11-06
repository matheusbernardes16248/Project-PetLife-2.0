import api from "../api/client";
import type { OrigemRegistro, StatusVacina, Vaccine } from "../types";

export interface CreateReforcoPayload {
  data_aplicacao: string;
  lote?: string | null;
  aplicado_por?: string | null;
  observacoes?: string | null;
  tera_proximo_reforco?: boolean;
  proxima_dose?: string | null;
}

export interface CreateVaccinePayload {
  pet_id: string;
  veterinario_id?: string | null;
  tipo: string;
  data_aplicacao: string;
  data_agendada?: string | null;
  status?: StatusVacina;
  intervalo_reforco_dias?: number | null;
  data_proxima_dose?: string | null;
  comprovante_url?: string | null;
  lote?: string | null;
  fabricante?: string | null;
  laboratorio?: string | null;
  dose?: string | null;
  via_administracao?: string | null;
  local_aplicacao?: string | null;
  situacao?: string | null;
  origem_registro: OrigemRegistro;
  alerta_reforco: boolean;
  observacoes?: string | null;
}

export interface AplicarVacinaPayload {
  veterinario_id?: string | null;
  data_aplicacao?: string | null;
  hora?: string | null;
  lote?: string | null;
  fabricante?: string | null;
  laboratorio?: string | null;
  dose?: string | null;
  via_administracao?: string | null;
  local_aplicacao?: string | null;
  data_proxima_dose?: string | null;
  observacoes?: string | null;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export function formatVaccineDate(value?: string | null): string {
  if (!value) return "";
  const datePart = value.split("T")[0];
  const [yyyy, mm, dd] = datePart.split("-");
  return dd && mm && yyyy ? `${dd}/${mm}/${yyyy}` : value;
}

export function formatVaccineDetails(vaccine: Vaccine): string {
  return [
    vaccine.fabricante,
    vaccine.laboratorio,
    vaccine.lote ? `Lote ${vaccine.lote}` : null,
    vaccine.dose,
  ]
    .filter((part): part is string => Boolean(part?.trim()))
    .join(" • ");
}

export function formatVaccineApplication(vaccine: Vaccine): string {
  return [vaccine.via_administracao, vaccine.local_aplicacao]
    .filter((part): part is string => Boolean(part?.trim()))
    .join(" • ");
}

export async function fetchVaccinesByPet(petId: string): Promise<Vaccine[]> {
  const response = await api.get<Vaccine[]>("/api/vaccines", {
    params: { pet_id: petId },
  });
  return asArray<Vaccine>(response.data);
}

export async function createVaccine(
  payload: CreateVaccinePayload,
): Promise<Vaccine> {
  const response = await api.post<Vaccine>("/api/vaccines", payload);
  return response.data;
}

export interface UpdateVaccinePayload {
  veterinario_id?: string | null;
  tipo?: string | null;
  data_aplicacao?: string | null;
  data_proxima_dose?: string | null;
  comprovante_url?: string | null;
  lote?: string | null;
  fabricante?: string | null;
  laboratorio?: string | null;
  dose?: string | null;
  via_administracao?: string | null;
  local_aplicacao?: string | null;
  situacao?: string | null;
  alerta_reforco?: boolean;
  observacoes?: string | null;
}

export async function updateVaccine(
  id: string,
  payload: UpdateVaccinePayload,
): Promise<Vaccine> {
  const response = await api.put<Vaccine>(`/api/vaccines/${id}`, payload);
  return response.data;
}

export async function deleteVaccine(id: string): Promise<void> {
  await api.delete(`/api/vaccines/${id}`);
}

/** Registra um reforço na vacina existente; devolve a vacina atualizada. */
export async function addReforco(
  id: string,
  payload: CreateReforcoPayload,
): Promise<Vaccine> {
  const response = await api.post<Vaccine>(`/api/vaccines/${id}/reforcos`, payload);
  return response.data;
}

/** Veterinário confirma o agendamento (AGENDADA -> CONFIRMADA). */
export async function confirmarVacina(id: string): Promise<Vaccine> {
  const response = await api.post<Vaccine>(`/api/vaccines/${id}/confirmar`);
  return response.data;
}

/** Veterinário inicia/aplica a vacina agendada (-> APLICADA). */
export async function aplicarVacina(
  id: string,
  payload: AplicarVacinaPayload,
): Promise<Vaccine> {
  const response = await api.post<Vaccine>(`/api/vaccines/${id}/aplicar`, payload);
  return response.data;
}

/** Rótulos dos status da vacina. */
export const STATUS_VACINA_LABEL: Record<StatusVacina, string> = {
  AGENDADA: "Agendada",
  CONFIRMADA: "Confirmada",
  APLICADA: "Aplicada",
  EXPIRADA: "Expirada",
};

/** True se a vacina agendada já passou mais de um dia da data agendada. */
export function vacinaExpirada(vaccine: Vaccine): boolean {
  if (vaccine.status !== "AGENDADA" && vaccine.status !== "CONFIRMADA") return false;
  const base = (vaccine.data_agendada ?? "").split("T")[0];
  if (!base) return false;
  const agendada = new Date(base + "T00:00:00");
  if (Number.isNaN(agendada.getTime())) return false;
  const limite = new Date(agendada);
  limite.setDate(limite.getDate() + 1);
  // Comparação por dia: expira quando hoje é depois de (agendada + 1 dia).
  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  return hoje.getTime() > limite.getTime();
}
