import { describe, it, expect } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider } from "../../contexts/AuthContext";
import TutorHomePage from "./TutorHomePage";

describe("TutorHomePage", () => {
  function renderWithProviders() {
    return render(
      <AuthProvider>
        <MemoryRouter initialEntries={["/tutor"]}>
          <TutorHomePage />
        </MemoryRouter>
      </AuthProvider>,
    );
  }

  it("exibe a sidebar com navegação e perfil", async () => {
    renderWithProviders();

    expect(screen.getByText("Início")).toBeInTheDocument();
    expect(screen.getByText("Meus Pets")).toBeInTheDocument();
    expect(screen.getByText("Calendário")).toBeInTheDocument();
    expect(screen.getByText("Buscar")).toBeInTheDocument();
    expect(screen.getByText("Perfil")).toBeInTheDocument();
    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
  });

  it("exibe a saudação e o botão de notificação com contador", async () => {
    renderWithProviders();

    expect(screen.getByText(/Olá, Ana/i)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("3")).toBeInTheDocument();
    });
  });

  it("exibe o card de destaque do Pet do Dia com informações de Lulu", async () => {
    renderWithProviders();

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Lulu" }),
      ).toBeInTheDocument();
      expect(screen.getByText("Pet do Dia")).toBeInTheDocument();
      expect(screen.getByText(/Gato • Vira-lata • 2 anos/i)).toBeInTheDocument();
      expect(screen.getByText("Peso: 3,0 kg")).toBeInTheDocument();
      expect(screen.getByText("Próxima vacina: V4 em 15/11")).toBeInTheDocument();
      expect(screen.getByText("Medicação: Vermífugo (em dia)")).toBeInTheDocument();
    });
  });

  it("exibe a seção de Alertas e Lembretes com os itens correspondentes", async () => {
    renderWithProviders();

    expect(screen.getByText("Alertas e Lembretes")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Vacina V4 vence em 7 dias")).toBeInTheDocument();
      expect(screen.getByText("Consulta agendada para amanhã")).toBeInTheDocument();
    });
  });

  it("exibe a seção de Atualizações do Veterinário com os laudos e vacinas", async () => {
    renderWithProviders();

    expect(screen.getByText("Atualizações do Veterinário")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Novo laudo adicionado ao prontuário")).toBeInTheDocument();
      expect(screen.getByText("Vacina antirrábica registrada")).toBeInTheDocument();
    });
  });
});
