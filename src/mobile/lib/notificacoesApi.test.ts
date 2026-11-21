import api from "@/lib/api";
import { buscarNotificacoes } from "./notificacoesApi";

// Os caminhos "@/..." não funcionam no Jest do projeto, então a API é simulada aqui.
jest.mock("@/lib/api", () => ({ __esModule: true, default: { get: jest.fn() } }), { virtual: true });

describe("notificacoesApi", () => {
  it("não mostra a cópia que foi por e-mail", async () => {
    (api.get as jest.Mock).mockResolvedValue({
      data: [
        { id: "1", canal: "push", dataHora: "2026-11-20T10:00:00" },
        { id: "2", canal: "email", dataHora: "2026-11-20T10:00:00" },
      ],
    });

    const lista = await buscarNotificacoes();

    expect(lista.map((n) => n.id)).toEqual(["1"]);
  });

  it("mostra a mais recente primeiro", async () => {
    (api.get as jest.Mock).mockResolvedValue({
      data: [
        { id: "antiga", dataHora: "2026-11-18T10:00:00" },
        { id: "nova", dataHora: "2026-11-20T10:00:00" },
      ],
    });

    const lista = await buscarNotificacoes();

    expect(lista.map((n) => n.id)).toEqual(["nova", "antiga"]);
  });
});
