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

const mockSharedPets = [
  {
    id: "pet-1",
    nome: "Nina",
    especie: "Canino",
    raca: "Shiba Inu",
    peso_kg: "5.0",
    tutor_id: "tutor-1",
    tutor_nome: "Mari",
  },
  {
    id: "pet-2",
    nome: "Lulu",
    especie: "Felino",
    raca: "Siamês",
    peso_kg: "4.2",
    tutor_id: "tutor-2",
    tutor_nome: "Carlos",
  },
];

async function setupReportsEnvironment(
  page: Page,
  userRole: "Veterinário" | "Tutor" = "Veterinário",
) {
  const activeUser = {
    ...mockVetUser,
    role: userRole,
    tipo: userRole,
    perfil: userRole,
  };
  const validJwt = createValidE2eJwt(activeUser);

  await page.addInitScript(
    ({ user, token }) => {
      try {
        if (window.location.href.startsWith("http")) {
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

          localStorage.removeItem("@petlife:report_templates");
          for (const k of tokenKeys) {
            localStorage.setItem(k, token);
            sessionStorage.setItem(k, token);
          }
          for (const k of userKeys) {
            localStorage.setItem(k, userJson);
            sessionStorage.setItem(k, userJson);
          }
        }
      } catch {
        // Ignora em about:blank
      }
    },
    { user: activeUser, token: validJwt },
  );

  await page.route("**/api/auth/**", async (route) => {
    await route.fulfill({
      status: 200,
      json: { user: activeUser, usuario: activeUser, token: validJwt, accessToken: validJwt },
    });
  });

  await page.route("**/api/users/me", async (route) => {
    await route.fulfill({ status: 200, json: activeUser });
  });

  await page.route("**/api/pets/shared", async (route) => {
    await route.fulfill({ status: 200, json: mockSharedPets });
  });

  await page.route("**/api/treatments/pet/*", async (route) => {
    await route.fulfill({
      status: 200,
      json: [
        {
          id: "trat-1",
          pet_id: "pet-1",
          medicamento: "Loratadina",
          dose: "5 mg",
          frequencia_horas: 24,
          data_inicio: "2026-10-15",
          ativo: true,
          observacoes: "Controle alérgico",
        },
      ],
    });
  });

  await page.route("**/api/vaccines*", async (route) => {
    await route.fulfill({
      status: 200,
      json: [
        {
          id: "vac-1",
          pet_id: "pet-1",
          tipo: "V10 (Polivalente)",
          fabricante: "Zoetis",
          lote: "LT-2026",
          data_aplicacao: "2026-10-10",
          data_proxima_dose: "2027-10-10",
          situacao: "Agendada",
          origem_registro: "Veterinário",
        },
      ],
    });
  });

  await page.route("**/api/consultas*", async (route) => {
    await route.fulfill({
      status: 200,
      json: [
        {
          id: "cons-1",
          pet_id: "pet-1",
          tipo_atendimento: "Rotina",
          data: "2026-10-20",
          hora: "14:00",
          clinica: "Clínica PetLife BH",
          motivo: "Check-up anual",
          status: "CONFIRMADA",
          observacoes: "Paciente estável",
        },
      ],
    });
  });

  await page.route("**/api/documents*", async (route) => {
    await route.fulfill({
      json: [
        {
          id: "doc-1",
          pet_id: "pet-1",
          titulo: "Hemograma Completo",
          tipo_doc: "Exame",
          data_upload: "2026-10-22",
        },
      ],
    });
  });

  await page.route("**/api/pet-diary*", async (route) => {
    await route.fulfill({
      json: [
        {
          id: "dia-1",
          pet_id: "pet-1",
          data_registro: "2026-10-25",
          registro: "Comeu toda a ração e brincou no parque",
          tags: ["Apetite", "Disposição"],
        },
      ],
    });
  });

  await page.route("**/api/EventosRotina/pet/*", async (route) => {
    await route.fulfill({
      json: [
        {
          id: "rot-1",
          petId: "pet-1",
          tipo: "tosa",
          dataHora: "2026-10-28T10:00:00Z",
          observacoes: "Banho e tosa higiênica",
        },
      ],
    });
  });
}

async function gotoReportsPage(page: Page) {
  await page.goto(`${BASE_URL}/vet/relatorios`);

  if (page.url().includes("/login")) {
    const emailInput = page.locator('input[type="email"], input[name="email"]').first();
    const passInput = page.locator('input[type="password"], input[name="password"], input[name="senha"]').first();
    if ((await emailInput.count()) > 0 && (await passInput.count()) > 0) {
      await emailInput.fill(mockVetUser.email);
      await passInput.fill("123456");
      await page.locator('button[type="submit"]').first().click();
      await page.waitForTimeout(300);
      await page.goto(`${BASE_URL}/vet/relatorios`);
    }
  }
}

test.describe("Central de Relatórios e Prontuários do Veterinário (E2E)", () => {
  test("deve exibir estado inicial vazio quando não houver modelos cadastrados", async ({
    page,
  }) => {
    await setupReportsEnvironment(page);
    await gotoReportsPage(page);

    await expect(
      page.getByRole("heading", { name: /relatórios/i }).first(),
    ).toBeVisible();
    await expect(
      page.getByText(/nenhum modelo de relatório cadastrado/i),
    ).toBeVisible();
  });

  test("deve emitir o Prontuário Completo de um Pet selecionando apenas Pet, Período e Ordem", async ({
    page,
  }) => {
    await setupReportsEnvironment(page);
    await gotoReportsPage(page);

    await page.getByRole("button", { name: /gerar prontuário de pet/i }).click();

    await expect(
      page.getByRole("heading", { name: /emitir prontuário completo/i }),
    ).toBeVisible();

    await page.getByLabel(/selecionar pet cadastrado/i).selectOption("pet-1");
    await page.getByLabel(/período do prontuário/i).selectOption("todos");
    await page.getByLabel(/ordem dos registros/i).selectOption("antigo_recente");

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /gerar pdf/i }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toContain("prontuario");
  });



  test("deve redirecionar usuário Tutor ao tentar acessar a rota de relatórios do veterinário", async ({
    page,
  }) => {
    await setupReportsEnvironment(page, "Tutor");
    await gotoReportsPage(page);

    await expect(page).toHaveURL(/\/(tutor\/pets|login)/);
  });
});