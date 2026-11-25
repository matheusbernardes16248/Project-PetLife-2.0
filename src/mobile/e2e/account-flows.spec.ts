import { expect, test, type Page, type Request } from "@playwright/test";
import {
  mockAccountApi,
  multipartField,
} from "./helpers/accountApiMock";

const NEW_USER = {
  name: "Marina Lima",
  email: "marina@petlife.test",
  password: "Senha123!",
};

async function registerNewAccount(page: Page) {
  await mockAccountApi(page);
  await page.goto("/register");

  await page.getByPlaceholder("Digite seu nome").fill(NEW_USER.name);
  await page.getByPlaceholder("seu@email").fill(NEW_USER.email);
  await page.getByPlaceholder("Mínimo 5 caracteres").fill(NEW_USER.password);

  const registerRequest = page.waitForRequest(
    (request) =>
      request.url().includes("/api/users/register") &&
      request.method() === "POST",
  );
  await page.getByText("Criar conta", { exact: true }).last().click();
  const request = await registerRequest;

  expect(request.postDataJSON()).toEqual({
    name: NEW_USER.name,
    email: NEW_USER.email,
    password: NEW_USER.password,
    confirmPassword: NEW_USER.password,
  });

  await expect(page.getByText("Qual é o seu perfil?")).toBeVisible();
}

function expectChangeProfileMultipart(
  request: Request,
  fields: { Name: string; Telefone: string; Endereço: string; Crmv?: string },
) {
  expect(request.headers()["content-type"] ?? "").toMatch(
    /multipart\/form-data/i,
  );
  const body = request.postData() ?? "";
  expect(body).toContain('name="Name"');
  expect(body).toContain('name="Telefone"');
  expect(body).toContain('name="Endereço"');
  expect(multipartField(body, "Name")).toBe(fields.Name);
  expect(multipartField(body, "Telefone")).toBe(fields.Telefone);
  expect(multipartField(body, "Endereço")).toBe(fields.Endereço);
  if (fields.Crmv !== undefined) {
    expect(body).toContain('name="Crmv"');
    expect(multipartField(body, "Crmv")).toBe(fields.Crmv);
  }
}

test.describe("Criação de conta (E2E mobile)", () => {
  test("cadastra tutor e chega na home", async ({ page }) => {
    await registerNewAccount(page);

    const roleRequest = page.waitForRequest(
      (request) =>
        request.url().includes("/api/users/registerrole") &&
        request.method() === "POST",
    );
    await page.getByText("Sou tutor", { exact: true }).click();
    const role = await roleRequest;
    expect(role.postDataJSON()).toEqual({ role: "Tutor" });

    await expect(page.getByText("Complete seu Perfil")).toBeVisible();
    await page.getByPlaceholder("000.000.000-00").fill("12345678901");
    await page.getByPlaceholder("(00) 00000-0000").fill("11987654321");
    await page
      .getByPlaceholder("Rua, número, bairro, cidade, estado")
      .fill("Rua das Flores, 10");

    page.once("dialog", (dialog) => dialog.accept());
    const profileRequest = page.waitForRequest(
      (request) =>
        request.url().includes("/api/users/changeprofile") &&
        request.method() === "POST",
    );
    await page.getByText("Salvar", { exact: true }).click();
    const profile = await profileRequest;
    expectChangeProfileMultipart(profile, {
      Name: NEW_USER.name,
      Telefone: "(11) 98765-4321",
      Endereço: "Rua das Flores, 10",
    });

    await expect(page.getByText("Adicionar primeiro pet")).toBeVisible();
    await expect(page.getByText("Alertas e Lembretes")).toBeVisible();
  });

  test("cadastra veterinário e chega na home", async ({ page }) => {
    await registerNewAccount(page);

    await page.getByText("Sou veterinário", { exact: true }).click();
    await expect(page.getByText("Complete seu Perfil")).toBeVisible();

    await page.getByPlaceholder("SP-12345").fill("SP12345");
    await page
      .getByPlaceholder("Rua, número, bairro, cidade, estado")
      .fill("Av. Brasil, 100");

    page.once("dialog", (dialog) => dialog.accept());
    const roleRequest = page.waitForRequest(
      (request) =>
        request.url().includes("/api/users/registerrole") &&
        request.method() === "POST",
    );
    const profileRequest = page.waitForRequest(
      (request) =>
        request.url().includes("/api/users/changeprofile") &&
        request.method() === "POST",
    );
    await page.getByText("Salvar", { exact: true }).click();

    const role = await roleRequest;
    expect(role.postDataJSON()).toEqual({
      role: "Veterinário",
      crmv: "SP-12345",
    });
    const profile = await profileRequest;
    expectChangeProfileMultipart(profile, {
      Name: NEW_USER.name,
      Telefone: "",
      Endereço: "Av. Brasil, 100",
      Crmv: "SP-12345",
    });

    await expect(page.getByText("Meus Pacientes")).toBeVisible();
    await expect(
      page.getByText("Pacientes sob meus cuidados"),
    ).toBeVisible();
  });
});
