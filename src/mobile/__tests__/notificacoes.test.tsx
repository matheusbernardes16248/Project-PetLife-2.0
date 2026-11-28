import {
  consultaConfirmada,
  mockAbrirNotificacao,
  resetNotificacoesMocks,
} from "../test-utils/notificacoesTestSetup";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import {
  buscarNotificacoes,
  marcarComoLida,
  marcarTodasComoLidas,
} from "@/lib/notificacoesApi";
import NotificacoesScreen from "@/app/(tabs)/notifications";

describe("notificações mobile", () => {
  beforeEach(() => {
    resetNotificacoesMocks();
  });

  it("mostra os avisos e filtra só os não lidos", async () => {
    await render(<NotificacoesScreen />);

    expect(await screen.findByText("Consulta confirmada")).toBeTruthy();
    expect(screen.getByText("Hora do remédio")).toBeTruthy();

    await fireEvent.press(screen.getByText("Não lidas (1)"));

    expect(screen.getByText("Consulta confirmada")).toBeTruthy();
    expect(screen.queryByText("Hora do remédio")).toBeNull();
  });

  it("tocar num aviso abre a tela certa e marca como lido", async () => {
    await render(<NotificacoesScreen />);

    await fireEvent.press(await screen.findByText("Consulta confirmada"));

    expect(mockAbrirNotificacao).toHaveBeenCalledWith({
      tela: "formulario",
      consultaId: "consulta-1",
    });
    await waitFor(() => expect(marcarComoLida).toHaveBeenCalledWith("not-1"));
    expect(screen.getByText("Não lidas (0)")).toBeTruthy();
  });

  it("marca todos os avisos como lidos", async () => {
    await render(<NotificacoesScreen />);
    expect(await screen.findByText("Não lidas (1)")).toBeTruthy();

    await fireEvent.press(screen.getByText("Marcar todas como lidas"));

    await waitFor(() => expect(marcarTodasComoLidas).toHaveBeenCalledWith(["not-1"]));
    expect(await screen.findByText("Não lidas (0)")).toBeTruthy();
  });

  it("abre as preferências de aviso", async () => {
    await render(<NotificacoesScreen />);
    expect(await screen.findByText("Consulta confirmada")).toBeTruthy();

    await fireEvent.press(screen.getByText("Preferências"));

    expect(screen.getByText("Janela de preferências")).toBeTruthy();
  });

  it("mostra o erro de carga e tenta novamente", async () => {
    jest
      .mocked(buscarNotificacoes)
      .mockRejectedValueOnce(new Error("falha"))
      .mockResolvedValue([consultaConfirmada]);

    await render(<NotificacoesScreen />);

    expect(
      await screen.findByText("Não foi possível carregar as notificações."),
    ).toBeTruthy();

    await fireEvent.press(screen.getByText("Tentar novamente"));

    expect(await screen.findByText("Consulta confirmada")).toBeTruthy();
  });
});
