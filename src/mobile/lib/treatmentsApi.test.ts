import axios from "axios";
import api from "./api";
import {
  createTreatment,
  deleteTreatment,
  getTreatmentApiErrorMessage,
  getTreatmentsByPet,
  updateTreatment,
  type TreatmentPayload,
} from "./treatmentsApi";

jest.mock("./api", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("treatmentsApi", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const basePayload: TreatmentPayload = {
    pet_id: "pet-1",
    veterinario_id: "vet-1",
    medicamento: "Amoxicilina",
    dose: "250 mg",
    frequencia_horas: 12,
    duracao_uso: "7 dias",
    recorrencia: null,
    ciclos: 1,
    data_inicio: "2026-11-22",
    data_fim: "2026-11-28",
    ativo: true,
    observacoes: "Dar após a refeição",
    prescrito_por: "Veterinário",
    historico_doses: null,
  };

  it("deve listar tratamentos por pet_id em /api/treatments/pet/{petId}", async () => {
    const mockList = [{ id: "t-1", ...basePayload }];
    (api.get as jest.Mock).mockResolvedValueOnce({ data: mockList });

    const result = await getTreatmentsByPet("pet-1");

    expect(api.get).toHaveBeenCalledWith("/api/treatments/pet/pet-1");
    expect(result).toEqual(mockList);
  });

  it("deve retornar array vazio se a API não devolver uma lista", async () => {
    (api.get as jest.Mock).mockResolvedValueOnce({ data: null });

    const result = await getTreatmentsByPet("pet-1");

    expect(result).toEqual([]);
  });

  it("deve criar um novo tratamento via POST /api/treatments", async () => {
    const createdMock = { id: "t-2", ...basePayload };
    (api.post as jest.Mock).mockResolvedValueOnce({ data: createdMock });

    const result = await createTreatment(basePayload);

    expect(api.post).toHaveBeenCalledWith("/api/treatments", basePayload);
    expect(result.id).toBe("t-2");
    expect(result.medicamento).toBe("Amoxicilina");
  });

  it("deve atualizar um tratamento via PUT /api/treatments/{id}", async () => {
    const updatedPayload = { ...basePayload, dose: "500 mg", ativo: false };
    (api.put as jest.Mock).mockResolvedValueOnce({
      data: { id: "t-2", ...updatedPayload },
    });

    const result = await updateTreatment("t-2", updatedPayload);

    expect(api.put).toHaveBeenCalledWith("/api/treatments/t-2", updatedPayload);
    expect(result.dose).toBe("500 mg");
    expect(result.ativo).toBe(false);
  });

  it("deve excluir um tratamento via DELETE /api/treatments/{id}", async () => {
    (api.delete as jest.Mock).mockResolvedValueOnce({});

    await expect(deleteTreatment("t-2")).resolves.toBeUndefined();
    expect(api.delete).toHaveBeenCalledWith("/api/treatments/t-2");
  });

  it("deve formatar mensagens de erro de autenticação, permissão e API", () => {
    const err401 = new axios.AxiosError("Unauthorized");
    err401.response = { status: 401, data: {} } as any;
    expect(getTreatmentApiErrorMessage(err401, "Fallback")).toBe(
      "Sessão expirada. Entre novamente.",
    );

    const err403 = new axios.AxiosError("Forbidden");
    err403.response = { status: 403, data: {} } as any;
    expect(getTreatmentApiErrorMessage(err403, "Fallback")).toBe(
      "Você não tem permissão para esta ação.",
    );

    const errApi = new axios.AxiosError("Bad Request");
    errApi.response = {
      status: 400,
      data: { Message: "Tratamento não encontrado." },
    } as any;
    expect(getTreatmentApiErrorMessage(errApi, "Fallback")).toBe(
      "Tratamento não encontrado.",
    );

    expect(getTreatmentApiErrorMessage(null, "Erro padrão")).toBe(
      "Erro padrão",
    );
  });
});