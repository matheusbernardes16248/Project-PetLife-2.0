import { test, expect, type Page } from "@playwright/test";
import { mockTutorSession } from "./helpers/tutorSession";
import {
  mockNotificationApi,
  sampleNotificacao,
  type MockNotificacao,
} from "./helpers/notificationApiMock";

const PATH = "/tutor/notificacoes";
const DIA = 24 * 60 * 60 * 1000;

const VET = {
  id: "vet-1",
  name: "Dr. Carlos",
  email: "carlos@petlife.test",
  role: "Veterinário",
};

const naoLida = sampleNotificacao();
const lida = sampleNotificacao({
  id: "notif-2",
  titulo: "Vacina registrada",
  mensagem: "Vacina antirrábica de Rex registrada com sucesso.",
  tipo: "vacina",
  dataHora: new Date(Date.now() - 5 * DIA).toISOString(),
  lida: true,
});

async function openNotifications(
  page: Page,
  notificacoes: MockNotificacao[] = [naoLida, lida],
  options: { listError?: boolean } = {},
) {
  await mockTutorSession(page);
  const api = await mockNotificationApi(page, notificacoes, options);
  await page.goto(PATH);
  return api;
}

async function mockVetSession(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem("petlife_token", "e2e-token");
  });
  await page.route("**/api/users/me", (route) => route.fulfill({ json: VET }));
}

test.describe("Notificações (E2E)", () => {
  test("lista as notificações com título, mensagem e tempo", async ({
    page,
  }) => {
    await openNotifications(page);

    await expect(
      page.getByRole("heading", { name: "Notificações" }),
    ).toBeVisible();
    await expect(page.getByText("Vacina próxima do vencimento")).toBeVisible();
    await expect(
      page.getByText("A vacina V4 da Lulu vence em 7 dias."),
    ).toBeVisible();
    await expect(page.getByText("há 2 horas")).toBeVisible();
    await expect(page.getByText("Vacina registrada")).toBeVisible();
    await expect(page.getByText("há 5 dias")).toBeVisible();
  });

  test("não mostra a cópia de email da mesma notificação", async ({ page }) => {
    await openNotifications(page, [
      naoLida,
      sampleNotificacao({ id: "notif-email", canal: "email" }),
    ]);

    await expect(page.getByText("Vacina próxima do vencimento")).toHaveCount(1);
  });

  test("marca como lida ao clicar numa notificação não lida", async ({
    page,
  }) => {
    const api = await openNotifications(page);

    const card = page.getByTitle("Marcar como lida");
    await expect(card).toHaveCount(1);

    const pedido = page.waitForRequest(
      (req) => req.method() === "PATCH" && req.url().endsWith("/notif-1/lida"),
    );
    await card.click();
    await pedido;

    await expect(page.getByTitle("Marcar como lida")).toHaveCount(0);
    expect(api.lidas).toEqual(["notif-1"]);
  });

  test("continua lida depois de recarregar a página", async ({ page }) => {
    await openNotifications(page);

    await page.getByTitle("Marcar como lida").click();
    await expect(page.getByTitle("Marcar como lida")).toHaveCount(0);

    await page.reload();
    await expect(page.getByText("Vacina próxima do vencimento")).toBeVisible();
    await expect(page.getByTitle("Marcar como lida")).toHaveCount(0);
  });

  test("não chama a API ao clicar numa notificação já lida", async ({
    page,
  }) => {
    const api = await openNotifications(page);

    await page.getByText("Vacina registrada").click();

    await expect(page.getByTitle("Marcar como lida")).toHaveCount(1);
    expect(api.lidas).toEqual([]);
  });

  test("mostra estado vazio quando não há notificações", async ({ page }) => {
    await openNotifications(page, []);

    await expect(page.getByText("Você não tem notificações.")).toBeVisible();
  });

  test("mostra erro quando a listagem falha", async ({ page }) => {
    await openNotifications(page, [], { listError: true });

    await expect(
      page.getByText("Não foi possível carregar as notificações."),
    ).toBeVisible();
    await expect(page.getByText("Você não tem notificações.")).toHaveCount(0);
  });

  test("destaca Notificações no menu do tutor", async ({ page }) => {
    await openNotifications(page);

    const item = page
      .getByRole("navigation", { name: "Menu principal" })
      .getByRole("link", { name: "Notificações" });
    await expect(item).toHaveClass(/active/);
  });

  test("abre a tela do veterinário com o menu do veterinário", async ({
    page,
  }) => {
    await mockVetSession(page);
    await mockNotificationApi(page, [sampleNotificacao({ userId: "vet-1" })]);
    await page.goto("/vet/notificacoes");

    await expect(
      page.getByRole("heading", { name: "Notificações" }),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Pacientes" })).toBeVisible();
    await expect(page.getByText("Vacina próxima do vencimento")).toBeVisible();
  });

  test("mostra o cabeçalho com descrição e botão de marcar todas", async ({
    page,
  }) => {
    await openNotifications(page);

    await expect(
      page.getByRole("heading", { name: "Notificações" }),
    ).toBeVisible();
    await expect(
      page.getByText("Acompanhe os avisos e atualizações dos seus pets."),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Marcar todas como lidas" }),
    ).toBeEnabled();
  });

  test("filtra só as não lidas e volta para todas", async ({ page }) => {
    await openNotifications(page);
    await expect(page.getByText("Vacina registrada")).toBeVisible();

    await page.getByRole("button", { name: /Não lidas/ }).click();
    await expect(page.getByText("Vacina registrada")).toHaveCount(0);
    await expect(page.getByText("Vacina próxima do vencimento")).toBeVisible();

    await page.getByRole("button", { name: "Todas", exact: true }).click();
    await expect(page.getByText("Vacina registrada")).toBeVisible();
  });

  test("marca todas como lidas e mantém depois de recarregar", async ({
    page,
  }) => {
    const outraNaoLida = sampleNotificacao({
      id: "notif-3",
      titulo: "Hora do vermífugo",
      mensagem: "O vermífugo do Rex está agendado para hoje.",
      tipo: "vermifugo",
    });
    const api = await openNotifications(page, [naoLida, lida, outraNaoLida]);

    await expect(page.getByTitle("Marcar como lida")).toHaveCount(2);
    const botao = page.getByRole("button", { name: "Marcar todas como lidas" });
    await botao.click();

    await expect(page.getByTitle("Marcar como lida")).toHaveCount(0);
    await expect(botao).toBeDisabled();
    expect([...api.lidas].sort()).toEqual(["notif-1", "notif-3"]);

    await page.getByRole("button", { name: /Não lidas/ }).click();
    await expect(page.getByText("Nenhuma notificação não lida.")).toBeVisible();

    await page.reload();
    await expect(page.getByText("Hora do vermífugo")).toBeVisible();
    await expect(page.getByTitle("Marcar como lida")).toHaveCount(0);
  });

  test("altera as preferências e mantém ao reabrir", async ({ page }) => {
    const api = await openNotifications(page);

    await page.getByRole("button", { name: "Preferências" }).click();
    const email = page.getByRole("switch", { name: "E-mail" });
    await expect(email).toHaveAttribute("aria-checked", "true");

    await email.click();
    await expect(page.getByText("Preferências salvas.")).toBeVisible();
    await expect(email).toHaveAttribute("aria-checked", "false");
    expect(
      api.preferenciasSalvas[api.preferenciasSalvas.length - 1],
    ).toMatchObject({
      emailAtivo: false,
      pushAtivo: true,
      fcmToken: "token-do-celular",
    });

    await page.getByRole("button", { name: "Fechar modal" }).click();
    await page.getByRole("button", { name: "Preferências" }).click();
    await expect(page.getByRole("switch", { name: "E-mail" })).toHaveAttribute(
      "aria-checked",
      "false",
    );
  });
});
