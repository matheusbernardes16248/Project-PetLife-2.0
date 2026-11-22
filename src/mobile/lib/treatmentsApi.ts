import axios from "axios";
import api from "./api";

export interface DoseHistoryItem {
  taken: boolean;
  time: string | null;
}

export interface TreatmentPayload {
  pet_id: string;
  veterinario_id: string | null;
  medicamento: string;
  dose: string;
  frequencia_horas: number | null;
  duracao_uso?: string | null;
  recorrencia?: string | null;
  ciclos?: number | null;
  data_inicio: string;
  data_fim: string | null;
  ativo: boolean;
  observacoes?: string | null;
  prescrito_por?: string | null;
  historico_doses?: Record<string, DoseHistoryItem[]> | null;
}

export interface Treatment extends TreatmentPayload {
  id: string;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export function getTreatmentApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    return "Sessão expirada. Entre novamente.";
  }
  if (axios.isAxiosError(error) && error.response?.status === 403) {
    return "Você não tem permissão para esta ação.";
  }
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;
    if (data && typeof data === "object") {
      if ("Message" in data && data.Message != null) {
        return String(data.Message);
      }
      if ("message" in data && data.message != null) {
        return String(data.message);
      }
    }
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export async function getTreatmentsByPet(petId: string): Promise<Treatment[]> {
  const response = await api.get<unknown>(
    `/api/treatments/pet/${encodeURIComponent(petId)}`,
  );
  return asArray<Treatment>(response.data);
}

export async function createTreatment(
  data: TreatmentPayload,
): Promise<Treatment> {
  const response = await api.post<Treatment>("/api/treatments", data);
  return response.data;
}

export async function updateTreatment(
  id: string | number,
  data: TreatmentPayload,
): Promise<Treatment> {
  const response = await api.put<Treatment>(
    `/api/treatments/${encodeURIComponent(String(id))}`,
    data,
  );
  return response.data;
}

export async function deleteTreatment(id: string | number): Promise<void> {
  await api.delete(`/api/treatments/${encodeURIComponent(String(id))}`);
}