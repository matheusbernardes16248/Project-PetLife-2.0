import { AxiosError, type AxiosResponse } from "axios";
import api from "./api";
import {
  createDiaryEntry,
  deleteDiaryEntry,
  getDiaryApiErrorMessage,
  getDiaryByPet,
  getDiaryEntryById,
  updateDiaryEntry,
  type DiaryEntry,
  type DiaryEntryPayload,
} from "./petDiaryApi";

jest.mock("./api", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

const mockedApi = api as jest.Mocked<typeof api>;

const sampleEntry: DiaryEntry = {
  id: "diary-1",
  pet_id: "pet-1",
  Registro: "Aplicada vacina V10",
  data_registro: "2026-03-30T00:00:00.000Z",
  tags: ["vacina"],
  suspeita: undefined,
  usuario_id: "tutor-1",
  perfil_autor: "tutor",
};

const payload: DiaryEntryPayload = {
  pet_id: "pet-1",
  data_registro: "2026-03-30T00:00:00.000Z",
  tags: ["vacina"],
  Registro: "Aplicada vacina V10",
};

function axiosError(status: number, data?: unknown): AxiosError {
  return new AxiosError(
    "Request failed",
    String(status),
    undefined,
    undefined,
    {
      status,
      data,
      statusText: "Error",
      headers: {},
      config: {} as AxiosResponse["config"],
    },
  );
}

describe("petDiaryApi", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("lista registros no GET /api/pet-diary com pet_id", async () => {
    mockedApi.get.mockResolvedValue({ data: [sampleEntry] } as AxiosResponse);
    await expect(getDiaryByPet("pet-1")).resolves.toEqual([sampleEntry]);
    expect(mockedApi.get).toHaveBeenCalledWith("/api/pet-diary", {
      params: { pet_id: "pet-1" },
    });
  });

  it("trata resposta que nao e array como lista vazia", async () => {
    mockedApi.get.mockResolvedValue({
      data: { items: [sampleEntry] },
    } as AxiosResponse);
    await expect(getDiaryByPet("pet-1")).resolves.toEqual([]);
  });

  it("busca um registro no GET /api/pet-diary/:id", async () => {
    mockedApi.get.mockResolvedValue({ data: sampleEntry } as AxiosResponse);
    await expect(getDiaryEntryById("diary-1")).resolves.toEqual(sampleEntry);
    expect(mockedApi.get).toHaveBeenCalledWith("/api/pet-diary/diary-1");
  });

  it("cria um registro no POST /api/pet-diary", async () => {
    mockedApi.post.mockResolvedValue({ data: sampleEntry } as AxiosResponse);
    await expect(createDiaryEntry(payload)).resolves.toEqual(sampleEntry);
    expect(mockedApi.post).toHaveBeenCalledWith("/api/pet-diary", payload);
  });

  it("atualiza um registro no PUT /api/pet-diary/:id", async () => {
    const updated = { ...sampleEntry, Registro: "Reforço da V10" };
    mockedApi.put.mockResolvedValue({ data: updated } as AxiosResponse);
    await expect(updateDiaryEntry("diary-1", payload)).resolves.toEqual(
      updated,
    );
    expect(mockedApi.put).toHaveBeenCalledWith(
      "/api/pet-diary/diary-1",
      payload,
    );
  });

  it("exclui um registro no DELETE /api/pet-diary/:id", async () => {
    mockedApi.delete.mockResolvedValue({} as AxiosResponse);
    await expect(deleteDiaryEntry("diary-1")).resolves.toBe(true);
    expect(mockedApi.delete).toHaveBeenCalledWith("/api/pet-diary/diary-1");
  });

  it("codifica o id nas rotas de get, update e delete", async () => {
    mockedApi.get.mockResolvedValue({ data: sampleEntry } as AxiosResponse);
    mockedApi.put.mockResolvedValue({ data: sampleEntry } as AxiosResponse);
    mockedApi.delete.mockResolvedValue({} as AxiosResponse);

    await getDiaryEntryById("diary/1");
    await updateDiaryEntry("diary/1", payload);
    await deleteDiaryEntry("diary/1");

    expect(mockedApi.get).toHaveBeenCalledWith("/api/pet-diary/diary%2F1");
    expect(mockedApi.put).toHaveBeenCalledWith(
      "/api/pet-diary/diary%2F1",
      payload,
    );
    expect(mockedApi.delete).toHaveBeenCalledWith("/api/pet-diary/diary%2F1");
  });

  it("propaga falha de listagem e criação", async () => {
    mockedApi.get.mockRejectedValue(new Error("rede indisponível"));
    mockedApi.post.mockRejectedValue(new Error("rede indisponível"));

    await expect(getDiaryByPet("pet-1")).rejects.toThrow("rede indisponível");
    await expect(createDiaryEntry(payload)).rejects.toThrow(
      "rede indisponível",
    );
  });
});

describe("getDiaryApiErrorMessage", () => {
  it("traduz 403 e 401", () => {
    expect(getDiaryApiErrorMessage(axiosError(403), "fallback")).toBe(
      "Você não tem permissão para esta ação.",
    );
    expect(getDiaryApiErrorMessage(axiosError(401), "fallback")).toBe(
      "Sessão expirada. Entre novamente.",
    );
  });

  it("usa Message do backend", () => {
    expect(
      getDiaryApiErrorMessage(
        axiosError(400, { Message: "O pet_id é obrigatório." }),
        "fallback",
      ),
    ).toBe("O pet_id é obrigatório.");
  });

  it("cai no fallback quando nao ha detalhe", () => {
    expect(
      getDiaryApiErrorMessage({}, "Não foi possível salvar o registro."),
    ).toBe("Não foi possível salvar o registro.");
  });
});
