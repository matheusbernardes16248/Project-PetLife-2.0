import { expect, test } from "@playwright/test";
import { mockPetApi, samplePet } from "./helpers/petApiMock";
import { mockVetSession } from "./helpers/tutorSession";

const JSON_HEADERS = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
};

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Access-Control-Allow-Headers": "*",
};

test.describe("Pacientes do veterinário (E2E mobile)", () => {
  test("abre o perfil do paciente a partir da home", async ({ page }) => {
    const pet = samplePet({
      nome: "Belinha",
      especie: "Cachorro",
      raca: "SRD",
    });

    await mockVetSession(page);
    await mockPetApi(page, [pet]);
    await page.route("**/api/pets/shared", async (route) => {
      if (route.request().method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers: CORS_HEADERS });
        return;
      }
      await route.fulfill({
        status: 200,
        headers: JSON_HEADERS,
        body: JSON.stringify([{ ...pet, tutor_nome: "Ana Souza" }]),
      });
    });

    await page.goto("/vet");

    await expect(page.getByText("Meus Pacientes")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Abrir paciente Belinha" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Abrir paciente Belinha" }).click();

    await expect(page).toHaveURL(/\/vet\/patients\/pet-1/);
    await expect(page.getByText("Pet não encontrado")).toHaveCount(0);
    await expect(page.getByText("Belinha").first()).toBeVisible();
    await expect(page.getByText("Visão Geral")).toBeVisible();
    await expect(page.getByText("Informações do Paciente")).toBeVisible();
  });
});
