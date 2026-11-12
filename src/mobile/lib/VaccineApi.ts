import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { Server } from "lucide-react-native";

export type JsonVacinaPayload = {
  pet_id: string | number;
  veterinario_id?: string | number | null;
  tipo: string;
  data_aplicacao: string; 
  data_reforco?: string | null;
  alerta_reforco?: boolean;
  observacao?: string | null;
};

export type JsonVacinaResponse = JsonVacinaPayload & {
  id: string | number;
};


export async function createVaccine(data: JsonVacinaPayload): Promise<JsonVacinaResponse> {
  const base = getJsonServerBaseUrl();
  console.log("Enviando dados para:", `${base}/vacinas`);
  
  //  POST para a rota /vacinas
  const res = await fetch(`${base}/vacinas`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    throw new Error(`Erro ao cadastrar vacina: HTTP ${res.status}`);
  }

  
  return res.json() as Promise<JsonVacinaResponse>;
}
export async function deleteVaccine(vaccineId: string) {
  const base = getJsonServerBaseUrl();

  const response = await fetch(`${base}/vacinas/${encodeURIComponent(vaccineId)}`, {
    method: 'DELETE',
  });

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return true;
}
export async function getVaccinesByPet(petId: string) {
  const base = getJsonServerBaseUrl();

 
  const response = await fetch(`${base}/vacinas?pet_id=${encodeURIComponent(petId)}`);

  if (!response.ok) {
    throw new Error(`HTTP_${response.status}`);
  }

  return response.json();
}


export const updateVaccine = async (id: string | number, data: any) => {
  try {
    
    const base = getJsonServerBaseUrl();
    
    const response = await fetch(`${base}/vacinas/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      throw new Error('Falha ao atualizar a vacina');
    }

    return await response.json();
  } catch (error) {
    console.error("Erro na API ao atualizar vacina:", error);
    throw error;
  }
};