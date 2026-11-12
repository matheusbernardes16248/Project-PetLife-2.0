import type { User } from "@/contexts/userContext";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import {
  formatIsoDateToBr,
  parseBirthBrToIso,
} from "@/lib/tutorCompleteProfileApi";
import { createNotification } from "./createNotificationApi";

type JsonEndereco = {
  id: string | number;
  usuario_id: string | number;
  tipo: string;
  logradouro?: string | null;
};

type JsonVetUser = {
  id: string | number;
  nome?: string;
  name?: string;
  email?: string;
  telefone?: string;
  crmv?: string | null;
  data_nascimento?: string | null;
  cnpj?: string | null;
  endereco_trabalho?: string | null;
  password?: string;
  perfil?: string;
  isLoggedIn?: boolean;
};

async function fetchJson<T>(path: string, init?: RequestInit): Promise<T> {
  const base = getJsonServerBaseUrl();
  const res = await fetch(`${base}${path}`, init);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export type VetCompleteProfileFormState = {
  nome: string;
  birthDateBr: string;
  crmv: string;
  cnpj: string;
  logradouro: string;
  enderecoId: string | null;
  telefone: string;
};

/** Endereço de trabalho na coleção `enderecos` (json-server). */
export async function loadVetEnderecoTrabalho(
  vetId: string,
): Promise<{ logradouro: string; enderecoId: string | null }> {
  let enderecos = await fetchJson<JsonEndereco[]>(
    `/enderecos?usuario_id=${encodeURIComponent(vetId)}`,
  );
  if (!Array.isArray(enderecos)) {
    enderecos = [];
  }
  if (enderecos.length === 0) {
    const all = await fetchJson<JsonEndereco[]>("/enderecos");
    enderecos = Array.isArray(all)
      ? all.filter((e) => String(e.usuario_id) === String(vetId))
      : [];
  }
  const row = enderecos.find((e) => e.tipo === "trabalho");
  return {
    logradouro: String(row?.logradouro ?? "").trim(),
    enderecoId: row?.id != null ? String(row.id) : null,
  };
}

export async function loadVetCompleteProfile(
  vetId: string,
): Promise<VetCompleteProfileFormState> {
  const uid = encodeURIComponent(vetId);
  const [user, endRes] = await Promise.all([
    fetchJson<JsonVetUser>(`/users/${uid}`),
    loadVetEnderecoTrabalho(vetId),
  ]);
  let logradouro = endRes.logradouro;
  if (logradouro === "" && user.endereco_trabalho != null) {
    logradouro = String(user.endereco_trabalho).trim();
  }

  return {
    nome: String(user.nome ?? user.name ?? "").trim(),
    birthDateBr: formatIsoDateToBr(user.data_nascimento ?? undefined),
    crmv: String(user.crmv ?? "").trim(),
    cnpj: String(user.cnpj ?? "").trim(),
    logradouro,
    enderecoId: endRes.enderecoId,
    telefone: String(user.telefone ?? "").trim(),
  };
}

export type SaveVetProfilePayload = {
  nome: string;
  birthDateBr: string;
  crmv: string;
  cnpj: string;
  logradouro: string;
  telefone: string;
};

export type SaveVetCompleteProfileResult = {
  user: User & Record<string, unknown>;
  enderecoId: string | null;
};

export async function saveVetCompleteProfile(
  vetId: string,
  data: SaveVetProfilePayload,
  enderecoId: string | null,
): Promise<SaveVetCompleteProfileResult> {
  const iso = parseBirthBrToIso(data.birthDateBr);
  if (iso == null) {
    throw new Error("INVALID_DATE");
  }

  const uid = encodeURIComponent(vetId);
  const base = getJsonServerBaseUrl();
  const nomeTrim = data.nome.trim();
  const cnpjTrim = data.cnpj.trim();

  const userBody: Record<string, string> = {
    nome: nomeTrim,
    name: nomeTrim,
    crmv: data.crmv.trim(),
    data_nascimento: iso,
    telefone: data.telefone.trim(),
  };
  if (cnpjTrim.length > 0) {
    userBody.cnpj = cnpjTrim;
  }

  const updatedUser = await fetchJson<JsonVetUser>(`/users/${uid}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userBody),
  }).then((data) => {
    createNotification(
      vetId,
      "Atualização de perfil",
      "Seu perfil foi atualizado",
      "config",
    );
    return data;
  });

  const logradouro = data.logradouro.trim();
  const uidNum = Number.parseInt(String(vetId), 10);
  const usuarioIdBody = Number.isFinite(uidNum) ? uidNum : vetId;

  let nextEnderecoId = enderecoId;

  if (enderecoId != null) {
    const res = await fetch(
      `${base}/enderecos/${encodeURIComponent(enderecoId)}`,
      {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ logradouro }),
      },
    );
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
  } else {
    const res = await fetch(`${base}/enderecos`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuario_id: usuarioIdBody,
        tipo: "trabalho",
        logradouro,
      }),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const created = (await res.json()) as JsonEndereco;
    nextEnderecoId = created?.id != null ? String(created.id) : null;
  }

  return {
    user: updatedUser as User & Record<string, unknown>,
    enderecoId: nextEnderecoId,
  };
}
