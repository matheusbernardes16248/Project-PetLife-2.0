import type { User } from "@/contexts/userContext";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { createNotification } from "./createNotificationApi";

type JsonEndereco = {
  id: string | number;
  usuario_id: string | number;
  tipo: string;
  logradouro?: string | null;
};

type JsonTutorUser = {
  id: string | number;
  nome?: string;
  name?: string;
  email?: string;
  telefone?: string;
  cpf?: string | null;
  data_nascimento?: string | null;
  foto_url?: string | null;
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

export function formatIsoDateToBr(iso: string | null | undefined): string {
  if (iso == null || String(iso).trim() === "") {
    return "";
  }
  const s = String(iso).trim().slice(0, 10);
  const p = s.split("-");
  if (p.length !== 3) {
    return "";
  }
  const [y, m, d] = p;
  return `${d}/${m}/${y}`;
}

/** Converte `dd/mm/aaaa` em `yyyy-mm-dd` ou retorna null se inválido. */
export function parseBirthBrToIso(br: string): string | null {
  const t = br.trim();
  const m = t.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!m) {
    return null;
  }
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }
  const dt = new Date(year, month - 1, day);
  if (
    dt.getFullYear() !== year ||
    dt.getMonth() !== month - 1 ||
    dt.getDate() !== day
  ) {
    return null;
  }
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export type TutorCompleteProfileFormState = {
  nome: string;
  cpf: string;
  birthDateBr: string;
  email: string;
  telefone: string;
  logradouro: string;
  enderecoId: string | null;
  /** URL da foto de perfil (Cloudinary ou null). */
  foto_url: string | null;
};

/** Endereço residencial na coleção `enderecos` (json-server). */
export async function loadTutorEnderecoResidencial(
  tutorId: string,
): Promise<{ logradouro: string; enderecoId: string | null }> {
  let enderecos = await fetchJson<JsonEndereco[]>(
    `/enderecos?usuario_id=${encodeURIComponent(tutorId)}`,
  );
  if (!Array.isArray(enderecos)) {
    enderecos = [];
  }
  if (enderecos.length === 0) {
    const all = await fetchJson<JsonEndereco[]>("/enderecos");
    enderecos = Array.isArray(all)
      ? all.filter((e) => String(e.usuario_id) === String(tutorId))
      : [];
  }
  const res = enderecos.find((e) => e.tipo === "residencial");
  return {
    logradouro: String(res?.logradouro ?? "").trim(),
    enderecoId: res?.id != null ? String(res.id) : null,
  };
}

export async function loadTutorCompleteProfile(
  tutorId: string,
): Promise<TutorCompleteProfileFormState> {
  const uid = encodeURIComponent(tutorId);
  const [user, endRes] = await Promise.all([
    fetchJson<JsonTutorUser>(`/users/${uid}`),
    loadTutorEnderecoResidencial(tutorId),
  ]);
  const foto =
    user.foto_url != null && String(user.foto_url).trim() !== ""
      ? String(user.foto_url).trim()
      : null;
  return {
    nome: String(user.nome ?? user.name ?? "").trim(),
    cpf: String(user.cpf ?? "").trim(),
    birthDateBr: formatIsoDateToBr(user.data_nascimento ?? undefined),
    email: String(user.email ?? "").trim(),
    telefone: String(user.telefone ?? "").trim(),
    logradouro: endRes.logradouro,
    enderecoId: endRes.enderecoId,
    foto_url: foto,
  };
}

export type SaveTutorProfilePayload = {
  nome: string;
  cpf: string;
  birthDateBr: string;
  email: string;
  telefone: string;
  logradouro: string;
  /** Quando definido, atualiza a foto de perfil no usuário (URL Cloudinary). */
  foto_url?: string | null;
};

export type SaveTutorCompleteProfileResult = {
  user: User & Record<string, unknown>;
  enderecoId: string | null;
};

/**
 * Atualiza usuário (PATCH) e endereço residencial (PATCH ou POST).
 * Retorna o usuário e o id do endereço (útil após o primeiro POST).
 */
export async function saveTutorCompleteProfile(
  tutorId: string,
  data: SaveTutorProfilePayload,
  enderecoId: string | null,
): Promise<SaveTutorCompleteProfileResult> {
  const iso = parseBirthBrToIso(data.birthDateBr);
  if (iso == null) {
    throw new Error("INVALID_DATE");
  }

  const uid = encodeURIComponent(tutorId);
  const base = getJsonServerBaseUrl();
  const nomeTrim = data.nome.trim();

  const userBody: Record<string, unknown> = {
    nome: nomeTrim,
    name: nomeTrim,
    email: data.email.trim(),
    telefone: data.telefone.trim(),
    cpf: data.cpf.trim(),
    data_nascimento: iso,
  };
  if (data.foto_url !== undefined) {
    userBody.foto_url = data.foto_url;
  }

  const updatedUser = await fetchJson<JsonTutorUser>(`/users/${uid}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(userBody),
  }).then((data) => {
    createNotification(
      tutorId,
      "Atualização de perfil",
      "Seu perfil foi atualizado",
      "config",
    );
    return data;
  });

  const logradouro = data.logradouro.trim();
  const uidNum = Number.parseInt(String(tutorId), 10);
  const usuarioIdBody = Number.isFinite(uidNum) ? uidNum : tutorId;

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
        tipo: "residencial",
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
