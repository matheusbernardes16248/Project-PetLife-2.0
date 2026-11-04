import { describe, it, expect, vi, beforeEach } from "vitest";
import api from "../api/client";
import {
  fetchNotificacoes,
  marcarComoLida,
  marcarTodasComoLidas,
  fetchPreferencias,
  salvarPreferencias,
} from "./notificacaoService";
import type { Notificacao } from "../types";

vi.mock("../api/client", () => ({
  default: {
    get: vi.fn(),
    patch: vi.fn(),
    put: vi.fn(),
  },
}));

const get = vi.mocked(api.get);
const patch = vi.mocked(api.patch);
const put = vi.mocked(api.put);

const push: Notificacao = {
  id: "n-1",
  titulo: "Vacina próxima do vencimento",
  mensagem: "A vacina V4 da Lulu vence em 7 dias.",
  tipo: "proxima_vacina",
  dataHora: "2026-11-03T12:00:00Z",
  lida: false,
  canal: "push",
};

const email: Notificacao = { ...push, id: "n-2", canal: "email" };

describe("notificacaoService", () => {
  beforeEach(() => {
    get.mockReset();
    patch.mockReset();
    put.mockReset();
  });

  it("lista as notificações do app e ignora as cópias de email", async () => {
    get.mockResolvedValue({ data: [push, email] });

    await expect(fetchNotificacoes()).resolves.toEqual([push]);
    expect(get).toHaveBeenCalledWith("/api/Notificacoes");
  });

  it("devolve lista vazia quando a API não envia um array", async () => {
    get.mockResolvedValue({ data: { message: "ok" } });

    await expect(fetchNotificacoes()).resolves.toEqual([]);
  });

  it("trata datas sem fuso como UTC", async () => {
    get.mockResolvedValue({ data: [{ ...push, dataHora: "2026-11-03T12:00:00" }] });

    const [notificacao] = await fetchNotificacoes();
    expect(notificacao.dataHora).toBe("2026-11-03T12:00:00Z");
  });

  it("marca uma notificação como lida", async () => {
    patch.mockResolvedValue({ data: {} });

    await marcarComoLida("n-1");
    expect(patch).toHaveBeenCalledWith("/api/Notificacoes/n-1/lida");
  });

  it("marca todas como lidas e devolve só os ids que deram certo", async () => {
    patch
      .mockResolvedValueOnce({ data: {} })
      .mockRejectedValueOnce(new Error("falha"))
      .mockResolvedValueOnce({ data: {} });

    await expect(marcarTodasComoLidas(["n-1", "n-2", "n-3"])).resolves.toEqual([
      "n-1",
      "n-3",
    ]);
    expect(patch).toHaveBeenCalledTimes(3);
    expect(patch).toHaveBeenCalledWith("/api/Notificacoes/n-2/lida");
  });

  it("busca as preferências de notificação", async () => {
    const preferencias = { id: "cfg-1", userId: "u1", emailAtivo: true, pushAtivo: false };
    get.mockResolvedValue({ data: preferencias });

    await expect(fetchPreferencias()).resolves.toEqual(preferencias);
    expect(get).toHaveBeenCalledWith("/api/Notificacoes/config");
  });

  it("salva as preferências mandando o objeto completo", async () => {
    const preferencias = {
      id: "cfg-1",
      userId: "u1",
      emailAtivo: false,
      pushAtivo: true,
      fcmToken: "token-do-celular",
    };
    put.mockResolvedValue({ data: preferencias });

    await expect(salvarPreferencias(preferencias)).resolves.toEqual(preferencias);
    expect(put).toHaveBeenCalledWith("/api/Notificacoes/config", preferencias);
  });
});
