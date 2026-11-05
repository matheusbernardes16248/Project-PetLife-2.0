import api from "../api/client";
import type { SharedPet } from "../types";
import type { EventoRotina } from "./eventoRotinaService";

// Chamadas usadas pela Agenda do veterinário.

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

/** Pacientes (pets) que os tutores compartilharam com o veterinário logado. */
export async function buscarPacientesDoVet(): Promise<SharedPet[]> {
  const resposta = await api.get<SharedPet[]>("/api/pets/shared");
  return asArray<SharedPet>(resposta.data);
}

/** Agendamentos de rotina (vacina, tosa...) que o tutor criou para um pet. */
export async function buscarRotinaDoPet(petId: string): Promise<EventoRotina[]> {
  const resposta = await api.get<EventoRotina[]>("/api/EventosRotina/pet/" + petId);
  return asArray<EventoRotina>(resposta.data);
}
