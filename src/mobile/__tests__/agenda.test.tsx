import {
  banhoQueJaPassou,
  mockNavegar,
  resetAgendaDoTutorMocks,
  resetAgendaDoVetMocks,
} from "../test-utils/agendaTestSetup";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { obterIdUsuario } from "@/lib/agendaApi";
import { buscarItensDaAgenda } from "@/lib/agendaSaudeApi";
import { buscarConsultasEVacinas, responderPedidoDeConsulta } from "@/lib/agendaVetApi";
import AgendaDoTutorScreen from "@/app/(tabs)/calendar";
import AgendaDoVetScreen from "@/app/(tabs)/vet/agenda";

describe("agenda do tutor", () => {
  beforeEach(() => {
    resetAgendaDoTutorMocks();
  });

  it("lista os próximos agendamentos e abre o item ao tocar em editar", async () => {
    await render(<AgendaDoTutorScreen />);

    expect(await screen.findByText("Consulta • Rotina")).toBeTruthy();
    // "Vermífugo" também aparece na legenda de cores, por isso conferimos pelo selo.
    expect(screen.getByText("Agendado")).toBeTruthy();
    expect(screen.getByText("Confirmada")).toBeTruthy();
    expect(screen.getByLabelText("Excluir evento")).toBeTruthy();

    await fireEvent.press(screen.getByLabelText("Abrir consulta"));

    expect(mockNavegar.abrirFormulario).toHaveBeenCalledWith({ consultaId: "c1" });
  });

  it("não mostra o que já passou e avisa quando não há nada pela frente", async () => {
    jest.mocked(buscarItensDaAgenda).mockResolvedValue([banhoQueJaPassou]);

    await render(<AgendaDoTutorScreen />);

    expect(
      await screen.findByText("Nenhum agendamento de hoje em diante."),
    ).toBeTruthy();
    expect(screen.queryByText("Banho")).toBeNull();
  });

  it("abre a visão do mês e o novo agendamento", async () => {
    await render(<AgendaDoTutorScreen />);
    expect(await screen.findByText("Consulta • Rotina")).toBeTruthy();

    await fireEvent.press(screen.getByText("Mês"));
    expect(mockNavegar.abrirCalendarioMensal).toHaveBeenCalled();

    await fireEvent.press(screen.getByText("Novo agendamento"));
    expect(mockNavegar.abrirFormulario).toHaveBeenCalledWith();
  });

  it("pede login quando não há usuário", async () => {
    jest.mocked(obterIdUsuario).mockResolvedValue(null);

    await render(<AgendaDoTutorScreen />);

    expect(await screen.findByText("Faça login para ver sua agenda.")).toBeTruthy();
  });
});

describe("agenda do veterinário", () => {
  beforeEach(() => {
    resetAgendaDoVetMocks();
  });

  it("mostra os agendamentos e avisa o pedido do tutor aguardando", async () => {
    await render(<AgendaDoVetScreen />);

    expect(await screen.findByText("Consulta • Rotina")).toBeTruthy();
    expect(screen.getByText("Consulta • Retorno")).toBeTruthy();
    expect(
      screen.getByText("1 pedido de tutor está aguardando confirmação."),
    ).toBeTruthy();
  });

  it("confirma o pedido do tutor", async () => {
    await render(<AgendaDoVetScreen />);

    await fireEvent.press(
      await screen.findByLabelText("Abrir Consulta • Rotina de Belinha"),
    );
    await fireEvent.press(screen.getByText("Confirmar"));

    await waitFor(() =>
      expect(responderPedidoDeConsulta).toHaveBeenCalledWith("c1", "CONFIRMADA", "vet-1"),
    );
    // Depois de responder, a agenda é carregada de novo.
    await waitFor(() => expect(buscarConsultasEVacinas).toHaveBeenCalledTimes(2));
  });

  it("pergunta antes de recusar o pedido", async () => {
    await render(<AgendaDoVetScreen />);

    await fireEvent.press(
      await screen.findByLabelText("Abrir Consulta • Rotina de Belinha"),
    );
    await fireEvent.press(screen.getByText("Recusar"));

    expect(
      screen.getByText("Recusar este pedido? A consulta fica cancelada e o tutor é avisado."),
    ).toBeTruthy();
    expect(responderPedidoDeConsulta).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByText("Sim, recusar"));

    await waitFor(() =>
      expect(responderPedidoDeConsulta).toHaveBeenCalledWith("c1", "CANCELADA", "vet-1"),
    );
  });
});
