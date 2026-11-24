import type { Page } from "@playwright/test";

export type AccountUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  hasSelectedRole: boolean;
  crmv?: string | null;
  telefone?: string | null;
  cpf?: string | null;
  endereço?: string | null;
  imagem?: string | null;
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

function authResponse(user: AccountUser, token: string) {
  return { token, user };
}

export async function mockAccountApi(page: Page) {
  const user: AccountUser = {
    id: "user-new",
    name: "Marina Lima",
    email: "marina@petlife.test",
    role: "Tutor",
    hasSelectedRole: false,
    crmv: null,
    telefone: null,
    cpf: null,
    endereço: null,
    imagem: null,
  };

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

  await page.route("**/api/users/register", async (route) => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: CORS_HEADERS });
      return;
    }
    const body = route.request().postDataJSON() as {
      name?: string;
      email?: string;
    };
    user.name = body.name ?? user.name;
    user.email = body.email ?? user.email;
    user.role = "Tutor";
    user.hasSelectedRole = false;
    await route.fulfill(fulfillJson(201, authResponse(user, "register-token")));
  });

  await page.route("**/api/users/registerrole", async (route) => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: CORS_HEADERS });
      return;
    }
    const body = route.request().postDataJSON() as {
      role?: string;
      crmv?: string;
    };
    user.role = body.role ?? user.role;
    user.hasSelectedRole = true;
    if (body.crmv) {
      user.crmv = body.crmv;
    }
    await route.fulfill(fulfillJson(200, authResponse(user, "role-token")));
  });

  await page.route("**/api/users/changeprofile", async (route) => {
    if (route.request().method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: CORS_HEADERS });
      return;
    }
    await route.fulfill(fulfillJson(200, user));
  });

  return { user };
}
