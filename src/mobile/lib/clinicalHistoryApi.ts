import { getJsonServerBaseUrl } from '@/lib/jsonServerBaseUrl';

export interface ClinicalHistoryPayload {
  pet_id: string | number;
  usuario_id: string | number;
  perfil_autor: 'tutor' | 'veterinario';
  veterinario_id: string | number | null;
  tipo: string;
  descricao: string;
  data_evento: string;
}

export interface ClinicalDocumentPayload {
  pet_id: string | number;
  evento_medico_id: string | number;
  usuario_id: string | number;
  titulo: string;
  tipo_doc: string;
  arquivo_url: string;
  data_upload: string;
}

export async function getClinicalHistoryByPet(petId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/eventos_medicos`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  const data = await response.json();

  return (Array.isArray(data) ? data : []).filter(
    (item) => String(item.pet_id) === String(petId),
  );
}

export async function getClinicalHistoryById(eventId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/eventos_medicos/${encodeURIComponent(eventId)}`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}

export async function getPetById(petId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/pets/${encodeURIComponent(petId)}`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}

export async function createClinicalHistory(data: ClinicalHistoryPayload) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/eventos_medicos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}

export async function updateClinicalHistory(
  eventId: string,
  data: ClinicalHistoryPayload,
) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/eventos_medicos/${encodeURIComponent(eventId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}

export async function deleteClinicalHistory(eventId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/eventos_medicos/${encodeURIComponent(eventId)}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return true;
}

export async function createClinicalDocument(data: ClinicalDocumentPayload) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/documentos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}

export async function getDocumentsByEvent(eventId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(
    `${base}/documentos?evento_medico_id=${encodeURIComponent(eventId)}`,
  );

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}

export async function deleteDocumentsByEvent(eventId: string) {
  const base = getJsonServerBaseUrl();

  const docs = await getDocumentsByEvent(eventId);

  await Promise.all(
    (Array.isArray(docs) ? docs : []).map(async (doc) => {
      const response = await fetch(
        `${base}/documentos/${encodeURIComponent(String(doc.id))}`,
        {
          method: 'DELETE',
        },
      );

      if (!response.ok) {
        throw new Error(`HTTP_${response.status}`);
      }
    }),
  );

  return true;
}

export async function deleteClinicalDocument(documentId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/documentos/${documentId}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error('Erro ao excluir documento clínico.');
  }
}