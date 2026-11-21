// Testes da Agenda (rotina) — arquivo da Lara.
// A API é simulada (jest.fn): nenhum teste chama o backend de verdade.
// "virtual: true" porque o Jest do projeto não traduz os caminhos "@/...".
// O Jest move os jest.mock para antes dos imports (por isso eles podem vir depois).

import api from "@/lib/api";
import { listPets } from "@/lib/petApi";
import {
  apagarEvento,
  buscarEventosDoUsuario,
  buscarPetsDoTutor,
  chaveDoTipo,
  criarEvento,
  formatarData,
  formatarHora,
  lerDataHora,
  montarDataHora,
  nomeDoTipo,
  obterIdUsuario,
  tituloDoEvento,
  type EventoRotina,
} from "./agendaApi";

jest.mock(
  "@/lib/api",
  () => {
    const api = { get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() };
    return { __esModule: true, default: api, api };
  },
  { virtual: true },
);
jest.mock("@/lib/petApi", () => ({ __esModule: true, listPets: jest.fn() }), { virtual: true });

const apiMock = api as unknown as Record<"get" | "post" | "put" | "delete", jest.Mock>;
const listPetsMock = listPets as unknown as jest.Mock;

function evento(dados: Partial<EventoRotina> = {}): EventoRotina {
  return {
    id: "e1",
    userId: "u1",
    petId: "p1",
    tipo: "tosa",
    dataHora: "2026-11-20T17:30:00",
    ...dados,
  };
}

beforeEach(() => {
  jest.resetAllMocks();
});

describe("tipos de evento", () => {
  it("mostra o nome do tipo com acento e maiúscula", () => {
    expect(nomeDoTipo("tosa")).toBe("Tosa");
    expect(nomeDoTipo("VERMIFUGO")).toBe("Vermífugo");
    expect(nomeDoTipo("antipulgas")).toBe("Antipulgas");
  });

  it("tipo vazio vira Lembrete e tipo desconhecido ganha maiúscula", () => {
    expect(nomeDoTipo(null)).toBe("Lembrete");
    expect(nomeDoTipo("passeio")).toBe("Passeio");
  });

  it("grava o tipo em minúsculo, sem acento, como a web", () => {
    expect(chaveDoTipo("Vermífugo")).toBe("vermifugo");
    expect(chaveDoTipo("Tosa")).toBe("tosa");
  });

  it("o título do card é o nome do tipo, como na web (as observações não viram título)", () => {
    expect(tituloDoEvento(evento({ tipo: "tosa", observacoes: "levar cedo" }))).toBe("Tosa");
  });
});

describe("datas e horas", () => {
  it("lê a data da API como UTC quando vem sem fuso", () => {
    const semFuso = lerDataHora("2026-11-20T17:30:00");
    expect(semFuso.getTime()).toBe(Date.UTC(2026, 10, 20, 17, 30));
  });

  it("respeita o fuso quando a API manda", () => {
    expect(lerDataHora("2026-11-20T17:30:00Z").getTime()).toBe(Date.UTC(2026, 10, 20, 17, 30));
    expect(lerDataHora("2026-11-20T14:30:00-03:00").getTime()).toBe(Date.UTC(2026, 10, 20, 17, 30));
  });

  it("formata data e hora com dois dígitos", () => {
    const d = new Date(2026, 2, 5, 9, 7);
    expect(formatarData(d)).toBe("05/03/2026");
    expect(formatarHora(d)).toBe("09:07");
  });

  it("monta a data no formato da API (horário de Brasília, sem fuso)", () => {
    expect(montarDataHora("05/03/2026", "14:30")).toBe("2026-03-05T14:30:00");
    expect(montarDataHora("05/03/2026", "")).toBe("2026-03-05T00:00:00");
  });
});

describe("chamadas da API", () => {
  it("usa o id que a tela já tem, sem chamar a API", async () => {
    expect(await obterIdUsuario("u1")).toBe("u1");
    expect(apiMock.get).not.toHaveBeenCalled();
  });

  it("sem id na tela, pergunta à API quem é o usuário", async () => {
    apiMock.get.mockResolvedValueOnce({ data: { id: "u9" } });
    expect(await obterIdUsuario(null)).toBe("u9");
    expect(apiMock.get).toHaveBeenCalledWith("/api/users/me");
  });

  it("se a API falhar, devolve null (a tela mostra 'Faça login')", async () => {
    apiMock.get.mockRejectedValueOnce(new Error("Network Error"));
    expect(await obterIdUsuario(null)).toBeNull();
  });

  it("busca os eventos do usuário e aceita resposta vazia", async () => {
    apiMock.get.mockResolvedValueOnce({ data: [evento()] });
    expect(await buscarEventosDoUsuario("u1")).toHaveLength(1);
    expect(apiMock.get).toHaveBeenCalledWith("/api/EventosRotina/usuario/u1");

    apiMock.get.mockResolvedValueOnce({ data: null });
    expect(await buscarEventosDoUsuario("u1")).toEqual([]);
  });

  it("cria e apaga evento nas rotas certas", async () => {
    const dados = {
      petId: "p1",
      tipo: "tosa",
      dataHora: "2026-11-20T14:30:00",
      recorrente: false,
      intervaloDias: null,
      observacoes: "",
      status: "agendado",
    };
    apiMock.post.mockResolvedValueOnce({ data: evento() });
    await criarEvento(dados);
    expect(apiMock.post).toHaveBeenCalledWith("/api/EventosRotina", dados);

    apiMock.delete.mockResolvedValueOnce({});
    await apagarEvento("e1");
    expect(apiMock.delete).toHaveBeenCalledWith("/api/EventosRotina/e1");
  });

  it("pets do tutor vêm do cliente de pets do projeto (só id, nome e espécie)", async () => {
    listPetsMock.mockResolvedValueOnce([{ id: "p1", nome: "Belinha", especie: "Cachorro", raca: "SRD" }]);
    expect(await buscarPetsDoTutor()).toEqual([{ id: "p1", nome: "Belinha", especie: "Cachorro" }]);
  });
});
