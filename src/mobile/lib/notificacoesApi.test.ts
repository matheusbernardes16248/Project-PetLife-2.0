import api from "@/lib/api";
import {
  buscarNotificacoes,
  contarNaoLidas,
  destinoDaNotificacao,
  marcarTodasComoLidas,
  novasNaoLidas,
  type Notificacao,
} from "./notificacoesApi";

// Os caminhos "@/..." não funcionam no Jest do projeto, então a API é simulada aqui.
jest.mock(
  "@/lib/api",
  () => ({ __esModule: true, default: { get: jest.fn(), patch: jest.fn() } }),
  { virtual: true },
);

// Monta uma notificação de exemplo só com o que importa no teste.
const aviso = (id: string, lida: boolean) => ({ id, lida }) as Notificacao;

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

  it("o sininho conta só as não lidas", () => {
    expect(contarNaoLidas([aviso("1", false), aviso("2", true), aviso("3", false)])).toBe(2);
  });

  it("vibra só quando chega uma não lida nova", () => {
    const jaVistas = new Set(["1", "2"]);

    // Nada novo: não vibra.
    expect(novasNaoLidas(jaVistas, [aviso("1", false), aviso("2", true)])).toHaveLength(0);
    // Chegou a 3, não lida: vibra.
    expect(novasNaoLidas(jaVistas, [aviso("3", false), aviso("1", false)])).toHaveLength(1);
  });

  it("marcar todas devolve só as que deram certo", async () => {
    (api.patch as jest.Mock)
      .mockResolvedValueOnce({})
      .mockRejectedValueOnce(new Error("falhou"));

    const marcadas = await marcarTodasComoLidas(["a", "b"]);

    expect(marcadas).toEqual(["a"]);
  });

  it("tocar numa consulta abre a tela certa para o tutor e para o vet", () => {
    const consulta = { tipo: "consulta_confirmada", referenciaId: "c1" };

    // Tutor: formulário da Agenda com a consulta.
    expect(destinoDaNotificacao(consulta, false)).toEqual({ tela: "formulario", consultaId: "c1" });
    // Vet: Agenda do vet com os detalhes da consulta.
    expect(destinoDaNotificacao(consulta, true)).toEqual({ tela: "agendaVet", itemId: "c1" });
  });

  it("pet compartilhado abre o paciente do vet; documento fica na lista", () => {
    expect(destinoDaNotificacao({ tipo: "compartilhamento", referenciaId: "pet9" }, true)).toEqual({
      tela: "paciente",
      petId: "pet9",
    });
    expect(destinoDaNotificacao({ tipo: "documento_adicionado", referenciaId: "d1" }, false)).toBeNull();
  });

  it("avisos novos: tratamento abre o pet do tutor; diário abre o paciente do vet", () => {
    expect(destinoDaNotificacao({ tipo: "tratamento_prescrito", referenciaId: "pet9" }, false)).toEqual({
      tela: "petDoTutor",
      petId: "pet9",
    });
    expect(destinoDaNotificacao({ tipo: "diario_suspeita", referenciaId: "pet9" }, true)).toEqual({
      tela: "paciente",
      petId: "pet9",
    });
    // Pedido sem resposta abre a Agenda do vet; vacina vencida abre a vacina do tutor.
    expect(destinoDaNotificacao({ tipo: "lembrete_pedido_consulta", referenciaId: "c1" }, true)).toEqual({
      tela: "agendaVet",
      itemId: "c1",
    });
    expect(destinoDaNotificacao({ tipo: "lembrete_vacina_vencida", referenciaId: "v1" }, false)).toEqual({
      tela: "formulario",
      vacinaId: "v1",
    });
  });

  it("acesso removido leva o vet ao início; lembrete de rotina abre a rotina do tutor", () => {
    expect(destinoDaNotificacao({ tipo: "acesso_revogado", referenciaId: "pet9" }, true)).toEqual({
      tela: "inicioVet",
    });
    expect(destinoDaNotificacao({ tipo: "lembrete_evento", referenciaId: "e1" }, false)).toEqual({
      tela: "formulario",
      eventoId: "e1",
    });
  });
});
