import { expect, test } from "@playwright/test";
import { mockPetApi, samplePet } from "./helpers/petApiMock";
import { mockTutorSession } from "./helpers/tutorSession";

async function openTutorPets(
  page: Parameters<typeof mockTutorSession>[0],
  pets: ReturnType<typeof samplePet>[] = [],
) {
  await mockTutorSession(page);
  await mockPetApi(page, pets);
  await page.goto("/tutor/tutor-pets");
}

async function fillPetForm(
  page: Parameters<typeof mockTutorSession>[0],
  values: {
    nome: string;
    especie: string;
    raca?: string;
    dataNascimento?: string;
    peso?: string;
  },
) {
  await expect(page.getByLabel("Nome do Pet")).toBeVisible();
  await page.getByLabel("Nome do Pet").fill(values.nome);
  await page.getByLabel("Espécie").fill(values.especie);
  if (values.raca) await page.getByLabel("Raça").fill(values.raca);
  if (values.dataNascimento) {
    await page.getByLabel("Data de nascimento").fill(values.dataNascimento);
  }
  if (values.peso) await page.getByLabel("Peso").fill(values.peso);
}

test.describe("Gestão de pets (E2E mobile)", () => {
  test("fluxo completo: vazio, cadastrar, editar e excluir", async ({
    page,
  }) => {
    await openTutorPets(page);

    await expect(page.getByText("Nenhum pet cadastrado")).toBeVisible();
    await page.getByRole("button", { name: "Adicionar Pet" }).click();

    await fillPetForm(page, {
      nome: "Lulu",
      especie: "Gato",
      raca: "Vira-lata",
      dataNascimento: "2024-01-10",
      peso: "4.2",
    });
    await page.getByRole("button", { name: "Adicionar pet" }).click();

    await expect(
      page.getByRole("button", { name: "Abrir paciente Lulu" }),
    ).toBeVisible();
    await expect(page.getByText(/Gato/)).toBeVisible();

    await page.getByRole("button", { name: "Abrir paciente Lulu" }).click();
    await expect(page.getByRole("button", { name: "Editar pet" })).toBeVisible();
    await page.getByRole("button", { name: "Editar pet" }).click();

    await expect(page.getByLabel("Nome do Pet")).toHaveValue("Lulu");
    await page.getByLabel("Nome do Pet").fill("Mel");
    await page.getByRole("button", { name: "Salvar alterações do pet" }).click();

    await expect(page.getByText("Mel").first()).toBeVisible();

    page.on("dialog", (dialog) => dialog.accept());
    await page.getByRole("button", { name: "Excluir pet" }).click();

    await expect(page.getByText("Nenhum pet cadastrado")).toBeVisible();
  });

  test("bloqueia o cadastro sem nome ou especie", async ({ page }) => {
    await mockTutorSession(page);
    await mockPetApi(page, []);
    await page.goto("/tutor/pets/add-pet");

    await expect(page.getByLabel("Nome do Pet")).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Adicionar pet" }),
    ).toBeDisabled();
  });

  test("volta para a listagem ao cancelar o cadastro", async ({ page }) => {
    await openTutorPets(page);
    await page.getByRole("button", { name: "Adicionar Pet" }).click();

    await fillPetForm(page, { nome: "Lulu", especie: "Gato" });
    await page.getByRole("button", { name: "Cancelar" }).click();

    await expect(page.getByText("Nenhum pet cadastrado")).toBeVisible();
  });

  test("mantem o pet quando a exclusao e cancelada", async ({ page }) => {
    await openTutorPets(page, [samplePet()]);

    await expect(page.getByText("Lulu")).toBeVisible();
    await page.getByRole("button", { name: "Abrir paciente Lulu" }).click();

    page.once("dialog", (dialog) => dialog.dismiss());
    await page.getByRole("button", { name: "Excluir pet" }).click();

    await expect(page.getByRole("button", { name: "Editar pet" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Excluir pet" })).toBeVisible();
  });
});
