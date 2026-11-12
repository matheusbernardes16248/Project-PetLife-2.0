import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { loadVetEnderecoTrabalho } from "@/lib/vetCompleteProfileApi";
import type { ImageSource } from "expo-image";
import { formatIsoDateToBr } from "@/lib/tutorCompleteProfileApi";

type JsonCompartilhamento = {
  id: string | number;
  pet_id: string | number;
  veterinario_id: string | number;
};

type JsonPet = {
  id: string | number;
  tutor_id: string | number;
  nome: string;
  peso_kg?: number | null;
  data_nascimento?: string | null;
  especie: string;
  raca?: string | null;
  foto_url?: string | null;
};

type JsonUser = {
  id?: string | number;
  nome?: string;
  name?: string;
};

type JsonVetUserRow = {
  id?: string | number;
  nome?: string;
  name?: string;
  email?: string;
  telefone?: string;
  crmv?: string | null;
  data_nascimento?: string | null;
  cnpj?: string | null;
  endereco_trabalho?: string | null;
  endereco?: string | null;
};

type JsonVacina = {
  pet_id: string | number;
  veterinario_id?: string | number | null;
  alerta_reforco?: boolean;
};

const PLACEHOLDER_IMAGES: ImageSource[] = [
  require("@/assets/images/pet-of-day.png"),
  require("@/assets/images/pet-mingau.png"),
];

function ageLabelFromBirth(iso: string | null | undefined): string {
  if (!iso) return "";
  const birth = new Date(iso);
  if (Number.isNaN(birth.getTime())) return "";
  const now = new Date();
  let years = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
    years--;
  }
  if (years <= 0) return "menos de 1 ano";
  return `${years} ${years === 1 ? "ano" : "anos"}`;
}

function petImageForIndex(index: number): ImageSource {
  return PLACEHOLDER_IMAGES[index % PLACEHOLDER_IMAGES.length];
}

async function fetchJson<T>(path: string): Promise<T> {
  const base = getJsonServerBaseUrl();
  const res = await fetch(`${base}${path}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export type VetPatientRow = {
  id: string;
  name: string;
  species: string;
  breed: string;
  age: string;
  weight: string;
  tutor: string;
  photo: ImageSource;
};

export type VetHomeData = {
  patients: VetPatientRow[];
  /** Vacinas com alerta de reforço registradas por este veterinário. */
  vaccineReminderCount: number;
};

async function loadSharesForVet(vetId: string): Promise<JsonCompartilhamento[]> {
  const vid = String(vetId);
  let rows = await fetchJson<JsonCompartilhamento[]>(
    `/compartilhamentos?veterinario_id=${encodeURIComponent(vid)}`,
  );
  if (!Array.isArray(rows)) {
    rows = [];
  }
  if (rows.length === 0) {
    const all = await fetchJson<JsonCompartilhamento[]>("/compartilhamentos");
    rows = Array.isArray(all)
      ? all.filter((c) => String(c.veterinario_id) === vid)
      : [];
  }
  return rows;
}

async function loadVacinasForVet(vetId: string): Promise<JsonVacina[]> {
  const vid = String(vetId);
  let rows = await fetchJson<JsonVacina[]>(
    `/vacinas?veterinario_id=${encodeURIComponent(vid)}`,
  );
  if (!Array.isArray(rows)) {
    rows = [];
  }
  if (rows.length === 0) {
    const all = await fetchJson<JsonVacina[]>("/vacinas");
    rows = Array.isArray(all)
      ? all.filter((v) => String(v.veterinario_id ?? "") === vid)
      : [];
  }
  return rows;
}

function formatBirthPtBr(iso: string | null | undefined): string {
  if (iso == null || String(iso).trim() === "") {
    return "—";
  }
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) {
    return String(iso);
  }
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function dashText(s: string | null | undefined): string {
  const t = s != null ? String(s).trim() : "";
  return t.length > 0 ? t : "—";
}

export type VetProfileScreenData = {
  displayName: string;
  birthDate: string;
  crmv: string;
  cnpj: string;
  workAddress: string;
  email: string;
  phone: string;
  notificationCount: number;
};

/** Dados do usuário veterinário + contagem de alertas de vacina (header). */
export async function fetchVetProfileScreenData(
  vetId: string,
): Promise<VetProfileScreenData> {
  const id = String(vetId);
  const [user, vacinas, endRes] = await Promise.all([
    fetchJson<JsonVetUserRow>(`/users/${encodeURIComponent(id)}`),
    loadVacinasForVet(id),
    loadVetEnderecoTrabalho(id),
  ]);

  const displayName =
    dashText(user.nome) !== "—"
      ? String(user.nome).trim()
      : dashText(user.name);

  const workAddressRaw =
    endRes.logradouro.trim() ||
    String(user.endereco_trabalho ?? "").trim() ||
    String(user.endereco ?? "").trim();
  const workAddress = dashText(workAddressRaw);

  const vaccineReminderCount = vacinas.filter((v) => v.alerta_reforco).length;

  return {
    displayName,
    birthDate: formatIsoDateToBr(user.data_nascimento ?? undefined),
    crmv: user.crmv != null ? dashText(user.crmv) : "—",
    cnpj: dashText(user.cnpj),
    workAddress,
    email: dashText(user.email),
    phone: dashText(user.telefone),
    notificationCount: vaccineReminderCount,
  };
}

/** Pacientes com prontuário compartilhado com o veterinário + contagem de alertas de vacina. */
export async function fetchVetHomeData(vetId: string): Promise<VetHomeData> {
  const shares = await loadSharesForVet(vetId);
  const petIdSet = new Set<string>();
  for (const s of shares) {
    petIdSet.add(String(s.pet_id));
  }
  const petIds = [...petIdSet];

  const pets: JsonPet[] = [];
  for (const pid of petIds) {
    try {
      const p = await fetchJson<JsonPet>(
        `/pets/${encodeURIComponent(pid)}`,
      );
      if (p && typeof p === "object" && "id" in p) {
        pets.push(p);
      }
    } catch {
      /* pet removido ou id inconsistente */
    }
  }

  pets.sort((a, b) =>
    String(a.nome).localeCompare(String(b.nome), "pt-BR"),
  );

  const tutorIds = [...new Set(pets.map((p) => String(p.tutor_id)))];
  const tutorMap = new Map<string, string>();
  await Promise.all(
    tutorIds.map(async (tid) => {
      try {
        const u = await fetchJson<JsonUser>(
          `/users/${encodeURIComponent(tid)}`,
        );
        const label =
          (u?.nome && String(u.nome).trim()) ||
          (u?.name && String(u.name).trim()) ||
          `Tutor #${tid}`;
        tutorMap.set(tid, label);
      } catch {
        tutorMap.set(tid, `Tutor #${tid}`);
      }
    }),
  );

  const vacinas = await loadVacinasForVet(vetId);
  const vaccineReminderCount = vacinas.filter((v) => v.alerta_reforco).length;

  const patients: VetPatientRow[] = pets.map((p, i) => {
    const age = ageLabelFromBirth(p.data_nascimento ?? undefined);
    const peso = p.peso_kg != null ? Number(p.peso_kg) : null;
    return {
      id: String(p.id),
      name: p.nome,
      species: p.especie,
      breed: p.raca?.trim() ? String(p.raca) : "—",
      age: age.length > 0 ? age : "—",
      weight:
        peso != null && !Number.isNaN(peso) ? `${peso}kg` : "—",
      tutor: tutorMap.get(String(p.tutor_id)) ?? "—",
      photo: petImageForIndex(i),
    };
  });

  return { patients, vaccineReminderCount };
}
