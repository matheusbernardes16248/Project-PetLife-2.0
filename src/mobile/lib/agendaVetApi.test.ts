import api from "@/lib/api";
import type { EventoRotina } from "./agendaApi";
import type { Consulta, Vacina } from "./agendaSaudeApi";
import {
  confirmarVacinaAgendada,
  contarPedidosPendentes,
  criarConsultaDoVet,
  criarVacinaDoVet,
  montarAgendaDoVet,
  responderPedidoDeConsulta,
} from "./agendaVetApi";

// Os caminhos "@/..." não funcionam no Jest do projeto, então eles são simulados aqui.
// A API é de mentira: nada é gravado no banco.
jest.mock("@/lib/api", () => ({ __esModule: true, default: { post: jest.fn(), put: jest.fn() } }), { virtual: true });
jest.mock("@/lib/petApi", () => ({ __esModule: true, listPets: jest.fn() }), { virtual: true });
jest.mock("@/lib/agendaApi", () => jest.requireActual("./agendaApi"), { virtual: true });
jest.mock("@/lib/agendaSaudeApi", () => jest.requireActual("./agendaSaudeApi"), { virtual: true });
jest.mock("@/constants/theme", () => ({ __esModule: true, Colors: {} }), { virtual: true });

const paciente = { id: "p1", nome: "Belinha", tutor_id: "tutor1", tutor_nome: "Lara" };

const pedido: Consulta = {
  id: "c1",
  pet_id: "p1",
  veterinario_id: "vet1",
  data: "2026-12-10",
  hora: "15:00",
  tipo_atendimento: "Rotina",
  status: "SOLICITADA",
  origem_registro: "TUTOR",
  autor_id: "tutor1",
};

const vacinaPedida: Vacina = {
  id: "v1",
  pet_id: "p1",
  veterinario_id: "vet1",
  tipo: "V10",
  data_aplicacao: "2099-01-10",
  data_agendada: "2099-01-10",
  status: "AGENDADA",
  origem_registro: "TUTOR",
  alerta_reforco: true,
};

const tosa: EventoRotina = {
  id: "e1",
  userId: "tutor1",
  petId: "p1",
  tipo: "tosa",
  dataHora: "2099-01-05T13:00:00",
};

beforeEach(() => {
  jest.clearAllMocks();
});

describe("agenda do vet", () => {
  it("o vet escolhido pode responder o pedido do tutor; outro vet não", () => {
    const [doVet] = montarAgendaDoVet([paciente], [pedido], [], [], "vet1");
    const [deOutro] = montarAgendaDoVet([paciente], [pedido], [], [], "vet2");

    expect(doVet.podeResponder).toBe(true);
    expect(doVet.petNome).toBe("Belinha");
    expect(deOutro.podeResponder).toBe(false);
  });

  it("consulta cancelada não aparece na agenda do vet", () => {
    const itens = montarAgendaDoVet([paciente], [{ ...pedido, status: "CANCELADA" }], [], [], "vet1");
    expect(itens).toEqual([]);
  });

  it("confirmar o pedido manda o status e quem confirmou", async () => {
    (api.put as jest.Mock).mockResolvedValue({});

    await responderPedidoDeConsulta("c1", "CONFIRMADA", "vet1");

    expect(api.put).toHaveBeenCalledWith("/api/consultas/c1", { status: "CONFIRMADA", solicitante_id: "vet1" });
  });

  it("consulta marcada pelo vet já vai confirmada", async () => {
    (api.post as jest.Mock).mockResolvedValue({});

    await criarConsultaDoVet({ paciente, vetId: "vet1", data: "2026-12-10", hora: "09:00" });

    expect(api.post).toHaveBeenCalledWith(
      "/api/consultas",
      expect.objectContaining({ status: "CONFIRMADA", origem_registro: "VETERINARIO", veterinario_id: "vet1" }),
    );
  });

  it("recusar o pedido deixa a consulta cancelada", async () => {
    (api.put as jest.Mock).mockResolvedValue({});

    await responderPedidoDeConsulta("c1", "CANCELADA", "vet1");

    expect(api.put).toHaveBeenCalledWith("/api/consultas/c1", { status: "CANCELADA", solicitante_id: "vet1" });
  });

  it("vacina agendada pelo tutor aparece como Solicitada e o vet pode confirmar", async () => {
    (api.post as jest.Mock).mockResolvedValue({});
    const [item] = montarAgendaDoVet([paciente], [], [vacinaPedida], [], "vet1");

    await confirmarVacinaAgendada("v1");

    expect(item.selo).toBe("Solicitada");
    expect(item.podeResponder).toBe(true);
    expect(api.post).toHaveBeenCalledWith("/api/vaccines/v1/confirmar");
  });

  it("a rotina do tutor aparece só para ver", () => {
    const [item] = montarAgendaDoVet([paciente], [], [], [tosa], "vet1");

    expect(item.titulo).toBe("Tosa");
    expect(item.selo).toBe("Rotina do tutor");
    expect(item.podeResponder).toBe(false);
  });

  it("conta só os pedidos de hoje em diante", () => {
    const antigo = { ...pedido, id: "c0", data: "2000-01-10" };
    const futuro = { ...pedido, id: "c2", data: "2099-01-10" };
    const itens = montarAgendaDoVet([paciente], [antigo, futuro], [vacinaPedida], [], "vet1");

    expect(contarPedidosPendentes(itens)).toBe(2);
  });

  it("vacina do vet: no futuro fica confirmada; no passado, aplicada", async () => {
    (api.post as jest.Mock).mockResolvedValue({});

    await criarVacinaDoVet({ paciente, vetId: "vet1", tipo: "V10", data: "2099-01-10", hora: "09:00" });
    await criarVacinaDoVet({ paciente, vetId: "vet1", tipo: "V10", data: "2000-01-10", hora: "09:00" });

    expect(api.post).toHaveBeenNthCalledWith(1, "/api/vaccines", expect.objectContaining({ status: "CONFIRMADA" }));
    expect(api.post).toHaveBeenNthCalledWith(2, "/api/vaccines", expect.objectContaining({ status: "APLICADA" }));
  });
});
