import type { Page } from "@playwright/test";

export const TUTOR = {
  id: "tutor-1",
  name: "Ana Souza",
  email: "ana@petlife.test",
  role: "Tutor",
  hasSelectedRole: true,
};

export const VET = {
  id: "vet-1",
  name: "Dra. Paula",
  email: "paula@petlife.test",
  role: "Veterinário",
  hasSelectedRole: true,
  crmv: "SP-12345",
};

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

function fulfillJson(status: number, body: unknown) {
  return {
    status,
    headers: JSON_HEADERS,
    body: JSON.stringify(body),
  };
}

async function mockSession(
  page: Page,
  user: typeof TUTOR | typeof VET,
) {
  await page.addInitScript(() => {
    localStorage.setItem("petlife_token", "e2e-token");
  });

  await page.route("**/api/**", async (route) => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: CORS_HEADERS });
      return;
    }
    await route.fulfill(fulfillJson(200, []));
  });

  await page.route("**/api/users/me", async (route) => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: CORS_HEADERS });
      return;
    }
    await route.fulfill(fulfillJson(200, user));
  });

  await page.route("**/api/Notificacoes**", async (route) => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: CORS_HEADERS });
      return;
    }
    await route.fulfill(fulfillJson(200, []));
  });

  await page.route("**/notificacoes**", async (route) => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: CORS_HEADERS });
      return;
    }
    await route.fulfill(fulfillJson(200, {}));
  });
}

export async function mockTutorSession(page: Page) {
  await mockSession(page, TUTOR);
}

export async function mockVetSession(page: Page) {
  await mockSession(page, VET);
}
