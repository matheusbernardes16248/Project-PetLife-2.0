import { listPets, type PetDto } from "@/lib/petApi";
import { ageLabelFromBirth } from "@/lib/petFormParse";
import { fetchTutorPetsList } from "./tutorHomeData";

jest.mock("@/lib/petApi", () => ({ __esModule: true, listPets: jest.fn() }), {
  virtual: true,
});

const listPetsMock = listPets as unknown as jest.Mock;

const luna: PetDto = {
  id: "pet-1",
  tutor_id: "tutor-1",
  nome: "Luna",
  especie: "Cão",
  raca: "Golden",
  peso_kg: 28,
  data_nascimento: "2022-01-15",
};

describe("fetchTutorPetsList", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("mapeia o pet da API para a linha da lista", async () => {
    listPetsMock.mockResolvedValue([luna]);

    const rows = await fetchTutorPetsList("tutor-1");

    expect(rows).toHaveLength(1);
    expect(rows[0]).toEqual(
      expect.objectContaining({
        id: "pet-1",
        name: "Luna",
        species: "Cão",
        breed: "Golden",
        age: ageLabelFromBirth("2022-01-15"),
        weight: "28kg",
      }),
    );
    expect(rows[0].photo).toBeDefined();
  });

  it("usa traço quando raça, peso e nascimento estão ausentes", async () => {
    listPetsMock.mockResolvedValue([
      {
        id: "pet-2",
        tutor_id: "tutor-1",
        nome: "Mingau",
        especie: "Gato",
      },
    ]);

    const [row] = await fetchTutorPetsList();

    expect(row).toEqual(
      expect.objectContaining({
        id: "pet-2",
        name: "Mingau",
        species: "Gato",
        breed: "—",
        age: "—",
        weight: "—",
      }),
    );
  });

  it("ordena pelo criado_at mais antigo e depois pelo nome", async () => {
    listPetsMock.mockResolvedValue([
      {
        ...luna,
        id: "pet-b",
        nome: "Belinha",
        criado_at: "2026-11-20T00:00:00.000Z",
      },
      {
        ...luna,
        id: "pet-a",
        nome: "Aurora",
        criado_at: "2026-11-10T00:00:00.000Z",
      },
    ]);

    const rows = await fetchTutorPetsList();
    expect(rows.map((row) => row.name)).toEqual(["Aurora", "Belinha"]);
  });

  it("retorna lista vazia quando nao ha pets", async () => {
    listPetsMock.mockResolvedValue([]);
    await expect(fetchTutorPetsList()).resolves.toEqual([]);
  });
});
