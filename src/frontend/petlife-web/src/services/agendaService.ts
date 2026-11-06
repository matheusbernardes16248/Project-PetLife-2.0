import api from "../api/client";
import type { Share, User, Vaccine } from "../types";
import type { CreateVaccinePayload } from "./vaccineService";

// Usado pela Agenda do tutor: descobre quais veterinários têm acesso a cada pet,
// para o tutor escolher com quem está marcando a consulta.

export type VeterinarioDoPet = {
  id: string;
  nome: string;
  crmv?: string | null;
};

/** Mapa petId -> veterinários com quem esse pet foi compartilhado. */
export type VeterinariosPorPet = Record<string, VeterinarioDoPet[]>;

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export async function buscarVeterinariosDosPets(): Promise<VeterinariosPorPet> {
  const [resShares, resVets] = await Promise.all([
    api.get<Share[]>("/api/shares/getshares"),
    api.get<User[]>("/api/users/vets"),
  ]);

  const vets = asArray<User>(resVets.data);
  const porPet: VeterinariosPorPet = {};

  for (const share of asArray<Share>(resShares.data)) {
    const vet = vets.find((v) => v.id === share.vet_id);
    if (!vet) continue;

    const lista = porPet[share.pet_id] ?? [];
    if (!lista.some((v) => v.id === vet.id)) {
      lista.push({ id: vet.id, nome: vet.name, crmv: vet.crmv });
    }
    porPet[share.pet_id] = lista;
  }

  return porPet;
}

// Usado pela Agenda do tutor para editar uma vacina do prontuário.
// O backend já tinha a rota PUT /api/vaccines/{id}; só os campos enviados mudam.
export type AtualizarVacinaPayload = Partial<
  Omit<CreateVaccinePayload, "pet_id" | "origem_registro" | "intervalo_reforco_dias">
>;

export async function atualizarVacina(
  id: string,
  dados: AtualizarVacinaPayload
): Promise<Vaccine> {
  const resposta = await api.put<Vaccine>(`/api/vaccines/${id}`, dados);
  return resposta.data;
}

// A vacina ganhou o campo "hora" no backend. Os tipos do vaccineService ainda não
// têm esse campo, então a Agenda usa estes, sem mexer no arquivo de vacinas.
export type VacinaComHora = Vaccine & { hora?: string | null };

export async function criarVacinaComHora(
  dados: CreateVaccinePayload & { hora?: string | null }
): Promise<VacinaComHora> {
  const resposta = await api.post<VacinaComHora>("/api/vaccines", dados);
  return resposta.data;
}
