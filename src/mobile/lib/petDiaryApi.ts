import { getJsonServerBaseUrl } from '@/lib/jsonServerBaseUrl';

export interface DiaryEntry {
  id: string;
  pet_id: string | number;
  Registro: string;
  data_registro: string;
  tags?: string[];
  suspeita?: string;
  usuario_id?: string | number;
  perfil_autor?: 'tutor' | 'veterinario';
}

export interface DiaryEntryPayload {
  pet_id: string | number;
  data_registro: string;
  tags: string[];
  Registro: string;
  suspeita?: string;
  usuario_id?: string | number;
  perfil_autor?: 'tutor' | 'veterinario';
}

export async function getDiaryByPet(petId: string): Promise<DiaryEntry[]> {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/diario_pet`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  const data = await response.json();

  return (Array.isArray(data) ? data : []).filter(
    (item) => String(item.pet_id) === String(petId),
  );
}

export async function getDiaryEntryById(entryId: string): Promise<DiaryEntry> {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/diario_pet/${encodeURIComponent(entryId)}`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}

export async function createDiaryEntry(data: DiaryEntryPayload): Promise<DiaryEntry> {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/diario_pet`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}

export async function updateDiaryEntry(
  entryId: string,
  data: DiaryEntryPayload,
): Promise<DiaryEntry> {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/diario_pet/${encodeURIComponent(entryId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}

export async function deleteDiaryEntry(entryId: string): Promise<true> {
  const base = getJsonServerBaseUrl();

  const response = await fetch(
    `${base}/diario_pet/${encodeURIComponent(entryId)}`,
    { method: 'DELETE' },
  );

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return true;
}
