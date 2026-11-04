import type { Page } from "@playwright/test";

export interface MockNotificacao {
  id: string;
  userId: string;
  titulo: string;
  mensagem: string;
  tipo: string;
  dataHora: string;
  lida: boolean;
  canal: string;
  referenciaId?: string | null;
}

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,PUT,PATCH,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

const HORA = 60 * 60 * 1000;

export function sampleNotificacao(
  overrides: Partial<MockNotificacao> = {},
): MockNotificacao {
  return {
    id: "notif-1",
    userId: "tutor-1",
    titulo: "Vacina próxima do vencimento",
    mensagem: "A vacina V4 da Lulu vence em 7 dias.",
    tipo: "proxima_vacina",
    dataHora: new Date(Date.now() - 2 * HORA).toISOString(),
    lida: false,
    canal: "push",
    referenciaId: "evento-1",
    ...overrides,
  };
}

/**
 * Simula a API de notificações. Devolve `lidas`, a lista de ids que a tela
 * marcou como lidas, para o teste conferir as chamadas feitas.
 */
export async function mockNotificationApi(
  page: Page,
  initial: MockNotificacao[] = [],
  options: { listError?: boolean } = {},
) {
  // Copia cada notificação para um teste não alterar os dados de outro.
  const notificacoes = initial.map((n) => ({ ...n }));
  const lidas: string[] = [];
  // Preferências salvas pelo usuário; guarda também cada PUT recebido.
  let preferencias = {
    id: "cfg-1",
    userId: "tutor-1",
    emailAtivo: true,
    pushAtivo: true,
    fcmToken: "token-do-celular",
  };
  const preferenciasSalvas: (typeof preferencias)[] = [];

  await page.route("**/api/Notificacoes/config", async (route) => {
    const method = route.request().method();

    if (method === "OPTIONS") {
      await route.fulfill({ status: 204, headers: CORS_HEADERS });
      return;
    }

    if (method === "PUT") {
      preferencias = route.request().postDataJSON() as typeof preferencias;
      preferenciasSalvas.push(preferencias);
    }

    await route.fulfill({
      status: 200,
      headers: JSON_HEADERS,
      body: JSON.stringify(preferencias),
    });
  });

  await page.route("**/api/Notificacoes", async (route) => {
    const method = route.request().method();

    if (method === "OPTIONS") {
      await route.fulfill({ status: 204, headers: CORS_HEADERS });
      return;
    }

    if (options.listError) {
      await route.fulfill({
        status: 500,
        headers: JSON_HEADERS,
        body: JSON.stringify({ Message: "Erro ao buscar notificações." }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      headers: JSON_HEADERS,
      body: JSON.stringify(notificacoes),
    });
  });

  await page.route("**/api/Notificacoes/*/lida", async (route) => {
    const method = route.request().method();

    if (method === "OPTIONS") {
      await route.fulfill({ status: 204, headers: CORS_HEADERS });
      return;
    }

    const id = new URL(route.request().url()).pathname.split("/").at(-2) ?? "";
    const alvo = notificacoes.find((n) => n.id === id);

    if (!alvo) {
      await route.fulfill({
        status: 404,
        headers: JSON_HEADERS,
        body: JSON.stringify({ Message: "Notificação não encontrada." }),
      });
      return;
    }

    alvo.lida = true;
    lidas.push(id);
    await route.fulfill({
      status: 200,
      headers: JSON_HEADERS,
      body: JSON.stringify({ Message: "Notificação marcada como lida." }),
    });
  });

  return { lidas, preferenciasSalvas };
}
