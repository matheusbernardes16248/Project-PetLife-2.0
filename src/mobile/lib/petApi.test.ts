import { AxiosError, type AxiosResponse } from "axios";
import api from "./api";
import {
  createPet,
  deletePet,
  getPet,
  getPetApiErrorMessage,
  isForbiddenError,
  isNotFoundError,
  listPets,
  updatePet,
  uploadPetPhoto,
  type PetDto,
} from "./petApi";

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

const samplePet: PetDto = {
  id: "pet-1",
  tutor_id: "tutor-1",
  nome: "Lulu",
  especie: "Gato",
  raca: "Vira-lata",
  peso_kg: 4.2,
  data_nascimento: "2024-01-10",
  microchip: "123",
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

describe("petApi", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("lista pets no GET /api/pets", async () => {
    mockedApi.get.mockResolvedValue({ data: [samplePet] } as AxiosResponse);
    await expect(listPets()).resolves.toEqual([samplePet]);
    expect(mockedApi.get).toHaveBeenCalledWith("/api/pets");
  });

  it("trata resposta que nao e array como lista vazia", async () => {
    mockedApi.get.mockResolvedValue({
      data: { items: [samplePet] },
    } as AxiosResponse);
    await expect(listPets()).resolves.toEqual([]);
  });

  it("busca um pet no GET /api/pets/:id", async () => {
    mockedApi.get.mockResolvedValue({ data: samplePet } as AxiosResponse);
    await expect(getPet("pet-1")).resolves.toEqual(samplePet);
    expect(mockedApi.get).toHaveBeenCalledWith("/api/pets/pet-1");
  });

  it("cria um pet no POST /api/pets", async () => {
    const payload = { nome: "Lulu", especie: "Gato" };
    mockedApi.post.mockResolvedValue({ data: samplePet } as AxiosResponse);
    await expect(createPet(payload)).resolves.toEqual(samplePet);
    expect(mockedApi.post).toHaveBeenCalledWith("/api/pets", payload);
  });

  it("atualiza um pet no PUT /api/pets/:id", async () => {
    const payload = { nome: "Mel", especie: "Gato" };
    const updated = { ...samplePet, nome: "Mel" };
    mockedApi.put.mockResolvedValue({ data: updated } as AxiosResponse);
    await expect(updatePet("pet-1", payload)).resolves.toEqual(updated);
    expect(mockedApi.put).toHaveBeenCalledWith("/api/pets/pet-1", payload);
  });

  it("exclui um pet no DELETE /api/pets/:id", async () => {
    mockedApi.delete.mockResolvedValue({} as AxiosResponse);
    await expect(deletePet("pet-1")).resolves.toBeUndefined();
    expect(mockedApi.delete).toHaveBeenCalledWith("/api/pets/pet-1");
  });

  it("envia a foto no POST /api/pets/:id/photo", async () => {
    mockedApi.post.mockResolvedValue({ data: samplePet } as AxiosResponse);
    await expect(uploadPetPhoto("pet-1", "file://pet.jpg")).resolves.toEqual(
      samplePet,
    );
    expect(mockedApi.post).toHaveBeenCalledWith(
      "/api/pets/pet-1/photo",
      expect.any(FormData),
      expect.objectContaining({ timeout: 30000 }),
    );
  });

  it("codifica o id nas rotas de get, update, delete e foto", async () => {
    mockedApi.get.mockResolvedValue({ data: samplePet } as AxiosResponse);
    mockedApi.put.mockResolvedValue({ data: samplePet } as AxiosResponse);
    mockedApi.delete.mockResolvedValue({} as AxiosResponse);
    mockedApi.post.mockResolvedValue({ data: samplePet } as AxiosResponse);

    await getPet("pet/1");
    await updatePet("pet/1", { nome: "Lulu", especie: "Gato" });
    await deletePet("pet/1");
    await uploadPetPhoto("pet/1", "file://pet.jpg");

    expect(mockedApi.get).toHaveBeenCalledWith("/api/pets/pet%2F1");
    expect(mockedApi.put).toHaveBeenCalledWith(
      "/api/pets/pet%2F1",
      expect.any(Object),
    );
    expect(mockedApi.delete).toHaveBeenCalledWith("/api/pets/pet%2F1");
    expect(mockedApi.post).toHaveBeenCalledWith(
      "/api/pets/pet%2F1/photo",
      expect.any(FormData),
      expect.any(Object),
    );
  });

  it("propaga falha de listagem e criação", async () => {
    mockedApi.get.mockRejectedValue(new Error("rede indisponível"));
    mockedApi.post.mockRejectedValue(new Error("rede indisponível"));

    await expect(listPets()).rejects.toThrow("rede indisponível");
    await expect(
      createPet({ nome: "Lulu", especie: "Gato" }),
    ).rejects.toThrow("rede indisponível");
  });
});

describe("petApi error helpers", () => {
  it("identifica 403 e 404", () => {
    expect(isForbiddenError(axiosError(403))).toBe(true);
    expect(isForbiddenError(axiosError(404))).toBe(false);
    expect(isNotFoundError(axiosError(404))).toBe(true);
    expect(isNotFoundError(new Error("offline"))).toBe(false);
  });

  it("traduz 403 e 401", () => {
    expect(getPetApiErrorMessage(axiosError(403), "fallback")).toBe(
      "Você não tem permissão para esta ação.",
    );
    expect(getPetApiErrorMessage(axiosError(401), "fallback")).toBe(
      "Sessão expirada. Entre novamente.",
    );
  });

  it("usa Message ou message do backend", () => {
    expect(
      getPetApiErrorMessage(
        axiosError(400, { Message: "Nome obrigatório." }),
        "fallback",
      ),
    ).toBe("Nome obrigatório.");
    expect(
      getPetApiErrorMessage(
        axiosError(400, { message: "Espécie inválida." }),
        "fallback",
      ),
    ).toBe("Espécie inválida.");
  });

  it("cai no fallback quando nao ha detalhe", () => {
    expect(getPetApiErrorMessage({}, "Não foi possível salvar.")).toBe(
      "Não foi possível salvar.",
    );
  });

  it("usa a mensagem de Error quando nao e Axios", () => {
    expect(
      getPetApiErrorMessage(new Error("rede indisponível"), "fallback"),
    ).toBe("rede indisponível");
  });
});
