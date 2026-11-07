import { test, expect, type Page } from "@playwright/test";

const BASE_URL = "http://localhost:5173";

function createValidE2eJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const body = btoa(
    JSON.stringify({
      ...payload,
      iat: Math.floor(Date.now() / 1000) - 60,
      exp: Math.floor(Date.now() / 1000) + 86400,
    }),
  )
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return `${header}.${body}.e2e_valid_signature`;
}

const mockVetUser = {
  id: "vet-1",
  sub: "vet-1",
  userId: "vet-1",
  name: "Mariana Gressi",
  nome: "Mariana Gressi",
  email: "mariana.vet@petlife.com",
  role: "Veterinário",
  tipo: "Veterinário",
  perfil: "Veterinário",
};

const VALID_JWT = createValidE2eJwt(mockVetUser);

const mockPet = {
  id: "pet-1",
  nome: "Nina",
  especie: "Canino",
  raca: "Shiba Inu",
  peso_kg: 5.0,
  tutor_id: "tutor-1",
  tutor_nome: "Mari",
};

interface MockTreatment {
  id: string;
  pet_id: string;
  veterinario_id?: string | null;
  medicamento: string;
  dose: string;
  frequencia_horas?: number | null;
  data_inicio: string;
  data_fim?: string | null;
  ativo: boolean;
  observacoes?: string | null;
}

async function setupTreatmentsEnvironment(page: Page, initialList?: MockTreatment[]) {
  await page.addInitScript(
    ({ user, token }) => {
      try {
        const userJson = JSON.stringify(user);
        const tokenKeys = [
          "token",
          "@petlife:token",
          "petlife_token",
          "petlife:token",
          "authToken",
          "auth_token",
          "accessToken",
          "jwt",
        ];
        const userKeys = [
          "user",
          "@petlife:user",
          "petlife_user",
          "petlife:user",
          "authUser",
          "auth_user",
          "currentUser",
        ];

        for (const k of tokenKeys) {
          localStorage.setItem(k, token);
          sessionStorage.setItem(k, token);
        }
        for (const k of userKeys) {
          localStorage.setItem(k, userJson);
          sessionStorage.setItem(k, userJson);
        }
      } catch {
        // Ignora erro de segurança em about:blank
      }
    },
    { user: mockVetUser, token: VALID_JWT },
  );

  let treatments: MockTreatment[] = initialList ?? [
    {
      id: "treat-1",
      pet_id: "pet-1",
      medicamento: "Loratadina",
      dose: "5 mg",
      frequencia_horas: 24,
      data_inicio: "2026-11-01",
      ativo: true,
      observacoes: "Uso contínuo para alergia",
    },
  ];

  // Intercepta chamadas de autenticação e perfil
  await page.route("**/api/auth/**", async (route) => {
    await route.fulfill({
      status: 200,
      json: { user: mockVetUser, usuario: mockVetUser, token: VALID_JWT, accessToken: VALID_JWT },
    });
  });

  await page.route("**/api/users/me", async (route) => {
    await route.fulfill({ status: 200, json: mockVetUser });
  });

  await page.route("**/api/pets/shared", async (route) => {
    await route.fulfill({ status: 200, json: [mockPet] });
  });

  await page.route("**/api/pets/*", async (route) => {
    if (route.request().url().endsWith("/shared")) {
      await route.fulfill({ status: 200, json: [mockPet] });
      return;
    }
    await route.fulfill({ status: 200, json: mockPet });
  });

  await page.route("**/api/treatments/pet/*", async (route) => {
    await route.fulfill({ status: 200, json: treatments });
  });

  await page.route("**/api/treatments", async (route) => {
    if (route.request().method() === "POST") {
      const body = route.request().postDataJSON() as Omit<MockTreatment, "id">;
      const created: MockTreatment = {
        ...body,
        id: `treat-${Date.now()}`,
      };
      treatments = [created, ...treatments];
      await route.fulfill({ status: 201, json: created });
      return;
    }
    await route.fulfill({ status: 200, json: treatments });
  });

  await page.route("**/api/treatments/*", async (route) => {
    const method = route.request().method();
    const urlParts = route.request().url().split("/");
    const id = urlParts[urlParts.length - 1];

    if (method === "PUT") {
      const body = route.request().postDataJSON() as Omit<MockTreatment, "id">;
      const updated: MockTreatment = { ...body, id };
      treatments = treatments.map((item) => (item.id === id ? updated : item));
      await route.fulfill({ status: 200, json: updated });
      return;
    }

    if (method === "DELETE") {
      treatments = treatments.filter((item) => item.id !== id);
      await route.fulfill({ status: 204, body: "" });
      return;
    }

    await route.continue();
  });
}

async function gotoTreatmentsPage(page: Page, petId = "pet-1") {
  const candidatePaths = [
    `/vet/pacientes/${petId}/tratamentos`,
    `/prontuario/${petId}/tratamentos`,
    `/tutor/pets/${petId}/tratamentos`,
    `/pets/${petId}/tratamentos`,
  ];

  for (const path of candidatePaths) {
    await page.goto(`${BASE_URL}${path}`);

    // Caso tenha redirecionado para /login, realiza o login simulado e tenta novamente
    if (page.url().includes("/login")) {
      const emailInput = page.locator('input[type="email"], input[name="email"]').first();
      const passInput = page.locator('input[type="password"], input[name="password"], input[name="senha"]').first();
      if ((await emailInput.count()) > 0 && (await passInput.count()) > 0) {
        await emailInput.fill(mockVetUser.email);
        await passInput.fill("123456");
        await page.locator('button[type="submit"]').first().click();
        await page.waitForTimeout(300);
        await page.goto(`${BASE_URL}${path}`);
      }
    }

    const newBtn = page.getByRole("button", { name: /\+ novo tratamento/i });
    try {
      await newBtn.waitFor({ state: "visible", timeout: 2500 });
      return;
    } catch {
      // Tenta o próximo caminho candidato
    }
  }
}

test.describe("Prontuário - Página de Tratamentos (E2E)", () => {
  test("deve exibir os tratamentos do pet e os detalhes formatados no card", async ({
    page,
  }) => {
    await setupTreatmentsEnvironment(page);
    await gotoTreatmentsPage(page);

    await expect(page.getByRole("heading", { name: /tratamentos/i }).first()).toBeVisible();
    await expect(page.getByText("Loratadina")).toBeVisible();
    await expect(page.getByText(/5 mg/i)).toBeVisible();
    await expect(page.getByText("Ativo")).toBeVisible();
  });

  test("deve validar os campos obrigatórios antes de salvar um novo tratamento", async ({
    page,
  }) => {
    await setupTreatmentsEnvironment(page);
    await gotoTreatmentsPage(page);

    await page.getByRole("button", { name: /\+ novo tratamento/i }).click();
    await expect(page.getByRole("heading", { name: /novo tratamento/i })).toBeVisible();

    await page.getByRole("button", { name: /salvar alterações/i }).click();

    await expect(
      page.getByText(/preencha pelo menos o medicamento, a dose e a data de início/i),
    ).toBeVisible();
  });

  test("deve criar um novo tratamento e adicioná-lo à grade", async ({ page }) => {
    await setupTreatmentsEnvironment(page);
    await gotoTreatmentsPage(page);

    await page.getByRole("button", { name: /\+ novo tratamento/i }).click();

    await page.getByLabel(/medicamento/i).fill("Amoxicilina");
    await page.getByLabel(/dose/i).fill("250 mg");
    await page.getByLabel(/frequência/i).fill("12");
    await page.getByLabel(/data de início/i).fill("2026-11-05");
    await page.getByLabel(/data de fim/i).fill("2026-11-12");
    await page.getByLabel(/observações/i).fill("Administrar após a refeição");

    await page.getByRole("button", { name: /salvar alterações/i }).click();

    await expect(page.getByText("Amoxicilina")).toBeVisible();
    await expect(page.getByText(/250 mg/i)).toBeVisible();
  });

  test("deve editar um tratamento existente e alterar seu status para Concluído", async ({
    page,
  }) => {
    await setupTreatmentsEnvironment(page);
    await gotoTreatmentsPage(page);

    await page.getByRole("button", { name: /editar/i }).first().click();
    await expect(page.getByRole("heading", { name: /editar tratamento/i })).toBeVisible();

    await page.getByLabel(/dose/i).fill("10 mg");
    await page.getByLabel(/status/i).selectOption("Concluído");
    await page.getByRole("button", { name: /salvar alterações/i }).click();

    await expect(page.getByText(/10 mg/i)).toBeVisible();
    await expect(page.getByText("Concluído")).toBeVisible();
  });

  test("deve excluir um tratamento e mostrar mensagem de lista vazia", async ({
    page,
  }) => {
    await setupTreatmentsEnvironment(page);
    await gotoTreatmentsPage(page);

    await expect(page.getByText("Loratadina")).toBeVisible();
    await page.getByRole("button", { name: /excluir/i }).first().click();

    await expect(page.getByText("Loratadina")).toHaveCount(0);
    await expect(page.getByText(/nenhum tratamento cadastrado/i)).toBeVisible();
  });
});