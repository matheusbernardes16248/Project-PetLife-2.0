import type { MyPetItem, PetProfile } from "@/data/pets";
import type { ImageSource } from "expo-image";
import type { ImageSourcePropType } from "react-native";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { loadTutorEnderecoResidencial } from "@/lib/tutorCompleteProfileApi";
import { formatIsoDateToBr } from "@/lib/tutorCompleteProfileApi";
import { createNotification } from "./createNotificationApi";

export type JsonPet = {
  id: string | number;
  tutor_id: string | number;
  nome: string;
  peso_kg?: number | null;
  data_nascimento?: string | null;
  especie: string;
  raca?: string | null;
  foto_url?: string | null;
  microchip?: string | null;
};

/** Campos editáveis enviados no PATCH de /pets/:id (sem tutor_id / criado_at). */
export type TutorPetUpdateBody = {
  nome: string;
  especie: string;
  raca: string | null;
  peso_kg: number | null;
  data_nascimento: string | null;
  microchip: string | null;
  foto_url: string | null;
};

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

type JsonDoseAdministrada = {
  id: string | number;
  tratamento_id: string | number;
};

type JsonEventoRotina = {
  id: string | number;
  pet_id: string | number;
  servico: string;
  data_hora: string;
};

type JsonEventoMedico = {
  id: string | number;
  pet_id: string | number;
  veterinario_id?: string | number | null;
  tipo: string;
  descricao?: string | null;
  data_evento: string;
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

async function loadPetsForTutor(tutorId: string): Promise<JsonPet[]> {
  const tid = nid(tutorId);
  let pets = await fetchJson<JsonPet[]>(
    `/pets?tutor_id=${encodeURIComponent(tid)}`,
  );
  if (!Array.isArray(pets)) {
    pets = [];
  }
  if (pets.length === 0) {
    const all = await fetchJson<JsonPet[]>("/pets");
    pets = Array.isArray(all)
      ? all.filter((p) => String(p.tutor_id) === tid)
      : [];
  }
  return pets;
}

type JsonResourceIdRow = {
  id: string | number;
};

async function deleteResourceRows(
  base: string,
  path: string,
  rows: JsonResourceIdRow[],
): Promise<void> {
  for (const row of rows) {
    const id = encodeURIComponent(nid(row.id));
    const res = await fetch(`${base}${path}/${id}`, { method: "DELETE" });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
  }
}

/** Exclui pet do tutor e seus registros relacionados no JSON Server. */
export async function deleteTutorPetCascade(
  petId: string,
  tutorId: string,
): Promise<void> {
  const pid = nid(petId);
  const tid = nid(tutorId);
  const base = getJsonServerBaseUrl();

  const petRes = await fetch(`${base}/pets/${encodeURIComponent(pid)}`);
  if (!petRes.ok) {
    throw new Error(`HTTP ${petRes.status}`);
  }
  const pet = (await petRes.json()) as JsonPet;
  if (nid(pet.tutor_id) !== tid) {
    throw new Error("FORBIDDEN");
  }

  const [
    vacinasAll,
    tratamentosAll,
    diarioAll,
    docsAll,
    rotinaAll,
    eventosAll,
    compsAll,
    dosesAll,
  ] = await Promise.all([
    fetchJson<JsonVacina[]>("/vacinas"),
    fetchJson<JsonTratamento[]>("/tratamentos"),
    fetchJson<JsonDiario[]>("/diario_pet"),
    fetchJson<JsonDocumento[]>("/documentos"),
    fetchJson<JsonEventoRotina[]>("/eventos_rotina"),
    fetchJson<JsonEventoMedico[]>("/eventos_medicos"),
    fetchJson<JsonCompart[]>("/compartilhamentos"),
    fetchJson<JsonDoseAdministrada[]>("/doses_administradas"),
  ]);

  const tratamentos = tratamentosAll.filter((t) => nid(t.pet_id) === pid);
  const tratamentoIds = new Set(tratamentos.map((t) => nid(t.id)));
  const doses = dosesAll.filter((d) => tratamentoIds.has(nid(d.tratamento_id)));

  await deleteResourceRows(
    base,
    "/vacinas",
    vacinasAll.filter((v) => nid(v.pet_id) === pid),
  );
  await deleteResourceRows(base, "/doses_administradas", doses);
  await deleteResourceRows(base, "/tratamentos", tratamentos);
  await deleteResourceRows(
    base,
    "/diario_pet",
    diarioAll.filter((d) => nid(d.pet_id) === pid),
  );
  await deleteResourceRows(
    base,
    "/documentos",
    docsAll.filter((d) => nid(d.pet_id) === pid),
  );
  await deleteResourceRows(
    base,
    "/eventos_rotina",
    rotinaAll.filter((e) => nid(e.pet_id) === pid),
  );
  await deleteResourceRows(
    base,
    "/eventos_medicos",
    eventosAll.filter((e) => nid(e.pet_id) === pid),
  );
  await deleteResourceRows(
    base,
    "/compartilhamentos",
    compsAll.filter((c) => nid(c.pet_id) === pid),
  );

  const deletePetRes = await fetch(`${base}/pets/${encodeURIComponent(pid)}`, {
    method: "DELETE",
  });
  if (!deletePetRes.ok) {
    throw new Error(`HTTP ${deletePetRes.status}`);
  }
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

/** Lista de pets do tutor (JSON Server), para telas como “Meus Pets”. */
export async function fetchTutorPetsList(
  tutorId: string,
): Promise<TutorPetListRow[]> {
  const pets = await loadPetsForTutor(tutorId);
  const petsSorted = [...pets].sort(
    (a, b) => Number(nid(a.id)) - Number(nid(b.id)),
  );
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

export async function fetchTutorHomeData(tutorId: string): Promise<{
  pets: MyPetItem[];
  featured: FeaturedPetHome | null;
  alerts: HomeAlert[];
  vetUpdates: HomeVetUpdate[];
}> {
  const pets = await loadPetsForTutor(tutorId);
  if (pets.length === 0) {
    return { pets: [], featured: null, alerts: [], vetUpdates: [] };
  }

  const petIds = new Set(pets.map((p) => nid(p.id)));

  const [vacinasAll, tratamentosAll, rotinaAll, eventosAll, docsAll] =
    await Promise.all([
      fetchJson<JsonVacina[]>("/vacinas"),
      fetchJson<JsonTratamento[]>("/tratamentos"),
      fetchJson<JsonEventoRotina[]>("/eventos_rotina"),
      fetchJson<JsonEventoMedico[]>("/eventos_medicos"),
      fetchJson<JsonDocumento[]>("/documentos"),
    ]);

  const vacinas = vacinasAll.filter((v) => petIds.has(nid(v.pet_id)));
  const tratamentos = tratamentosAll.filter((t) => petIds.has(nid(t.pet_id)));
  const rotina = rotinaAll.filter((e) => petIds.has(nid(e.pet_id)));
  const eventos = eventosAll.filter((e) => petIds.has(nid(e.pet_id)));
  const docs = docsAll.filter((d) => petIds.has(nid(d.pet_id)));

  const petById = new Map(pets.map((p) => [nid(p.id), p]));
  const petName = (pid: string) => petById.get(pid)?.nome ?? "Pet";

  const petsSorted = [...pets].sort(
    (a, b) => Number(nid(a.id)) - Number(nid(b.id)),
  );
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

  for (const r of rotina) {
    if (!isInCurrentWeek(r.data_hora)) continue;
    alerts.push({
      id: `rot-${nid(r.id)}`,
      pet: petName(nid(r.pet_id)),
      message: `${r.servico} · ${formatDateTimePt(r.data_hora)}`,
      accent: "blue",
    });
  }

  type VetRow = HomeVetUpdate & { sortMs: number };

  const vetRows: VetRow[] = [];

  for (const v of vacinas) {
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
    const ms = new Date(d.data_upload).getTime();
    vetRows.push({
      id: `vu-doc-${nid(d.id)}`,
      pet: petName(nid(d.pet_id)),
      description: `Documento: ${d.titulo}`,
      date: formatDatePt(d.data_upload),
      sortMs: Number.isNaN(ms) ? 0 : ms,
    });
  }

  for (const ev of eventos) {
    if (ev.veterinario_id == null) continue;
    const ms = new Date(ev.data_evento).getTime();
    const label =
      ev.tipo === "consulta"
        ? "Consulta"
        : ev.tipo === "cirurgia"
          ? "Cirurgia"
          : ev.tipo === "internacao"
            ? "Internação"
            : "Registro clínico";
    const desc = ev.descricao
      ? `${label}: ${truncate(ev.descricao, 72)}`
      : `${label} registrada`;
    vetRows.push({
      id: `vu-ev-${nid(ev.id)}`,
      pet: petName(nid(ev.pet_id)),
      description: desc,
      date: formatDatePt(ev.data_evento),
      sortMs: Number.isNaN(ms) ? 0 : ms,
    });
  }

  // Limitar atualizações do veterinário aos últimos 3 meses.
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

type JsonCompart = {
  id: string | number;
  pet_id: string | number;
  veterinario_id: string | number;
};

type JsonUserRow = {
  id: string | number;
  name?: string;
  nome?: string;
};

async function assemblePetProfileFromJson(
  p: JsonPet,
  pid: string,
): Promise<PetProfile> {
  const [
    vacinasAll,
    tratamentosAll,
    eventosAll,
    diariosAll,
    compsAll,
    usersAll,
  ] = await Promise.all([
    fetchJson<JsonVacina[]>("/vacinas"),
    fetchJson<JsonTratamento[]>("/tratamentos"),
    fetchJson<JsonEventoMedico[]>("/eventos_medicos"),
    fetchJson<JsonDiario[]>("/diario_pet"),
    fetchJson<JsonCompart[]>("/compartilhamentos"),
    fetchJson<JsonUserRow[]>("/users"),
  ]);

  const vacinas = vacinasAll.filter((v) => nid(v.pet_id) === pid);
  const tratamentos = tratamentosAll.filter((t) => nid(t.pet_id) === pid);
  const eventos = eventosAll
    .filter((e) => nid(e.pet_id) === pid)
    .sort(
      (a, b) =>
        new Date(b.data_evento).getTime() - new Date(a.data_evento).getTime(),
    );
  const diarios = diariosAll
    .filter((d) => nid(d.pet_id) === pid)
    .sort((a, b) => {
      const ta = new Date(a.data_registro ?? 0).getTime();
      const tb = new Date(b.data_registro ?? 0).getTime();
      return tb - ta;
    });
  const comps = compsAll.filter((c) => nid(c.pet_id) === pid);

  const userById = new Map(
    usersAll.map((u) => [nid(u.id), u.name ?? u.nome ?? "Profissional"]),
  );
  const firstVetId = comps[0]?.veterinario_id;
  const vetName =
    firstVetId != null
      ? (userById.get(nid(firstVetId)) ?? "Veterinário")
      : "Não vinculado";

  const age = ageLabelFromBirth(p.data_nascimento ?? undefined);
  const breed = p.raca ?? "—";
  const breedAge = age.length > 0 ? `${breed} • ${age}` : breed;
  const peso = p.peso_kg != null ? Number(p.peso_kg) : null;
  const weightLabel =
    peso != null && !Number.isNaN(peso) ? `Peso: ${peso} kg` : "Peso: —";

  const nPid = Number.parseInt(pid, 10);
  const imgIdx = Number.isFinite(nPid)
    ? Math.abs(nPid) % PLACEHOLDER_IMAGES.length
    : 0;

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

  const vaccineReminderCount = vacinas.filter((v) => v.alerta_reforco).length;
  const diaryEntryCount = diarios.length;

  return {
    id: pid,
    name: p.nome,
    species: p.especie,
    breed,
    ageLabel: age.length > 0 ? age : "—",
    breedAge,
    weightLabel,
    image: petImage(p, imgIdx) as ImageSourcePropType,
    microchip: chip,
    vetName,
    vaccineCount: vacinas.length,
    medicineCount: tratamentos.filter((t) => t.ativo === true).length,
    healthNote: eventos[0]?.descricao ?? "Nenhum registro clínico recente.",
    routineNote: diarios[0]?.Registro ?? "Nenhuma anotação recente no diário.",
    nextVaccineLine: nextVaccineLineForPet(pid, vacinas),
    medicationLine: medicationLineForPet(pid, tratamentos),
    vaccineList,
    vaccineReminderCount,
    diaryEntryCount,
  };
}

/** Linha bruta do pet no JSON Server (valida tutor_id). */
export async function fetchTutorPetRow(
  petId: string,
  tutorId: string,
): Promise<JsonPet | null> {
  const pid = nid(petId);
  const tid = nid(tutorId);
  const base = getJsonServerBaseUrl();
  const res = await fetch(`${base}/pets/${encodeURIComponent(pid)}`);
  if (!res.ok) {
    return null;
  }
  const p = (await res.json()) as JsonPet;
  if (String(p.tutor_id) !== tid) {
    return null;
  }
  return p;
}

/** Atualiza pet do tutor (confere tutor_id antes do PATCH). */
export async function updateTutorPet(
  petId: string,
  tutorId: string,
  body: TutorPetUpdateBody,
): Promise<void> {
  const pid = nid(petId);
  const tid = nid(tutorId);
  const base = getJsonServerBaseUrl();

  const petRes = await fetch(`${base}/pets/${encodeURIComponent(pid)}`);
  if (!petRes.ok) {
    throw new Error(`HTTP ${petRes.status}`);
  }
  const existing = (await petRes.json()) as JsonPet;
  if (String(existing.tutor_id) !== tid) {
    throw new Error("FORBIDDEN");
  }

  const patch: Record<string, unknown> = {
    nome: body.nome,
    especie: body.especie,
    raca: body.raca,
    peso_kg: body.peso_kg,
    data_nascimento: body.data_nascimento,
    microchip: body.microchip,
    foto_url: body.foto_url,
  };

  fetch(`${base}/pets/${encodeURIComponent(pid)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  })
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }
    })
    .then(() => {
      createNotification(
        tutorId,
        "Edição de pet",
        `O cadastro do pet ${body.nome} foi editado`,
        "pet",
      );
    });
}

/** Perfil completo de um pet a partir do JSON Server (valida tutor_id). */
export async function fetchPetProfileDetail(
  petId: string,
  tutorId: string,
): Promise<PetProfile | null> {
  const pid = nid(petId);
  const tid = nid(tutorId);
  const base = getJsonServerBaseUrl();
  const res = await fetch(`${base}/pets/${encodeURIComponent(pid)}`);
  if (!res.ok) {
    return null;
  }
  const p = (await res.json()) as JsonPet;
  if (String(p.tutor_id) !== tid) {
    return null;
  }

  return assemblePetProfileFromJson(p, pid);
}

/** Perfil do pet para veterinário (exige compartilhamento com veterinario_id). */
export async function fetchPetProfileDetailForVet(
  petId: string,
  vetId: string,
): Promise<PetProfile | null> {
  const pid = nid(petId);
  const vid = nid(vetId);
  const base = getJsonServerBaseUrl();
  const res = await fetch(`${base}/pets/${encodeURIComponent(pid)}`);
  if (!res.ok) {
    return null;
  }
  const p = (await res.json()) as JsonPet;

  const compsAll = await fetchJson<JsonCompart[]>("/compartilhamentos");
  const allowed = compsAll.some(
    (c) => nid(c.pet_id) === pid && nid(c.veterinario_id) === vid,
  );
  if (!allowed) {
    return null;
  }

  return assemblePetProfileFromJson(p, pid);
}
