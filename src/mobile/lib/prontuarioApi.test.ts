import { api } from "@/lib/api";
import {
  atualizarStatusConsulta,
  buscarConsultasClinicas,
  buscarDocumentosDoPet,
  criarDocumentoClinico,
} from "./prontuarioApi";

jest.mock(
  "@/lib/api",
  () => ({
    __esModule: true,
    api: {
      get: jest.fn(),
      post: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    },
  }),
  { virtual: true },
);

const apiMock = jest.requireMock("@/lib/api").api as {
  get: jest.Mock;
  post: jest.Mock;
  put: jest.Mock;
  delete: jest.Mock;
};

describe("prontuarioApi", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("consulta os registros clínicos do pet na API .NET", async () => {
    const records = [{ id: "c1", pet_id: "p1" }];
    apiMock.get.mockResolvedValueOnce({ data: records });

    await expect(buscarConsultasClinicas("p1")).resolves.toEqual(records);
    expect(api.get).toHaveBeenCalledWith("/api/consultas", {
      params: { pet_id: "p1" },
    });
  });

  it("lista documentos pelo pet_id", async () => {
    const records = [{ id: "d1", pet_id: "p1" }];
    apiMock.get.mockResolvedValueOnce({ data: records });

    await expect(buscarDocumentosDoPet("p1")).resolves.toEqual(records);
    expect(api.get).toHaveBeenCalledWith("/api/documents", {
      params: { pet_id: "p1" },
    });
  });

  it("altera status e cria documentos persistidos pelo backend", async () => {
    apiMock.put.mockResolvedValueOnce({ data: { id: "c1", status: "CONFIRMADA" } });
    await atualizarStatusConsulta("c1", "vet1", "CONFIRMADA");
    expect(api.put).toHaveBeenCalledWith("/api/consultas/c1", {
      solicitante_id: "vet1",
      status: "CONFIRMADA",
    });

    const document = { id: "d1", titulo: "Exame" };
    apiMock.post.mockResolvedValueOnce({ data: document });
    await expect(
      criarDocumentoClinico({
        pet_id: "p1",
        usuario_id: "u1",
        titulo: "Exame",
        arquivo_url: "https://example.test/exame.pdf",
      }),
    ).resolves.toEqual(document);
    expect(api.post).toHaveBeenCalledWith("/api/documents", {
      pet_id: "p1",
      usuario_id: "u1",
      titulo: "Exame",
      arquivo_url: "https://example.test/exame.pdf",
    });
  });
});
