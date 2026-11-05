import { test, expect, type Page } from "@playwright/test";

const hoje = new Date();
const p = (n: number) => String(n).padStart(2, "0");
const dia10 = `${hoje.getFullYear()}-${p(hoje.getMonth() + 1)}-10`;
const dia15 = new Date(hoje.getFullYear(), hoje.getMonth(), 15, 12, 0).toISOString();

const veterinario = {
  id: "vet-1",
  name: "Dra. Paula",
  email: "paula@petlife.com",
  role: "Veterinário",
  crmv: "12345",
};

const pacientes = [
  { id: "pet-1", nome: "Belinha", especie: "Cachorro", tutor_id: "tutor-1", tutor_nome: "Ana Souza" },
];

const consultas = [
  {
    id: "consulta-1",
    pet_id: "pet-1",
    autor_id: "tutor-1",
    data: dia10,
    hora: "14:30",
    tipo_atendimento: "Retorno",
    status: "SOLICITADA",
    origem_registro: "TUTOR",
  },
];

const rotina = [
  {
    id: "evento-1",
    userId: "tutor-1",
    petId: "pet-1",
    tipo: "tosa",
    dataHora: dia15,
    observacoes: "Tosa higiênica",
    status: "agendado",
  },
];

async function prepararPagina(page: Page) {
  await page.addInitScript((u) => {
    localStorage.setItem("petlife_token", "token-de-teste");
    localStorage.setItem("petlife_user", JSON.stringify(u));
    localStorage.setItem("hasPickedRole", "true");
  }, veterinario);

  await page.route("**/api/users/me", (route) => route.fulfill({ json: veterinario }));
  await page.route("**/api/pets/shared", (route) => route.fulfill({ json: pacientes }));
  await page.route("**/api/consultas**", (route) => route.fulfill({ json: consultas }));
  await page.route("**/api/EventosRotina/pet/**", (route) => route.fulfill({ json: rotina }));
}

test.describe("Agenda do veterinário", () => {
  test("mostra as consultas dos pacientes", async ({ page }) => {
    await prepararPagina(page);
    await page.goto("/vet/agenda");

    await expect(page.getByRole("heading", { name: "Agenda" })).toBeVisible();
    await expect(page.getByText("14:30 Belinha")).toBeVisible();
  });

  test("mostra a rotina só quando o filtro é ligado", async ({ page }) => {
    await prepararPagina(page);
    await page.goto("/vet/agenda");
    await expect(page.getByText("14:30 Belinha")).toBeVisible();

    await expect(page.getByText("Tosa Belinha")).toHaveCount(0);
    await page.getByLabel("Mostrar rotina dos pacientes").check();
    await expect(page.getByText("Tosa Belinha")).toBeVisible();
  });

  test("abre o prontuário a partir da consulta", async ({ page }) => {
    await prepararPagina(page);
    await page.goto("/vet/agenda");

    await page.getByText("14:30 Belinha").click();
    await expect(page.getByText("Detalhes da consulta")).toBeVisible();

    await page.getByRole("button", { name: "Abrir prontuário" }).click();
    await expect(page).toHaveURL(/\/vet\/pacientes\/pet-1\/consultas$/);
  });

  test("o menu Agenda leva para a página", async ({ page }) => {
    await prepararPagina(page);
    await page.goto("/vet");

    await page.getByRole("link", { name: "Agenda" }).click();
    await expect(page).toHaveURL(/\/vet\/agenda$/);
  });
});
