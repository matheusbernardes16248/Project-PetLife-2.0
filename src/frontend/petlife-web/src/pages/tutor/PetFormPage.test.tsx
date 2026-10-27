import { describe, it, expect, vi, beforeEach, beforeAll } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { AuthContext } from "../../contexts/AuthContext";
import type { Pet, User } from "../../types";
import PetFormPage from "./PetFormPage";
import { createPet, uploadPetPhoto } from "../../services/petService";

vi.mock("../../services/petService", () => ({
  createPet: vi.fn(),
  uploadPetPhoto: vi.fn(),
}));

const mockedCreate = vi.mocked(createPet);
const mockedUpload = vi.mocked(uploadPetPhoto);

const tutorUser: User = {
  id: "tutor-1",
  name: "Ana Souza",
  email: "ana@petlife.test",
  role: "Tutor",
};

const createdPet: Pet = {
  id: "pet-1",
  nome: "Lulu",
  especie: "Gato",
  raca: "Vira-lata",
  peso_kg: 4.2,
  data_nascimento: "2024-01-10",
  microchip: "123",
  tutor_id: "tutor-1",
};

function renderForm() {
  return render(
    <AuthContext.Provider
      value={{
        user: tutorUser,
        setUser: vi.fn(),
        login: vi.fn(),
        logout: vi.fn(),
      }}
    >
      <MemoryRouter initialEntries={["/tutor/pets/novo"]}>
        <Routes>
          <Route path="/tutor/pets/novo" element={<PetFormPage />} />
          <Route path="/tutor/pets" element={<div>Lista de pets</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

describe("PetFormPage", () => {
  beforeAll(() => {
    vi.stubGlobal(
      "URL",
      Object.assign(globalThis.URL, {
        createObjectURL: vi.fn(() => "blob:preview"),
        revokeObjectURL: vi.fn(),
      }),
    );
  });

  beforeEach(() => {
    mockedCreate.mockReset();
    mockedUpload.mockReset();
  });

  it("bloqueia o envio sem nome ou espécie", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.click(screen.getByRole("button", { name: "Salvar pet" }));

    expect(screen.getByText("Preencha o nome e a espécie do pet.")).toBeInTheDocument();
    expect(mockedCreate).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText("Nome"), "Lulu");
    await user.click(screen.getByRole("button", { name: "Salvar pet" }));

    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it("chama createPet com o payload e volta para a listagem", async () => {
    const user = userEvent.setup();
    mockedCreate.mockResolvedValue(createdPet);
    renderForm();

    await user.type(screen.getByLabelText("Nome"), "Lulu");
    await user.selectOptions(screen.getByLabelText("Espécie"), "Gato");
    await user.type(screen.getByLabelText("Raça"), "Vira-lata");
    await user.type(screen.getByLabelText("Peso (kg)"), "4.2");
    await user.type(screen.getByLabelText("Data de nascimento"), "2024-01-10");
    await user.type(screen.getByLabelText("Microchip"), "123");
    await user.click(screen.getByRole("button", { name: "Salvar pet" }));

    await waitFor(() => {
      expect(mockedCreate).toHaveBeenCalledWith({
        nome: "Lulu",
        especie: "Gato",
        raca: "Vira-lata",
        peso_kg: 4.2,
        data_nascimento: "2024-01-10",
        microchip: "123",
      });
    });

    expect(mockedUpload).not.toHaveBeenCalled();
    expect(screen.getByText("Lista de pets")).toBeInTheDocument();
  });

  it("faz upload da foto somente quando há arquivo", async () => {
    const user = userEvent.setup();
    mockedCreate.mockResolvedValue(createdPet);
    mockedUpload.mockResolvedValue(createdPet);
    renderForm();

    const file = new File(["foto"], "lulu.jpg", { type: "image/jpeg" });

    await user.type(screen.getByLabelText("Nome"), "Lulu");
    await user.selectOptions(screen.getByLabelText("Espécie"), "Gato");
    await user.upload(screen.getByLabelText("Selecionar foto do pet"), file);
    await user.click(screen.getByRole("button", { name: "Salvar pet" }));

    await waitFor(() => {
      expect(mockedCreate).toHaveBeenCalled();
      expect(mockedUpload).toHaveBeenCalledWith("pet-1", file);
    });
  });

  it("volta para a listagem ao cancelar sem gravar", async () => {
    const user = userEvent.setup();
    renderForm();

    await user.type(screen.getByLabelText("Nome"), "Lulu");
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(screen.getByText("Lista de pets")).toBeInTheDocument();
    expect(mockedCreate).not.toHaveBeenCalled();
  });
});
