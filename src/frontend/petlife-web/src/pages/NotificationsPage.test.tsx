import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { AuthContext } from "../contexts/AuthContext";
import type { Notificacao, User } from "../types";
import NotificationsPage from "./NotificationsPage";
import {
  fetchNotificacoes,
  marcarComoLida,
  marcarTodasComoLidas,
  fetchPreferencias,
} from "../services/notificacaoService";

vi.mock("../services/notificacaoService", () => ({
  fetchNotificacoes: vi.fn(),
  marcarComoLida: vi.fn(),
  marcarTodasComoLidas: vi.fn(),
  fetchPreferencias: vi.fn(),
  salvarPreferencias: vi.fn(),
}));

const mockedFetch = vi.mocked(fetchNotificacoes);
const mockedMarcar = vi.mocked(marcarComoLida);
const mockedMarcarTodas = vi.mocked(marcarTodasComoLidas);
const mockedFetchPreferencias = vi.mocked(fetchPreferencias);

const tutorUser: User = {
  id: "tutor-1",
  name: "Ana Souza",
  email: "ana@petlife.test",
  role: "Tutor",
};

const HORA = 60 * 60 * 1000;

const notificacoes: Notificacao[] = [
  {
    id: "n-1",
    titulo: "Vacina próxima do vencimento",
    mensagem: "A vacina V4 da Lulu vence em 7 dias.",
    tipo: "proxima_vacina",
    dataHora: new Date(Date.now() - 2 * HORA).toISOString(),
    lida: false,
    canal: "push",
  },
  {
    id: "n-2",
    titulo: "Vacina registrada",
    mensagem: "Vacina antirrábica de Rex registrada com sucesso.",
    tipo: "vacina",
    dataHora: new Date(Date.now() - 5 * 24 * HORA).toISOString(),
    lida: true,
    canal: "push",
  },
  {
    id: "n-3",
    titulo: "Hora do vermífugo",
    mensagem: "O vermífugo do Rex está agendado para hoje.",
    tipo: "vermifugo",
    dataHora: new Date(Date.now() - 5 * HORA).toISOString(),
    lida: false,
    canal: "push",
  },
];

function renderPage(variant: "tutor" | "vet" = "tutor") {
  return render(
    <AuthContext.Provider
      value={{ user: tutorUser, setUser: vi.fn(), login: vi.fn(), logout: vi.fn() }}
    >
      <MemoryRouter initialEntries={[`/${variant}/notificacoes`]}>
        <NotificationsPage variant={variant} />
      </MemoryRouter>
    </AuthContext.Provider>,
  );
}

const botaoMarcarTodas = () =>
  screen.getByRole("button", { name: "Marcar todas como lidas" });

describe("NotificationsPage", () => {
  beforeEach(() => {
    mockedFetch.mockReset();
    mockedMarcar.mockReset();
    mockedMarcarTodas.mockReset();
    mockedFetchPreferencias.mockReset();
  });

  it("exibe cabeçalho, notificações, mensagem e tempo relativo", async () => {
    mockedFetch.mockResolvedValue(notificacoes);
    renderPage();

    await waitFor(() => {
      expect(screen.getByText("Vacina próxima do vencimento")).toBeInTheDocument();
    });

    expect(screen.getByRole("heading", { name: "Notificações" })).toBeInTheDocument();
    expect(
      screen.getByText("Acompanhe os avisos e atualizações dos seus pets."),
    ).toBeInTheDocument();
    expect(screen.getByText("A vacina V4 da Lulu vence em 7 dias.")).toBeInTheDocument();
    expect(screen.getByText("há 2 horas")).toBeInTheDocument();
    expect(screen.getByText("Vacina registrada")).toBeInTheDocument();
    expect(screen.getByText("há 5 dias")).toBeInTheDocument();
  });

  it("marca como lida ao clicar numa notificação não lida", async () => {
    mockedFetch.mockResolvedValue(notificacoes);
    mockedMarcar.mockResolvedValue(undefined);
    renderPage();

    await screen.findByText("Vacina próxima do vencimento");
    await userEvent.click(screen.getByText("Vacina próxima do vencimento"));

    expect(mockedMarcar).toHaveBeenCalledWith("n-1");
    expect(screen.getAllByTitle("Marcar como lida")).toHaveLength(1);
  });

  it("volta a mostrar como não lida quando a API falha", async () => {
    mockedFetch.mockResolvedValue(notificacoes);
    mockedMarcar.mockRejectedValue(new Error("falha"));
    renderPage();

    await userEvent.click(await screen.findByText("Vacina próxima do vencimento"));

    await waitFor(() => {
      expect(
        screen.getByText("Não foi possível marcar a notificação como lida."),
      ).toBeInTheDocument();
    });
    expect(screen.getAllByTitle("Marcar como lida")).toHaveLength(2);
  });

  it("não chama a API ao clicar numa notificação já lida", async () => {
    mockedFetch.mockResolvedValue(notificacoes);
    renderPage();

    await userEvent.click(await screen.findByText("Vacina registrada"));

    expect(mockedMarcar).not.toHaveBeenCalled();
  });

  it("filtra só as não lidas e volta para todas", async () => {
    mockedFetch.mockResolvedValue(notificacoes);
    renderPage();
    await screen.findByText("Vacina registrada");

    const naoLidas = screen.getByRole("button", { name: /Não lidas/ });
    expect(naoLidas).toHaveTextContent("2");

    await userEvent.click(naoLidas);
    expect(naoLidas).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByText("Vacina registrada")).not.toBeInTheDocument();
    expect(screen.getByText("Vacina próxima do vencimento")).toBeInTheDocument();
    expect(screen.getByText("Hora do vermífugo")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Todas" }));
    expect(screen.getByText("Vacina registrada")).toBeInTheDocument();
  });

  it("mostra mensagem própria quando não há não lidas no filtro", async () => {
    mockedFetch.mockResolvedValue([notificacoes[1]]);
    renderPage();
    await screen.findByText("Vacina registrada");

    await userEvent.click(screen.getByRole("button", { name: /Não lidas/ }));

    expect(screen.getByText("Nenhuma notificação não lida.")).toBeInTheDocument();
  });

  it("marca todas como lidas", async () => {
    mockedFetch.mockResolvedValue(notificacoes);
    mockedMarcarTodas.mockResolvedValue(["n-1", "n-3"]);
    renderPage();
    await screen.findByText("Vacina registrada");

    await userEvent.click(botaoMarcarTodas());

    expect(mockedMarcarTodas).toHaveBeenCalledWith(["n-1", "n-3"]);
    await waitFor(() => {
      expect(screen.queryByTitle("Marcar como lida")).not.toBeInTheDocument();
    });
    expect(botaoMarcarTodas()).toBeDisabled();
  });

  it("avisa quando parte das notificações não foi marcada", async () => {
    mockedFetch.mockResolvedValue(notificacoes);
    mockedMarcarTodas.mockResolvedValue(["n-1"]);
    renderPage();
    await screen.findByText("Vacina registrada");

    await userEvent.click(botaoMarcarTodas());

    await waitFor(() => {
      expect(
        screen.getByText("Algumas notificações não puderam ser marcadas como lidas."),
      ).toBeInTheDocument();
    });
    expect(screen.getAllByTitle("Marcar como lida")).toHaveLength(1);
  });

  it("desabilita marcar todas quando tudo já foi lido", async () => {
    mockedFetch.mockResolvedValue([notificacoes[1]]);
    renderPage();
    await screen.findByText("Vacina registrada");

    expect(botaoMarcarTodas()).toBeDisabled();
  });

  it("mostra estado vazio quando não há notificações", async () => {
    mockedFetch.mockResolvedValue([]);
    renderPage();

    await waitFor(() => {
      expect(screen.getByText("Você não tem notificações.")).toBeInTheDocument();
    });
  });

  it("mostra erro quando a listagem falha", async () => {
    mockedFetch.mockRejectedValue(new Error("falha na api"));
    renderPage();

    await waitFor(() => {
      expect(
        screen.getByText("Não foi possível carregar as notificações."),
      ).toBeInTheDocument();
    });
  });

  it("usa o menu do veterinário na versão vet", async () => {
    mockedFetch.mockResolvedValue([]);
    renderPage("vet");

    await screen.findByText("Você não tem notificações.");
    expect(screen.getByRole("link", { name: "Pacientes" })).toBeInTheDocument();
    expect(
      screen.getByText("Acompanhe os avisos e atualizações dos seus pacientes."),
    ).toBeInTheDocument();
  });

  it("abre a janela de preferências pelo botão do cabeçalho", async () => {
    mockedFetch.mockResolvedValue([]);
    mockedFetchPreferencias.mockResolvedValue({ emailAtivo: true, pushAtivo: true });
    renderPage();
    await screen.findByText("Você não tem notificações.");

    await userEvent.click(screen.getByRole("button", { name: "Preferências" }));

    expect(await screen.findByRole("switch", { name: "E-mail" })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Avisos no app" })).toBeInTheDocument();
    expect(mockedFetchPreferencias).toHaveBeenCalledTimes(1);
  });
});
