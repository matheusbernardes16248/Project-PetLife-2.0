import { describe, it, expect } from "vitest";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../../contexts/AuthContext";
import VetHomePage from "./VetHomePage";

describe("VetHomePage", () => {
  function renderWithProviders() {
    return render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/vet"]}>
          <VetHomePage />
        </MemoryRouter>
      </AuthProvider>,
    );
  }

  it("exibe a sidebar com itens específicos do veterinário", async () => {
    renderWithProviders();

    expect(screen.getByText("Início")).toBeInTheDocument();
    expect(screen.getByText("Pacientes")).toBeInTheDocument();
    expect(screen.getByText("Novo Paciente")).toBeInTheDocument();
    expect(screen.getByText("Calendário")).toBeInTheDocument();
    expect(screen.getByText("Perfil")).toBeInTheDocument();
    expect(screen.getByText("Dra. Paula")).toBeInTheDocument();
    expect(screen.getByText("Veterinária")).toBeInTheDocument();
  });

  it("exibe a saudação de boas-vindas e o badge de notificações", async () => {
    renderWithProviders();

    expect(screen.getByText("Bem-vinda, Dra. Paula")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("2")).toBeInTheDocument();
    });
  });

  it("exibe o card de estatísticas com total de pacientes", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("12")).toBeInTheDocument();
      expect(
        screen.getByText("Pacientes sob meus cuidados"),
      ).toBeInTheDocument();
    });
  });

  it("exibe os cards de pacientes iniciais", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("Lulu")).toBeInTheDocument();
      expect(screen.getByText("Tutor: Ana Souza")).toBeInTheDocument();
      expect(screen.getByText("Rex")).toBeInTheDocument();
      expect(screen.getByText("Tutor: Carlos Lima")).toBeInTheDocument();
      expect(screen.getByText("Mia")).toBeInTheDocument();
      expect(screen.getByText("Tutor: Júlia Reis")).toBeInTheDocument();
      expect(screen.getByText("Thor")).toBeInTheDocument();
      expect(screen.getByText("Tutor: Marcos Dias")).toBeInTheDocument();
    });
  });

  it("permite filtrar pacientes através da barra de busca", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(screen.getByText("Rex")).toBeInTheDocument();
    });

    const searchInput = screen.getByPlaceholderText("Buscar pacientes...");
    fireEvent.change(searchInput, { target: { value: "Rex" } });

    expect(screen.getByText("Rex")).toBeInTheDocument();
    expect(screen.queryByText("Thor")).not.toBeInTheDocument();
    expect(screen.queryByText("Mia")).not.toBeInTheDocument();
  });
});
