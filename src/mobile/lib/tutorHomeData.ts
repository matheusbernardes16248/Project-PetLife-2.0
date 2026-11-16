import type { MyPetItem, PetProfile } from "@/data/pets";
import type { ImageSource } from "expo-image";
import type { ImageSourcePropType } from "react-native";
import api from "@/lib/api";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { loadTutorEnderecoResidencial } from "@/lib/tutorCompleteProfileApi";
import { formatIsoDateToBr } from "@/lib/tutorCompleteProfileApi";
import {
  getPet,
  isForbiddenError,
  isNotFoundError,
  listPets,
  type PetDto,
} from "@/lib/petApi";

export type JsonPet = PetDto;

type JsonVacina = {
  id: string | number;
  pet_id: string | number;
  tipo: string;
  data_aplicacao: string;
  data_proxima_dose?: string | null;
  alerta_reforco?: boolean;
};

type JsonTratamento = {
  id: string | number;
  pet_id: string | number;
  medicamento: string;
  dose: string;
  frequencia_horas?: number | null;
  ativo?: boolean;
};

type JsonDocumento = {
  id: string | number;
  pet_id: string | number;
  titulo: string;
  data_upload: string;
};

const PLACEHOLDER_IMAGES: ImageSource[] = [
  require("@/assets/images/pet-of-day.png"),
  require("@/assets/images/pet-mingau.png"),
];

export type HomeAlert = {
  id: string;
  pet: string;
  message: string;
  accent: "blue" | "pink";
};

export type HomeVetUpdate = {
  id: string;
  pet: string;
  description: string;
  date: string;
};

export type FeaturedPetHome = {
  id: string;
  name: string;
  breedAge: string;
  weightLabel: string;
  image: ImageSource;
  nextVaccineLine: string;
  medicationLine: string;
};

function nid(v: string | number): string {
  return String(v);
}

function formatDatePt(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTimePt(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function isInCurrentWeek(value: string | null | undefined): boolean {
  if (!value) return false;
  const d = new Date(value);
  const ms = d.getTime();
  if (Number.isNaN(ms)) return false;

  // Semana corrente: segunda-feira 00:00 até antes da próxima segunda.
  const now = new Date();
  const day = now.getDay(); // 0=dom .. 6=sab
  const offsetToMonday = (day + 6) % 7;

  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - offsetToMonday);

  const end = new Date(start);
  end.setDate(end.getDate() + 7);

  return ms >= start.getTime() && ms < end.getTime();
}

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

function petImage(p: JsonPet, index: number): ImageSource {
  const url = p.foto_url?.trim();
  if (url) return { uri: url };
  return petImageForIndex(index);
}

function truncate(s: string, max: number): string {
  const t = s.trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max - 1)}…`;
}

async function fetchJson<T>(path: string): Promise<T> {
  const base = getJsonServerBaseUrl();
  const res = await fetch(`${base}${path}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

function sortPets(pets: JsonPet[]): JsonPet[] {
  return [...pets].sort((a, b) => {
    const ta = a.criado_at ? new Date(a.criado_at).getTime() : 0;
    const tb = b.criado_at ? new Date(b.criado_at).getTime() : 0;
    if (ta !== tb) return ta - tb;
    return String(a.nome ?? "").localeCompare(String(b.nome ?? ""), "pt-BR");
  });
}

export type TutorPetListRow = {
  id: string;
  name: string;
  species: string;
  breed: string;
  age: string;
  weight: string;
  photo: ImageSource;
};

/** Lista de pets do tutor autenticado (API .NET). */
export async function fetchTutorPetsList(
  _tutorId?: string,
): Promise<TutorPetListRow[]> {
  const petsSorted = sortPets(await listPets());
  return petsSorted.map((p, i) => {
    const age = ageLabelFromBirth(p.data_nascimento ?? undefined);
    const peso = p.peso_kg != null ? Number(p.peso_kg) : null;
    return {
      id: nid(p.id),
      name: p.nome,
      species: p.especie,
      breed: p.raca ?? "—",
      age: age.length > 0 ? age : "—",
      weight: peso != null && !Number.isNaN(peso) ? `${peso}kg` : "—",
      photo: petImage(p, i),
    };
  });
}

function nextVaccineLineForPet(petId: string, vacinas: JsonVacina[]): string {
  const rows = vacinas.filter(
    (v) => nid(v.pet_id) === petId && v.data_proxima_dose,
  );
  if (rows.length === 0) {
    return "Sem próxima vacina agendada no prontuário.";
  }
  const sorted = [...rows].sort(
    (a, b) =>
      new Date(a.data_proxima_dose!).getTime() -
      new Date(b.data_proxima_dose!).getTime(),
  );
  const v = sorted[0];
  return `Próxima vacina (${v.tipo}): ${formatDatePt(v.data_proxima_dose!)}`;
}

function medicationLineForPet(
  petId: string,
  tratamentos: JsonTratamento[],
): string {
  const active = tratamentos.filter(
    (t) => nid(t.pet_id) === petId && t.ativo === true,
  );
  if (active.length === 0) {
    return "Sem medicamento em andamento.";
  }
  const t = active[0];
  const freq =
    t.frequencia_horas != null
      ? `a cada ${t.frequencia_horas}h`
      : "conforme prescrição";
  return `Medicamento em andamento: ${t.medicamento} (${t.dose}) — ${freq}`;
}

function mapPetToMyItem(p: JsonPet, index: number): MyPetItem {
  const id = nid(p.id);
  const age = ageLabelFromBirth(p.data_nascimento ?? undefined);
  const breed = p.raca ?? "—";
  const breedAge = age.length > 0 ? `${breed} • ${age}` : breed;
  const peso = p.peso_kg != null ? Number(p.peso_kg) : null;
  const weightLabel =
    peso != null && !Number.isNaN(peso) ? `Peso: ${peso} kg` : "Peso: —";

  return {
    id,
    name: p.nome,
    breedAge,
    weightLabel,
    image: petImage(p, index) as ImageSourcePropType,
  };
}

function buildFeatured(
  pet: JsonPet,
  index: number,
  vacinas: JsonVacina[],
  tratamentos: JsonTratamento[],
): FeaturedPetHome {
  const id = nid(pet.id);
  const age = ageLabelFromBirth(pet.data_nascimento ?? undefined);
  const breed = pet.raca ?? "—";
  const breedAge = age.length > 0 ? `${breed} • ${age}` : breed;
  const peso = pet.peso_kg != null ? Number(pet.peso_kg) : null;
  const weightLabel =
    peso != null && !Number.isNaN(peso) ? `Peso: ${peso} kg` : "Peso: —";

  return {
    id,
    name: pet.nome,
    breedAge,
    weightLabel,
    image: petImage(pet, index),
    nextVaccineLine: nextVaccineLineForPet(id, vacinas),
    medicationLine: medicationLineForPet(id, tratamentos),
  };
}

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function pickStr(...values: unknown[]): string | undefined {
  for (const value of values) {
    if (typeof value === "string" && value.trim()) return value;
  }
  return undefined;
}

async function apiList<T>(url: string, config?: object): Promise<T[]> {
  try {
    const res = await api.get<unknown>(url, config);
    return asArray<T>(res.data);
  } catch {
    return [];
  }
}

type ApiConsulta = {
  id: string | number;
  pet_id: string;
  veterinario_id?: string | null;
  data?: string;
  motivo?: string | null;
  descricao_clinica?: string | null;
  criado_em?: string;
};

type ApiEventoRotina = {
  id?: string;
  petId?: string;
  pet_id?: string;
  tipo?: string;
  dataHora?: string;
  data_hora?: string;
  servico?: string;
};

export async function fetchTutorHomeData(tutorId: string): Promise<{
  pets: MyPetItem[];
  featured: FeaturedPetHome | null;
  alerts: HomeAlert[];
  vetUpdates: HomeVetUpdate[];
}> {
  const pets = await listPets();
  if (pets.length === 0) {
    return { pets: [], featured: null, alerts: [], vetUpdates: [] };
  }

  const [rotinaAll, bundles] = await Promise.all([
    apiList<ApiEventoRotina>(
      `/api/EventosRotina/usuario/${encodeURIComponent(tutorId)}`,
    ),
    Promise.all(
      pets.map(async (pet) => {
        const id = nid(pet.id);
        const [vaccines, treatments, consultas, documents] = await Promise.all([
          apiList<JsonVacina>("/api/vaccines", { params: { pet_id: id } }),
          apiList<JsonTratamento>(`/api/treatments/pet/${id}`),
          apiList<ApiConsulta>("/api/consultas", { params: { pet_id: id } }),
          apiList<JsonDocumento>("/api/documents", { params: { pet_id: id } }),
        ]);
        return { pet, vaccines, treatments, consultas, documents };
      }),
    ),
  ]);

  const vacinas = bundles.flatMap((b) => b.vaccines);
  const tratamentos = bundles.flatMap((b) => b.treatments);
  const docs = bundles.flatMap((b) => b.documents);
  const consultas = bundles.flatMap((b) => b.consultas);

  const petById = new Map(pets.map((p) => [nid(p.id), p]));
  const petName = (pid: string) => petById.get(pid)?.nome ?? "Pet";

  const petsSorted = sortPets(pets);
  const myPets = petsSorted.map((p, i) => mapPetToMyItem(p, i));
  const featured = buildFeatured(petsSorted[0], 0, vacinas, tratamentos);

  const alerts: HomeAlert[] = [];

  for (const v of vacinas) {
    if (
      v.alerta_reforco &&
      v.data_proxima_dose &&
      isInCurrentWeek(v.data_proxima_dose)
    ) {
      alerts.push({
        id: `vac-${nid(v.id)}`,
        pet: petName(nid(v.pet_id)),
        message: `Reforço: ${v.tipo} · ${formatDatePt(v.data_proxima_dose)}`,
        accent: "blue",
      });
    }
  }

  for (const t of tratamentos) {
    if (t.ativo === true) {
      const freq =
        t.frequencia_horas != null
          ? `próximas doses a cada ${t.frequencia_horas}h`
          : "seguir prescrição veterinária";
      alerts.push({
        id: `trat-${nid(t.id)}`,
        pet: petName(nid(t.pet_id)),
        message: `${t.medicamento} (${t.dose}) — ${freq}`,
        accent: "pink",
      });
    }
  }

  for (const r of rotinaAll) {
    const dataHora = pickStr(r.dataHora, r.data_hora);
    const petId = pickStr(r.petId, r.pet_id);
    const tipo = pickStr(r.tipo, r.servico) ?? "Agendamento";
    if (!dataHora || !isInCurrentWeek(dataHora)) continue;
    alerts.push({
      id: `rot-${nid(r.id ?? petId ?? tipo)}`,
      pet: petName(nid(petId ?? "")),
      message: `${tipo} · ${formatDateTimePt(dataHora)}`,
      accent: "blue",
    });
  }

  type VetRow = HomeVetUpdate & { sortMs: number };

  const vetRows: VetRow[] = [];

  for (const v of vacinas) {
    if (!v.data_aplicacao) continue;
    const ms = new Date(v.data_aplicacao).getTime();
    vetRows.push({
      id: `vu-vac-${nid(v.id)}`,
      pet: petName(nid(v.pet_id)),
      description: `Vacina ${v.tipo} registrada`,
      date: formatDatePt(v.data_aplicacao),
      sortMs: Number.isNaN(ms) ? 0 : ms,
    });
  }

  for (const d of docs) {
    const upload = String(d.data_upload ?? "");
    const ms = new Date(upload).getTime();
    vetRows.push({
      id: `vu-doc-${nid(d.id)}`,
      pet: petName(nid(d.pet_id)),
      description: `Documento: ${d.titulo}`,
      date: formatDatePt(upload),
      sortMs: Number.isNaN(ms) ? 0 : ms,
    });
  }

  for (const c of consultas) {
    if (c.veterinario_id == null || String(c.veterinario_id).trim() === "") {
      continue;
    }
    const dateSrc = c.criado_em ?? c.data ?? "";
    const ms = new Date(dateSrc).getTime();
    const desc = c.motivo
      ? `Consulta: ${truncate(c.motivo, 72)}`
      : "Consulta registrada";
    vetRows.push({
      id: `vu-ev-${nid(c.id)}`,
      pet: petName(nid(c.pet_id)),
      description: desc,
      date: formatDatePt(dateSrc),
      sortMs: Number.isNaN(ms) ? 0 : ms,
    });
  }

  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
  const threeMonthsAgoMs = threeMonthsAgo.getTime();

  const recentVetRows = vetRows.filter((r) => r.sortMs >= threeMonthsAgoMs);
  recentVetRows.sort((a, b) => b.sortMs - a.sortMs);
  const vetUpdates: HomeVetUpdate[] = recentVetRows.slice(0, 8).map((row) => ({
    id: row.id,
    pet: row.pet,
    description: row.description,
    date: row.date,
  }));

  return {
    pets: myPets,
    featured,
    alerts: alerts.slice(0, 12),
    vetUpdates,
  };
}

type JsonTutorUserProfile = {
  id?: string | number;
  nome?: string;
  name?: string;
  email?: string;
  telefone?: string;
  cpf?: string | null;
  data_nascimento?: string | null;
  endereco?: string | null;
  foto_url?: string | null;
};

function dashTutorProfileField(s: string | null | undefined): string {
  const t = s != null ? String(s).trim() : "";
  return t.length > 0 ? t : "—";
}

export type TutorProfileScreenData = {
  displayName: string;
  cpf: string;
  birthDate: string;
  email: string;
  phone: string;
  address: string;
  /** URL da foto de perfil (Cloudinary), se existir. */
  fotoUrl: string | null;
  /** Mesma lógica dos alertas da home do tutor. */
  notificationCount: number;
};

/** Perfil do tutor na tela “Minha conta” + contagem de alertas (header). */
export async function fetchTutorProfileScreenData(
  tutorId: string,
): Promise<TutorProfileScreenData> {
  const tid = nid(tutorId);
  const [user, home, endRes] = await Promise.all([
    fetchJson<JsonTutorUserProfile>(`/users/${encodeURIComponent(tid)}`),
    fetchTutorHomeData(tid),
    loadTutorEnderecoResidencial(tid),
  ]);

  const displayName =
    dashTutorProfileField(user.nome) !== "—"
      ? String(user.nome).trim()
      : dashTutorProfileField(user.name);

  const birthRaw = user.data_nascimento;
  const birthDate =
    birthRaw != null && String(birthRaw).trim() !== ""
      ? formatIsoDateToBr(String(birthRaw))
      : "—";

  const fotoUrl =
    user.foto_url != null && String(user.foto_url).trim() !== ""
      ? String(user.foto_url).trim()
      : null;

  return {
    displayName,
    cpf: dashTutorProfileField(user.cpf),
    birthDate,
    email: dashTutorProfileField(user.email),
    phone: dashTutorProfileField(user.telefone),
    address: dashTutorProfileField(endRes.logradouro || user.endereco),
    fotoUrl,
    notificationCount: home.alerts.length,
  };
}

type JsonDiario = {
  id: string | number;
  pet_id: string | number;
  Registro?: string;
  data_registro?: string;
};

async function assemblePetProfile(p: JsonPet): Promise<PetProfile> {
  const pid = nid(p.id);
  const [vacinas, tratamentos, consultas, diarios] = await Promise.all([
    apiList<JsonVacina>("/api/vaccines", { params: { pet_id: pid } }),
    apiList<JsonTratamento>(`/api/treatments/pet/${pid}`),
    apiList<ApiConsulta>("/api/consultas", { params: { pet_id: pid } }),
    apiList<JsonDiario>("/api/diario-pet", { params: { pet_id: pid } }),
  ]);

  const consultasSorted = [...consultas].sort((a, b) => {
    const ta = new Date(a.criado_em ?? a.data ?? 0).getTime();
    const tb = new Date(b.criado_em ?? b.data ?? 0).getTime();
    return tb - ta;
  });
  const diariosSorted = [...diarios].sort((a, b) => {
    const ta = new Date(a.data_registro ?? 0).getTime();
    const tb = new Date(b.data_registro ?? 0).getTime();
    return tb - ta;
  });

  const latestConsulta = consultasSorted[0];
  const healthNote =
    pickStr(latestConsulta?.descricao_clinica, latestConsulta?.motivo) ??
    "Nenhum registro clínico recente.";

  const age = ageLabelFromBirth(p.data_nascimento ?? undefined);
  const breed = p.raca ?? "—";
  const breedAge = age.length > 0 ? `${breed} • ${age}` : breed;
  const peso = p.peso_kg != null ? Number(p.peso_kg) : null;
  const weightLabel =
    peso != null && !Number.isNaN(peso) ? `Peso: ${peso} kg` : "Peso: —";

  const chip =
    p.microchip != null && String(p.microchip).trim() !== ""
      ? String(p.microchip).trim()
      : "—";

  const vaccineList = [...vacinas]
    .sort(
      (a, b) =>
        new Date(b.data_aplicacao).getTime() -
        new Date(a.data_aplicacao).getTime(),
    )
    .slice(0, 8)
    .map((v) => ({
      name: v.tipo,
      date: formatDatePt(v.data_aplicacao),
      nextDose:
        v.data_proxima_dose != null && String(v.data_proxima_dose).trim() !== ""
          ? formatDatePt(String(v.data_proxima_dose))
          : undefined,
    }));

  return {
    id: pid,
    name: p.nome,
    species: p.especie,
    breed,
    ageLabel: age.length > 0 ? age : "—",
    breedAge,
    weightLabel,
    image: petImage(p, 0) as ImageSourcePropType,
    microchip: chip,
    vetName: "Não vinculado",
    vaccineCount: vacinas.length,
    medicineCount: tratamentos.filter((t) => t.ativo === true).length,
    healthNote,
    routineNote:
      diariosSorted[0]?.Registro ?? "Nenhuma anotação recente no diário.",
    nextVaccineLine: nextVaccineLineForPet(pid, vacinas),
    medicationLine: medicationLineForPet(pid, tratamentos),
    vaccineList,
    vaccineReminderCount: vacinas.filter((v) => v.alerta_reforco).length,
    diaryEntryCount: diarios.length,
  };
}

async function loadPetProfileOrNull(petId: string): Promise<PetProfile | null> {
  try {
    const pet = await getPet(petId);
    return assemblePetProfile(pet);
  } catch (error) {
    if (isForbiddenError(error) || isNotFoundError(error)) {
      return null;
    }
    throw error;
  }
}

/** Perfil completo do pet a partir da API .NET (tutor dono ou vet com share). */
export async function fetchPetProfileDetail(
  petId: string,
  _tutorId?: string,
): Promise<PetProfile | null> {
  return loadPetProfileOrNull(petId);
}

/** Perfil do pet para veterinário (o backend exige compartilhamento). */
export async function fetchPetProfileDetailForVet(
  petId: string,
  _vetId?: string,
): Promise<PetProfile | null> {
  return loadPetProfileOrNull(petId);
}
