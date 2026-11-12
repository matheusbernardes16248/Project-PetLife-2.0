import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { createNotification } from "./createNotificationApi";

export type VeterinarianUser = {
  especialidade: any;
  id: string | number;
  nome?: string;
  name?: string;
  email: string;
  perfil: "tutor" | "veterinario";
  telefone?: string;
  crmv?: string | null;
};

export type SharingRecord = {
  id: string | number;
  pet_id: string | number;
  tutor_id?: string | number;
  veterinario_id: string | number;
  data_compartilhamento: string;
  origin?: "direct" | "share_code";
};

export type ShareCodeRecord = {
  pet_name?: string;
  id: string;
  code: string;
  pet_id: string;
  tutor_id: string;
  expires_at: string;
  used: boolean;
  created_at: string;
};

export type AddressRecord = {
  id: string | number;
  usuario_id: string | number;
  tipo?: string;
  logradouro?: string;
  clinica_nome?: string;
  latitude?: number;
  longitude?: number;
};

export type PetRecord = {
  id: string | number;
  tutor_id: string | number;
  nome: string;
};

export async function getVeterinarians() {
  const base = getJsonServerBaseUrl();

  const response = await fetch(
    `${base}/users?perfil=${encodeURIComponent("veterinario")}`,
  );

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json() as Promise<VeterinarianUser[]>;
}

export async function getSharingsByPet(petId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/compartilhamentos`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  const data = (await response.json()) as SharingRecord[];

  return (Array.isArray(data) ? data : []).filter(
    (item) => String(item.pet_id) === String(petId),
  );
}

export async function getSharingsByTutor(tutorId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/compartilhamentos`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  const data = (await response.json()) as SharingRecord[];

  return (Array.isArray(data) ? data : []).filter(
    (item) => String(item.tutor_id) === String(tutorId),
  );
}

export async function getSharingByPetAndVet(petId: string, vetId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/compartilhamentos`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  const data = (await response.json()) as SharingRecord[];

  return (Array.isArray(data) ? data : []).find(
    (item) =>
      String(item.pet_id) === String(petId) &&
      String(item.veterinario_id) === String(vetId),
  );
}

export async function createSharing(input: {
  vet_name: string;
  pet_name: string;
  pet_id: string | number;
  tutor_id?: string | number;
  veterinario_id: string | number;
  origin?: "direct" | "share_code";
}) {
  const base = getJsonServerBaseUrl();

  const res = await fetch(`${base}/compartilhamentos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      pet_id: String(input.pet_id),
      tutor_id: input.tutor_id ? String(input.tutor_id) : undefined,
      veterinario_id: String(input.veterinario_id),
      data_compartilhamento: new Date().toISOString(),
      origin: input.origin ?? "direct",
    }),
  });
  if (!res.ok) {
    throw new Error(`HTTP_${res.status}`);
  }
  createNotification(
    String(input.tutor_id),
    "Compartilhamento de pet",
    `O perfil do pet ${input.pet_name} foi compartilhado com ${input.vet_name}`,
    "veterinario",
  );
  createNotification(
    String(input.veterinario_id),
    "Compartilhamento de pet",
    `O perfil do pet ${input.pet_name} foi compartilhado com você`,
    "veterinario",
  );
  return res.json() as Promise<SharingRecord>;
}

export async function deleteSharing(
  sharingId: string,
  vet_name: string,
  vet_id: string,
  pet_name: string,
  userId: string,
) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(
    `${base}/compartilhamentos/${encodeURIComponent(sharingId)}`,
    {
      method: "DELETE",
    },
  );

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  createNotification(
    userId,
    "Compartilhamento revogado",
    `O compartilhamento do pet ${pet_name} com ${vet_name} foi revogado`,
    "veterinario",
  );
  createNotification(
    vet_id,
    "Compartilhamento revogado",
    `O compartilhamento do pet ${pet_name} foi revogado`,
    "veterinario",
  );
  return true;
}

export async function getAddresses() {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/enderecos`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json() as Promise<AddressRecord[]>;
}

export async function getPetsByTutor(tutorId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/pets`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  const data = (await response.json()) as PetRecord[];

  return (Array.isArray(data) ? data : []).filter(
    (item) => String(item.tutor_id) === String(tutorId),
  );
}

function createLocalId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random()
    .toString(36)
    .substring(2, 8)}`;
}

function generateShareCode() {
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();

  return `PET-${random}`;
}

export async function createShareCode(input: {
  pet_name?: string;
  pet_id: string | number;
  tutor_id: string | number;
}) {
  const base = getJsonServerBaseUrl();

  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 24);

  const payload: ShareCodeRecord = {
    pet_name: input.pet_name,
    id: createLocalId("share-code"),
    code: generateShareCode(),
    pet_id: String(input.pet_id),
    tutor_id: String(input.tutor_id),
    expires_at: expiresAt.toISOString(),
    used: false,
    created_at: new Date().toISOString(),
  };

  const response = await fetch(`${base}/share_codes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json() as Promise<ShareCodeRecord>;
}

export async function getShareCodeByCode(code: string) {
  const base = getJsonServerBaseUrl();

  const normalizedCode = code.trim().toUpperCase();

  const response = await fetch(
    `${base}/share_codes?code=${encodeURIComponent(normalizedCode)}`,
  );

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  const data = (await response.json()) as ShareCodeRecord[];

  return (Array.isArray(data) ? data : [])[0] ?? null;
}

export async function markShareCodeAsUsed(shareCodeId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(
    `${base}/share_codes/${encodeURIComponent(shareCodeId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        used: true,
      }),
    },
  );

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return true;
}

export async function redeemShareCode(input: {
  code: string;
  veterinario_id: string | number;
  vet_name: string;
}) {
  const shareCode = await getShareCodeByCode(input.code);

  if (!shareCode) {
    throw new Error("Código inválido.");
  }

  if (shareCode.used) {
    throw new Error("Esse código já foi utilizado.");
  }

  const isExpired = new Date(shareCode.expires_at) < new Date();

  if (isExpired) {
    throw new Error("Esse código expirou.");
  }

  const existingSharing = await getSharingByPetAndVet(
    String(shareCode.pet_id),
    String(input.veterinario_id),
  );

  if (existingSharing) {
    await deleteShareCode(shareCode.id);

    return {
      status: "already_shared" as const,
      sharing: existingSharing,
    };
  }

  const createdSharing = await createSharing({
    vet_name: input.vet_name,
    pet_name: shareCode.pet_name ?? "",
    pet_id: shareCode.pet_id,
    tutor_id: shareCode.tutor_id,
    veterinario_id: input.veterinario_id,
    origin: "share_code",
  });

  await deleteShareCode(shareCode.id);

  return {
    status: "created" as const,
    sharing: createdSharing,
  };
}

export async function deleteShareCode(shareCodeId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(
    `${base}/share_codes/${encodeURIComponent(shareCodeId)}`,
    {
      method: "DELETE",
    },
  );

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return true;
}
