import type { DocumentPickerAsset } from "expo-document-picker";
import { api } from "@/lib/api";
import type { Consulta, StatusConsulta, Vacina } from "@/lib/agendaSaudeApi";

export type ConsultaClinica = Consulta & {
  descricao_clinica?: string | null;
  peso_kg?: number | null;
  temperatura_c?: number | null;
  diagnostico?: string | null;
  conduta?: string | null;
  retorno_previsto?: string | null;
};

export type VacinaClinica = Vacina & {
  laboratorio?: string | null;
  dose?: string | null;
  via_administracao?: string | null;
  local_aplicacao?: string | null;
  situacao?: string | null;
  comprovante_url?: string | null;
  criado_at?: string;
};

export type DocumentoClinico = {
  id: string;
  pet_id: string;
  usuario_id: string;
  perfil_autor?: string | null;
  consulta_id?: string | null;
  titulo: string;
  tipo_doc?: string | null;
  arquivo_url: string;
  data_upload?: string;
};

function asArray<T>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

export async function buscarConsultasClinicas(
  petId: string,
): Promise<ConsultaClinica[]> {
  const response = await api.get<unknown>("/api/consultas", {
    params: { pet_id: petId },
  });
  return asArray<ConsultaClinica>(response.data);
}

export async function buscarConsultaClinica(
  id: string,
): Promise<ConsultaClinica> {
  const response = await api.get<ConsultaClinica>(
    `/api/consultas/${encodeURIComponent(id)}`,
  );
  return response.data;
}

export async function buscarVacinasClinicas(
  petId: string,
): Promise<VacinaClinica[]> {
  const response = await api.get<unknown>("/api/vaccines", {
    params: { pet_id: petId },
  });
  return asArray<VacinaClinica>(response.data);
}

export async function buscarVacinaClinica(id: string): Promise<VacinaClinica> {
  const response = await api.get<VacinaClinica>(
    `/api/vaccines/${encodeURIComponent(id)}`,
  );
  return response.data;
}

export async function criarConsultaClinica(
  payload: Omit<ConsultaClinica, "id">,
): Promise<ConsultaClinica> {
  const response = await api.post<ConsultaClinica>("/api/consultas", payload);
  return response.data;
}

export async function atualizarConsultaClinica(
  id: string,
  payload: Partial<ConsultaClinica> & { solicitante_id: string },
): Promise<ConsultaClinica> {
  const response = await api.put<ConsultaClinica>(
    `/api/consultas/${encodeURIComponent(id)}`,
    payload,
  );
  return response.data;
}

export async function atualizarStatusConsulta(
  id: string,
  solicitanteId: string,
  status: StatusConsulta,
): Promise<ConsultaClinica> {
  return atualizarConsultaClinica(id, {
    solicitante_id: solicitanteId,
    status,
  });
}

export async function excluirConsultaClinica(
  id: string,
  solicitanteId: string,
): Promise<void> {
  await api.delete(`/api/consultas/${encodeURIComponent(id)}`, {
    params: { solicitante_id: solicitanteId },
  });
}

export async function criarVacinaClinica(
  payload: Omit<VacinaClinica, "id">,
): Promise<VacinaClinica> {
  const response = await api.post<VacinaClinica>("/api/vaccines", payload);
  return response.data;
}

export async function atualizarVacinaClinica(
  id: string,
  payload: Partial<VacinaClinica>,
): Promise<VacinaClinica> {
  const response = await api.put<VacinaClinica>(
    `/api/vaccines/${encodeURIComponent(id)}`,
    payload,
  );
  return response.data;
}

export async function confirmarVacinaClinica(
  id: string,
): Promise<VacinaClinica> {
  const response = await api.post<VacinaClinica>(
    `/api/vaccines/${encodeURIComponent(id)}/confirmar`,
  );
  return response.data;
}

export async function aplicarVacinaClinica(
  id: string,
  payload: {
    veterinario_id: string;
    data_aplicacao: string;
    lote?: string | null;
    fabricante?: string | null;
    laboratorio?: string | null;
    dose?: string | null;
    via_administracao?: string | null;
    local_aplicacao?: string | null;
    data_proxima_dose?: string | null;
    observacoes?: string | null;
  },
): Promise<VacinaClinica> {
  const response = await api.post<VacinaClinica>(
    `/api/vaccines/${encodeURIComponent(id)}/aplicar`,
    payload,
  );
  return response.data;
}

export async function buscarDocumentosDoPet(
  petId: string,
): Promise<DocumentoClinico[]> {
  const response = await api.get<unknown>("/api/documents", {
    params: { pet_id: petId },
  });
  return asArray<DocumentoClinico>(response.data);
}

export async function enviarArquivoDocumento(
  asset: DocumentPickerAsset,
): Promise<string> {
  const form = new FormData();
  form.append(
    "file",
    {
      uri: asset.uri,
      name: asset.name,
      type: asset.mimeType ?? "application/octet-stream",
    } as unknown as Blob,
  );

  const response = await api.post<{ secure_url: string }>(
    "/api/documents/upload",
    form,
    {
      timeout: 30000,
      transformRequest: [
        (data, headers) => {
          if (headers && typeof headers.delete === "function") {
            headers.delete("Content-Type");
          }
          return data;
        },
      ],
    },
  );
  return response.data.secure_url;
}

export async function criarDocumentoClinico(
  payload: Omit<DocumentoClinico, "id" | "data_upload">,
): Promise<DocumentoClinico> {
  const response = await api.post<DocumentoClinico>(
    "/api/documents",
    payload,
  );
  return response.data;
}

export async function excluirDocumentoClinico(
  id: string,
  solicitanteId: string,
): Promise<void> {
  await api.delete(`/api/documents/${encodeURIComponent(id)}`, {
    params: { solicitante_id: solicitanteId },
  });
}
