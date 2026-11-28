import { listPets } from "./petApi";
import { api } from "./api";

export type VeterinarianUser = {
  id: string | number;
  nome?: string;
  name?: string;
  email?: string;
  telefone?: string;
  crmv?: string | null;
  imagem?: string | null;
  crmv_documento?: string | null;
  endereço?: string | null;
};

export type SharingRecord = {
  id: string;
  pet_id: string;
  vet_id: string;
  tutorId?: string;
};

export type SharedVetProfile = {
  id: string;
  name: string;
  image?: string | null;
};

export type ShareCodeRecord = {
  id: string;
  code: string;
  pet_id: string;
  tutorId: string;
  expiresAt: string;
  createdAt: string;
};

export type PetRecord = {
  id: string | number;
  tutor_id: string | number;
  nome: string;
};

export async function getVeterinarians() {
  const response = await api.get<VeterinarianUser[]>("/api/users/vets");
  return response.data;
}

export async function getSharedVetProfiles(): Promise<SharedVetProfile[]> {
  const response = await api.get<SharedVetProfile[]>("/api/shares/getprofiles");
  return response.data;
}

export async function getSharingsByPet(petId: string) {
  const sharings = await getSharingsByTutor();
  return sharings.filter((item) => String(item.pet_id) === String(petId));
}

export async function getSharingsByTutor(): Promise<SharingRecord[]> {
  const response = await api.get<SharingRecord[]>("/api/shares/getshares");
  return response.data;
}

export async function getSharingByPetAndVet(petId: string, vetId: string) {
  const sharings = await getSharingsByTutor();
  return sharings.find(
    (item) =>
      String(item.pet_id) === String(petId) &&
      String(item.vet_id) === String(vetId),
  );
}

export async function createSharing(input: {
  pet_id: string | number;
  vet_id: string | number;
}) {
  const response = await api.post<SharingRecord>("/api/shares/createshare", {
    pet_id: String(input.pet_id),
    vet_id: String(input.vet_id),
  });
  return response.data;
}

export async function deleteSharing(sharingId: string): Promise<void> {
  await api.delete(`/api/shares/${encodeURIComponent(sharingId)}`);
}

export async function getPetsByTutor(_tutorId?: string): Promise<PetRecord[]> {
  const pets = await listPets();
  return pets.map((item) => ({
    id: item.id,
    tutor_id: item.tutor_id,
    nome: item.nome,
  }));
}

export async function createShareCode(input: {
  pet_id: string | number;
}) {
  const response = await api.post<ShareCodeRecord>(
    "/api/shares/createsharecode",
    { pet_id: String(input.pet_id) },
  );
  return response.data;
}

export async function redeemShareCode(input: {
  code: string;
}): Promise<SharingRecord> {
  const response = await api.post<SharingRecord>(
    "/api/shares/redeemsharecode",
    input.code.trim().toUpperCase(),
  );
  return response.data;
}
