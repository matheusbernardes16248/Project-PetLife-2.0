import { test, expect } from "@playwright/test";
import { mockTutorSession, TUTOR } from "./helpers/tutorSession";

const JSON_HEADERS = { "Content-Type": "application/json" };

function jsonResponse(body: unknown) {
  return {
    status: 200,
    headers: JSON_HEADERS,
    body: JSON.stringify(body),
  };
}

test.describe("Fluxos de conta (E2E)", () => {
  test("cadastra usuário e segue para seleção de perfil", async ({ page }) => {
    await page.route("**/api/users/register", async (route) => {
      await route.fulfill(
        jsonResponse({
          user: {
            id: "user-new",
            name: "Marina Lima",
            email: "marina@petlife.test",
            hasSelectedRole: false,
          },
          token: "register-token",
        }),
      );
    });

    await page.goto("/register");
    await page.getByLabel("Nome completo").fill("Marina Lima");
    await page.getByLabel("E-mail").fill("marina@petlife.test");
    await page.getByLabel("Senha", { exact: true }).fill("Senha123!");
    await page.getByLabel("Confirmar senha").fill("Senha123!");

    const requestPromise = page.waitForRequest("**/api/users/register");
    await page.getByRole("button", { name: "Cadastrar" }).click();
    const request = await requestPromise;

    expect(request.postDataJSON()).toEqual({
      Name: "Marina Lima",
      Email: "marina@petlife.test",
      Password: "Senha123!",
      ConfirmPassword: "Senha123!",
    });
    await expect(page).toHaveURL(/\/register-role$/);
    await expect(
      page.getByRole("heading", { name: "Qual é o seu perfil?" }),
    ).toBeVisible();
  });

  test("faz login e direciona usuário sem perfil selecionado", async ({ page }) => {
    await page.route("**/api/users/login", async (route) => {
      await route.fulfill(
        jsonResponse({
          user: {
            id: "user-login",
            name: "Marina Lima",
            email: "marina@petlife.test",
            hasSelectedRole: false,
          },
          token: "login-token",
        }),
      );
    });

    await page.goto("/login");
    await page.getByLabel("E-mail").fill("marina@petlife.test");
    await page.getByLabel("Senha").fill("Senha123!");

    const requestPromise = page.waitForRequest("**/api/users/login");
    await page.getByRole("button", { name: "Entrar" }).click();
    const request = await requestPromise;

    expect(request.postDataJSON()).toEqual({
      Email: "marina@petlife.test",
      Password: "Senha123!",
    });
    await expect(page).toHaveURL(/\/register-role$/);
    await expect(
      page.getByRole("heading", { name: "Qual é o seu perfil?" }),
    ).toBeVisible();
  });

  test("salva dados do perfil do tutor", async ({ page }) => {
    await mockTutorSession(page);
    await page.route("**/api/users/changeprofile", async (route) => {
      await route.fulfill(jsonResponse(TUTOR));
    });

    await page.goto("/tutor/perfil");
    await expect(page.getByRole("heading", { name: "Perfil" })).toBeVisible();
    await page.locator('input[name="Name"]').fill("Ana Souza Atualizada");
    await page.locator('input[name="Cpf"]').fill("12345678901");
    await page.locator('input[name="Telefone"]').fill("11987654321");
    await page.locator('input[name="Endereço"]').fill("Rua das Flores, 10");

    await page.getByRole("button", { name: "Salvar" }).click();

    await expect(
      page.getByText("Perfil atualizado com sucesso!"),
    ).toBeVisible();
  });

  test("pesquisa veterinários e atualiza os resultados", async ({ page }) => {
    await mockTutorSession(page);
    const searches: string[] = [];
    await page.route("**/api/users/vets**", async (route) => {
      searches.push(new URL(route.request().url()).searchParams.get("search") ?? "");
      await route.fulfill(
        jsonResponse([
          {
            id: "vet-1",
            name: "Dra. Marina Costa",
            role: "Veterinário",
            crmv: "CRMV-SP 12345",
            endereço: "Rua das Palmeiras, 25",
            imagem: null,
          },
        ]),
      );
    });

    await page.goto("/tutor/buscar");
    await expect(
      page.getByRole("heading", { name: "Buscar veterinários" }),
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Dra. Marina Costa" })).toBeVisible();

    const searchInput = page.getByPlaceholder(
      "Buscar por nome, endereço, ou CRMV...",
    );
    await searchInput.fill("Marina");
    await searchInput.press("Enter");

    await expect(page).toHaveURL(/search=Marina/);
    await expect.poll(() => searches).toContain("Marina");
    await expect(page.getByText("1 Veterinários cadastrados")).toBeVisible();
  });

  test("seleciona Tutor e abre a área do tutor", async ({ page }) => {
    await mockTutorSession(page);
    await page.route("**/api/users/registerrole", async (route) => {
      await route.fulfill(
        jsonResponse({
          user: { ...TUTOR, hasSelectedRole: true },
          token: "role-token",
        }),
      );
    });
    await page.route("**/api/pets", async (route) => {
      await route.fulfill(jsonResponse([]));
    });
    await page.route("**/api/EventosRotina/usuario/**", async (route) => {
      await route.fulfill(jsonResponse([]));
    });
    await page.route("**/api/Notificacoes", async (route) => {
      await route.fulfill(jsonResponse([]));
    });

    await page.goto("/register-role");
    await expect(
      page.getByRole("heading", { name: "Qual é o seu perfil?" }),
    ).toBeVisible();

    const requestPromise = page.waitForRequest("**/api/users/registerrole");
    await page.getByRole("button", { name: /Sou tutor/ }).click();
    const request = await requestPromise;

    expect(JSON.parse(request.postData() ?? "null")).toEqual({ role: "Tutor" });
    await expect(page).toHaveURL(/\/tutor$/);
    await expect(page.getByRole("heading", { name: /Olá, Ana/ })).toBeVisible();
  });
});
