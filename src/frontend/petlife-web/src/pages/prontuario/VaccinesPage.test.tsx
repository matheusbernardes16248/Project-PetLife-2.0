import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";
import type { Pet, User, Vaccine } from "../../types";
import VaccinesPage from "./VaccinesPage";
import {
  fetchVaccinesByPet,
  createVaccine,
} from "../../services/vaccineService";
import { getPet } from "../../services/petService";

vi.mock("../../services/vaccineService", async () => {
  const actual = await vi.importActual<typeof import("../../services/vaccineService")>(
    "../../services/vaccineService",
  );
  return {
    ...actual,
    fetchVaccinesByPet: vi.fn(),
    createVaccine: vi.fn(),
  };
});

vi.mock("../../services/petService", () => ({
  getPet: vi.fn(),
}));

const mockedFetch = vi.mocked(fetchVaccinesByPet);
const mockedCreate = vi.mocked(createVaccine);
const mockedGetPet = vi.mocked(getPet);

const tutorUser: User = {
  id: "tutor-1",
  name: "Ana Souza",
  email: "ana@petlife.test",
  role: "Tutor",
};

const vetUser: User = {
  id: "vet-1",
  name: "Dra. Paula",
  email: "paula@petlife.test",
  role: "Veterinário",
};

const pet: Pet = {
  id: "pet-1",
  nome: "Lulu",
  especie: "Gato",
  raca: "Vira-lata",
  tutor_id: "tutor-1",
};

const vaccines: Vaccine[] = [
  {
    id: "vaccine-1",
    pet_id: "pet-1",
    tipo: "V10 (Polivalente)",
    data_aplicacao: "2026-10-05",
    data_proxima_dose: "2027-10-05",
    lote: "LT-2026-0987",
    fabricante: "Zoetis",
    origem_registro: "TUTOR",
    alerta_reforco: true,
    status: "APLICADA",
  },
  {
    id: "vaccine-2",
    pet_id: "pet-1",
    tipo: "Antirrábica",
    data_aplicacao: "2026-08-10",
    data_proxima_dose: "2027-08-10",
    lote: "AR-5521",
    fabricante: "MSD",
    origem_registro: "VETERINARIO",
    alerta_reforco: false,
    status: "APLICADA",
  },
];

function renderPage(
  path = "/tutor/pets/pet-1/vacinas",
  user: User = tutorUser,
) {
  return render(
    <AuthContext.Provider
      value={{
        user,
        setUser: vi.fn(),
        login: vi.fn(),
        logout: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/tutor/pets/:petId/vacinas" element={<VaccinesPage />} />
          <Route path="/vet/pacientes/:petId/vacinas" element={<VaccinesPage />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe("VaccinesPage", () => {
  beforeEach(() => {
    mockedFetch.mockReset();
    mockedCreate.mockReset();
    mockedGetPet.mockReset();
    mockedGetPet.mockResolvedValue(pet);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("exibe as vacinas do pet com tipo e detalhes", async () => {
    mockedFetch.mockResolvedValue(vaccines);
    renderPage();

    await waitFor(() => {
      expect(screen.getByText("V10 (Polivalente)")).toBeInTheDocument();
    });

    expect(screen.getByText("Antirrábica")).toBeInTheDocument();
    expect(screen.getByText("Zoetis • Lote LT-2026-0987")).toBeInTheDocument();
    expect(screen.getByText("MSD • Lote AR-5521")).toBeInTheDocument();
    expect(screen.getByText("Lulu • Gato • Vira-lata")).toBeInTheDocument();
    expect(mockedFetch).toHaveBeenCalledWith("pet-1");
  });

  it("abre o modal de nova vacina ao clicar no botão", async () => {
    mockedFetch.mockResolvedValue(vaccines);
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => {
      expect(screen.getByText("V10 (Polivalente)")).toBeInTheDocument();
    });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "+ Nova vacina" }));

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByLabelText("Vacina")).toBeInTheDocument();
  });

  it("mostra estado vazio quando não há vacinas", async () => {
    mockedFetch.mockResolvedValue([]);
    renderPage();

    await waitFor(() => {
      expect(screen.getByText("Nenhuma vacina cadastrada.")).toBeInTheDocument();
    });
  });

  it("mostra erro quando a listagem falha", async () => {
    mockedFetch.mockRejectedValue(new Error("falha na api"));
    renderPage();

    await waitFor(() => {
      expect(
        screen.getByText("Não foi possível carregar as vacinas do pet."),
      ).toBeInTheDocument();
    });
  });

  it("o tutor registra uma vacina passada e ela entra na lista", async () => {
    mockedFetch.mockResolvedValue([]);
    const createdVaccine: Vaccine = {
      id: "vaccine-nova",
      pet_id: "pet-1",
      tipo: "Gripe canina",
      data_aplicacao: "2026-01-10",
      origem_registro: "TUTOR",
      alerta_reforco: true,
      status: "APLICADA",
    };
    mockedCreate.mockResolvedValue(createdVaccine);
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => {
      expect(screen.getByText("Nenhuma vacina cadastrada.")).toBeInTheDocument();
    });

    // Data no passado (registro histórico do tutor).
    const passada = new Date();
    passada.setDate(passada.getDate() - 30);
    const passadaStr = passada.toISOString().split("T")[0];

    await user.click(screen.getByRole("button", { name: "+ Nova vacina" }));
    await user.type(screen.getByLabelText("Vacina"), "Gripe canina");
    const dataInput = screen.getByLabelText("Data de aplicação");
    await user.clear(dataInput);
    await user.type(dataInput, passadaStr);
    await user.click(screen.getByRole("button", { name: "Salvar vacina" }));

    await waitFor(() => {
      expect(mockedCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          pet_id: "pet-1",
          tipo: "Gripe canina",
          origem_registro: "TUTOR",
          data_aplicacao: passadaStr,
        }),
      );
    });

    // Ao salvar, aparece o aviso do prazo de 24h; confirmar fecha o modal.
    await user.click(screen.getByRole("button", { name: "Entendi" }));

    expect(screen.getByText("Gripe canina")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("usa origem veterinário ao cadastrar na visão do vet", async () => {
    mockedFetch.mockResolvedValue([]);
    mockedCreate.mockResolvedValue({
      id: "vaccine-vet",
      pet_id: "pet-1",
      tipo: "Antirrábica",
      data_aplicacao: "2026-10-05",
      origem_registro: "VETERINARIO",
      alerta_reforco: true,
    });
    const user = userEvent.setup();
    renderPage("/vet/pacientes/pet-1/vacinas", vetUser);

    await waitFor(() => {
      expect(screen.getByText("Nenhuma vacina cadastrada.")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "+ Nova vacina" }));
    await user.type(screen.getByLabelText("Vacina"), "Antirrábica");
    await user.click(screen.getByRole("button", { name: "Salvar vacina" }));

    await waitFor(() => {
      expect(mockedCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          veterinario_id: "vet-1",
          origem_registro: "VETERINARIO",
        }),
      );
    });
  });

  it("não oferece excluir vacina no card", async () => {
    mockedFetch.mockResolvedValue(vaccines);
    renderPage();

    await waitFor(() => {
      expect(screen.getByText("V10 (Polivalente)")).toBeInTheDocument();
    });

    expect(
      screen.queryByRole("button", { name: "Excluir" }),
    ).not.toBeInTheDocument();
  });

  it("abre o modal de detalhes ao clicar em ver detalhes", async () => {
    mockedFetch.mockResolvedValue(vaccines);
    const user = userEvent.setup();
    renderPage();

    await waitFor(() => {
      expect(screen.getByText("V10 (Polivalente)")).toBeInTheDocument();
    });

    const botoes = screen.getAllByRole("button", { name: "Ver detalhes" });
    await user.click(botoes[0]);

    expect(screen.getByText("Detalhes da vacina")).toBeInTheDocument();
    expect(screen.getByText("Reforços")).toBeInTheDocument();
  });

  it("na visão do vet, o card oferece registrar reforço", async () => {
    mockedFetch.mockResolvedValue(vaccines);
    renderPage("/vet/pacientes/pet-1/vacinas", vetUser);

    await waitFor(() => {
      expect(screen.getByText("V10 (Polivalente)")).toBeInTheDocument();
    });

    expect(
      screen.getAllByRole("button", { name: "Registrar reforço" }).length,
    ).toBeGreaterThan(0);
  });
});
