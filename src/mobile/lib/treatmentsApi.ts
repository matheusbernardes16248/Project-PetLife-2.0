
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
const BASE_URL = getJsonServerBaseUrl();
console.log(" BASE_URL:", BASE_URL);

export interface TreatmentPayload {
  pet_id: string | number;
  veterinario_id: string | number | null;
  medicamento: string;
  dose: string;
  frequencia_horas: number | null;
  data_inicio: string; 
  data_fim: string | null;
  ativo: boolean;
  recorrencia?: string | null;
  ciclos?: number | null;
  historico_doses?: any;
}

export interface Treatment extends TreatmentPayload {
 id: string | number;
}


export async function getTreatmentsByPet(petId: string) {
  const response = await fetch(`${BASE_URL}/tratamentos`);
  const data = await response.json();

  return data.filter(
    (item: any) => String(item.pet_id) === String(petId)
  );
}

export async function createTreatment(data: TreatmentPayload): Promise<Treatment> {
  console.log("ENVIANDO TRATAMENTO:", data);

  const response = await fetch(`${BASE_URL}/tratamentos`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  console.log(" STATUS:", response.status);

  if (!response.ok) {
    const errorText = await response.text();
    console.log(" ERRO DETALHADO:", errorText);
    throw new Error('Erro ao salvar tratamento');
  }

  const result = await response.json();
  console.log(" SALVO:", result);

  return result;
}

export async function updateTreatment(id: string | number, data: TreatmentPayload) {
  const response = await fetch(`${BASE_URL}/tratamentos/${id}`, {
    method: 'PUT', // ou 'PATCH' se quiser atualizar apenas alguns campos
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Erro ao atualizar tratamento');
  return response.json();
}

export async function deleteTreatment(id: string | number) {
  const response = await fetch(`${BASE_URL}/tratamentos/${id}`, {
    method: 'DELETE',
  });
  
  if (!response.ok) throw new Error('Erro ao deletar tratamento');
  return response.json();
}