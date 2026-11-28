import api from "./api";
import { getPetApiErrorMessage } from "./petApi";

export interface DiaryEntry {
  id: string;
  pet_id: string | number;
  Registro: string;
  data_registro: string;
  tags?: string[];
  suspeita?: string;
  usuario_id?: string | number;
  perfil_autor?: "tutor" | "veterinario";
}

export interface DiaryEntryPayload {
  pet_id: string | number;
  data_registro: string;
  tags: string[];
  Registro: string;
  suspeita?: string;
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export function getDiaryApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  return getPetApiErrorMessage(error, fallback);
}

export async function getDiaryByPet(petId: string): Promise<DiaryEntry[]> {
  const response = await api.get<unknown>("/api/pet-diary", {
    params: { pet_id: petId },
  });
  return asArray<DiaryEntry>(response.data);
}

export async function getDiaryEntryById(entryId: string): Promise<DiaryEntry> {
  const response = await api.get<DiaryEntry>(
    `/api/pet-diary/${encodeURIComponent(entryId)}`,
  );
  return response.data;
}

export async function createDiaryEntry(
  data: DiaryEntryPayload,
): Promise<DiaryEntry> {
  const response = await api.post<DiaryEntry>("/api/pet-diary", data);
  return response.data;
}

export async function updateDiaryEntry(
  entryId: string,
  data: DiaryEntryPayload,
): Promise<DiaryEntry> {
  const response = await api.put<DiaryEntry>(
    `/api/pet-diary/${encodeURIComponent(entryId)}`,
    data,
  );
  return response.data;
}

export async function deleteDiaryEntry(entryId: string): Promise<true> {
  await api.delete(`/api/pet-diary/${encodeURIComponent(entryId)}`);
  return true;
}
