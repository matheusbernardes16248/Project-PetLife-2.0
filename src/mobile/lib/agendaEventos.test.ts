import api from "@/lib/api";
import { criarEvento } from "./agendaApi";
import { criarConsulta, montarItensDaAgenda } from "./agendaSaudeApi";

// Os caminhos "@/..." não funcionam no Jest do projeto, então eles são simulados aqui.
// A API é de mentira: nada é gravado no banco.
jest.mock("@/lib/api", () => ({ __esModule: true, default: { post: jest.fn() } }), { virtual: true });
jest.mock("@/lib/petApi", () => ({ __esModule: true, listPets: jest.fn() }), { virtual: true });
jest.mock("@/lib/agendaApi", () => jest.requireActual("./agendaApi"), { virtual: true });
jest.mock("@/constants/theme", () => ({ __esModule: true, Colors: {} }), { virtual: true });

const pets = { p1: "Belinha" };

describe("criar eventos na agenda", () => {
  it("tutor cria uma Tosa e ela aparece na agenda dele", async () => {
    const novoEvento = {
      petId: "p1",
      tipo: "tosa",
      dataHora: "2026-12-05T10:00:00",
      recorrente: false,
      intervaloDias: null,
      observacoes: "",
      status: "agendado",
    };
    (api.post as jest.Mock).mockResolvedValue({ data: { ...novoEvento, id: "e1", userId: "tutor1" } });

    const evento = await criarEvento(novoEvento);
    const agendaDoTutor = montarItensDaAgenda([evento], [], [], pets, "tutor1");

    expect(api.post).toHaveBeenCalledWith("/api/EventosRotina", novoEvento);
    expect(agendaDoTutor[0].titulo).toBe("Tosa");
    expect(agendaDoTutor[0].petNome).toBe("Belinha");
  });

  it("tutor pede uma consulta com o vet e ela vai para a agenda do vet como Solicitada", async () => {
    const novaConsulta = {
      pet_id: "p1",
      autor_id: "tutor1",
      tutor_id: "tutor1",
      veterinario_id: "vet1",
      clinica: null,
      data: "2026-12-10",
      hora: "15:00",
      tipo_atendimento: "Rotina",
      motivo: null,
      observacoes: null,
      valor: null,
      status: "SOLICITADA" as const,
    };
    (api.post as jest.Mock).mockResolvedValue({
      data: { ...novaConsulta, id: "c1", origem_registro: "TUTOR" },
    });

    const consulta = await criarConsulta(novaConsulta);
    const agendaDoTutor = montarItensDaAgenda([], [consulta], [], pets, "tutor1");

    // A consulta vai com o id do vet: é isso que faz ela aparecer na agenda do vet (na web).
    expect(api.post).toHaveBeenCalledWith(
      "/api/consultas",
      expect.objectContaining({ veterinario_id: "vet1", status: "SOLICITADA", origem_registro: "TUTOR" }),
    );
    expect(agendaDoTutor[0].titulo).toBe("Consulta • Rotina");
    expect(agendaDoTutor[0].selo).toBe("Solicitada");
  });
});
