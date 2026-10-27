import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";
import type { Pet, User, Vaccine } from "../../types";
import VaccineFormPage from "./VaccineFormPage";
import { createVaccine } from "../../services/vaccineService";
import { getPet } from "../../services/petService";

vi.mock("../../services/vaccineService", async () => {
  const actual = await vi.importActual<typeof import("../../services/vaccineService")>(
    "../../services/vaccineService",
  );
  return {
    ...actual,
    createVaccine: vi.fn(),
  };
});

vi.mock("../../services/petService", () => ({
  getPet: vi.fn(),
}));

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

const createdVaccine: Vaccine = {
  id: "vaccine-1",
  pet_id: "pet-1",
  tipo: "V10 (Polivalente)",
  data_aplicacao: "2026-10-05",
  origem_registro: "TUTOR",
  alerta_reforco: true,
};

function renderForm(
  path = "/tutor/pets/pet-1/vacinas/novo",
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
          <Route
            path="/tutor/pets/:petId/vacinas/novo"
            element={<VaccineFormPage />}
          />
          <Route
            path="/tutor/pets/:petId/vacinas"
            element={<div>Lista de vacinas</div>}
          />
          <Route
            path="/vet/pacientes/:petId/vacinas/novo"
            element={<VaccineFormPage />}
          />
          <Route
            path="/vet/pacientes/:petId/vacinas"
            element={<div>Lista de vacinas do vet</div>}
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe("VaccineFormPage", () => {
  beforeEach(() => {
    mockedCreate.mockReset();
    mockedGetPet.mockReset();
    mockedGetPet.mockResolvedValue(pet);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("bloqueia o envio sem o tipo da vacina", async () => {
    const user = userEvent.setup();
    renderForm();

    await waitFor(() => {
      expect(screen.getByText("Pet: Lulu")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Salvar vacina" }));

    expect(
      screen.getByText(
        "Preencha pelo menos o tipo da vacina e a data de aplicação.",
      ),
    ).toBeInTheDocument();
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it("cria a vacina com o payload e volta para a listagem", async () => {
    const user = userEvent.setup();
    mockedCreate.mockResolvedValue(createdVaccine);
    renderForm();

    await waitFor(() => {
      expect(screen.getByText("Pet: Lulu")).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText("Tipo da vacina"), "V10 (Polivalente)");
    await user.clear(screen.getByLabelText("Data de aplicação"));
    await user.type(screen.getByLabelText("Data de aplicação"), "2026-10-05");
    await user.type(screen.getByLabelText("Fabricante"), "Zoetis");
    await user.type(screen.getByLabelText("Lote"), "LT-2026-0987");
    await user.click(screen.getByRole("button", { name: "Salvar vacina" }));

    await waitFor(() => {
      expect(mockedCreate).toHaveBeenCalledWith({
        pet_id: "pet-1",
        veterinario_id: null,
        tipo: "V10 (Polivalente)",
        data_aplicacao: "2026-10-05",
        data_proxima_dose: null,
        comprovante_url: null,
        lote: "LT-2026-0987",
        fabricante: "Zoetis",
        origem_registro: "TUTOR",
        alerta_reforco: true,
        observacoes: null,
      });
    });

    expect(screen.getByText("Lista de vacinas")).toBeInTheDocument();
  });

  it("usa origem veterinário e o id do vet ao cadastrar na visão do vet", async () => {
    const user = userEvent.setup();
    mockedCreate.mockResolvedValue(createdVaccine);
    renderForm("/vet/pacientes/pet-1/vacinas/novo", vetUser);

    await waitFor(() => {
      expect(screen.getByText("Pet: Lulu")).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText("Tipo da vacina"), "Antirrábica");
    await user.clear(screen.getByLabelText("Data de aplicação"));
    await user.type(screen.getByLabelText("Data de aplicação"), "2026-08-10");
    await user.click(screen.getByRole("button", { name: "Salvar vacina" }));

    await waitFor(() => {
      expect(mockedCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          veterinario_id: "vet-1",
          origem_registro: "VETERINARIO",
        }),
      );
    });

    expect(screen.getByText("Lista de vacinas do vet")).toBeInTheDocument();
  });

  it("volta para a listagem ao cancelar sem gravar", async () => {
    const user = userEvent.setup();
    renderForm();

    await waitFor(() => {
      expect(screen.getByText("Pet: Lulu")).toBeInTheDocument();
    });

    await user.type(screen.getByLabelText("Tipo da vacina"), "Não deve salvar");
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(screen.getByText("Lista de vacinas")).toBeInTheDocument();
    expect(mockedCreate).not.toHaveBeenCalled();
  });
});
