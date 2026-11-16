import axios from "axios";
import api from "./api";

export type PetDto = {
  id: string;
  tutor_id: string;
  nome: string;
  especie: string;
  raca?: string | null;
  peso_kg?: number | null;
  data_nascimento?: string | null;
  microchip?: string | null;
  foto_url?: string | null;
  criado_at?: string;
};

export type CreatePetPayload = {
  nome: string;
  especie: string;
  raca?: string | null;
  peso_kg?: number | null;
  data_nascimento?: string | null;
  microchip?: string | null;
};

export type UpdatePetPayload = CreatePetPayload;

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export function isForbiddenError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 403;
}

export function isNotFoundError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.status === 404;
}

export function getPetApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (isForbiddenError(error)) {
    return "Você não tem permissão para esta ação.";
  }
  if (axios.isAxiosError(error) && error.response?.status === 401) {
    return "Sessão expirada. Entre novamente.";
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

export async function listPets(): Promise<PetDto[]> {
  const response = await api.get<unknown>("/api/pets");
  return asArray<PetDto>(response.data);
}

export async function getPet(id: string): Promise<PetDto> {
  const response = await api.get<PetDto>(
    `/api/pets/${encodeURIComponent(id)}`,
  );
  return response.data;
}

export async function createPet(payload: CreatePetPayload): Promise<PetDto> {
  const response = await api.post<PetDto>("/api/pets", payload);
  return response.data;
}

export async function updatePet(
  id: string,
  payload: UpdatePetPayload,
): Promise<PetDto> {
  const response = await api.put<PetDto>(
    `/api/pets/${encodeURIComponent(id)}`,
    payload,
  );
  return response.data;
}

export async function deletePet(id: string): Promise<void> {
  await api.delete(`/api/pets/${encodeURIComponent(id)}`);
}

export async function uploadPetPhoto(
  id: string,
  localUri: string,
): Promise<PetDto> {
  const form = new FormData();
  form.append("file", {
    uri: localUri,
    name: "pet.jpg",
    type: "image/jpeg",
  } as unknown as Blob);

  const response = await api.post<PetDto>(
    `/api/pets/${encodeURIComponent(id)}/photo`,
    form,
    {
      timeout: 30000,
      transformRequest: [
        (data, headers) => {
          // Deixa o runtime definir o boundary do multipart (o axios default é JSON).
          if (headers && typeof headers.delete === "function") {
            headers.delete("Content-Type");
          }
          return data;
        },
      ],
    },
  );
  return response.data;
}
