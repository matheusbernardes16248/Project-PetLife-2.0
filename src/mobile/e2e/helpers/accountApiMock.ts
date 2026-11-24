import type { Page, Request } from "@playwright/test";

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

export function isMultipartFormRequest(request: Request): boolean {
  return (request.headers()["content-type"] ?? "")
    .toLowerCase()
    .includes("multipart/form-data");
}

export function multipartField(body: string, name: string): string | undefined {
  const marker = `name="${name}"`;
  const start = body.indexOf(marker);
  if (start < 0) {
    return undefined;
  }

  const crlfHeaderEnd = body.indexOf("\r\n\r\n", start);
  const lfHeaderEnd = body.indexOf("\n\n", start);
  const headerEnd =
    crlfHeaderEnd >= 0
      ? crlfHeaderEnd
      : lfHeaderEnd >= 0
        ? lfHeaderEnd
        : -1;
  if (headerEnd < 0) {
    return undefined;
  }

  const separatorLength = crlfHeaderEnd >= 0 ? 4 : 2;
  const valueStart = headerEnd + separatorLength;
  const crlfValueEnd = body.indexOf("\r\n", valueStart);
  const lfValueEnd = body.indexOf("\n", valueStart);
  const valueEnd =
    crlfValueEnd >= 0 ? crlfValueEnd : lfValueEnd >= 0 ? lfValueEnd : -1;
  const raw = valueEnd < 0 ? body.slice(valueStart) : body.slice(valueStart, valueEnd);
  return raw.replace(/\r$/, "");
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
    const request = route.request();
    if (!isMultipartFormRequest(request)) {
      await route.fulfill(
        fulfillJson(400, {
          type: "https://tools.ietf.org/html/rfc9110#section-15.5.1",
          title: "One or more validation errors occurred.",
          status: 400,
          errors: {
            Name: ["The Name field is required."],
            Endereço: ["The Endereço field is required."],
            Telefone: ["The Telefone field is required."],
          },
        }),
      );
      return;
    }

    const body = request.postData() ?? "";
    const name = multipartField(body, "Name");
    const telefone = multipartField(body, "Telefone");
    const endereco = multipartField(body, "Endereço");
    const crmv = multipartField(body, "Crmv");
    const cpf = multipartField(body, "Cpf");
    if (name !== undefined) {
      user.name = name;
    }
    if (telefone !== undefined) {
      user.telefone = telefone;
    }
    if (endereco !== undefined) {
      user.endereço = endereco;
    }
    if (crmv !== undefined) {
      user.crmv = crmv;
    }
    if (cpf !== undefined) {
      user.cpf = cpf;
    }
    await route.fulfill(fulfillJson(200, user));
  });

  return { user };
}
