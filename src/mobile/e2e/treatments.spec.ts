import { expect, test } from "@playwright/test";
import { mockPetApi, samplePet } from "./helpers/petApiMock";
import { mockTutorSession } from "./helpers/tutorSession";

function getTodayBr() {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, "0");
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const yyyy = now.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

test.describe("Gestão de tratamentos (E2E mobile)", () => {
  test("deve listar os medicamentos do pet e abrir o modal de doses", async ({
    page,
  }) => {
    const pet = samplePet();

    await mockTutorSession(page);
    await mockPetApi(page, [pet]);

    await page.route(`**/api/treatments/pet/${pet.id}`, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([
          {
            id: "treat-1",
            pet_id: pet.id,
            veterinario_id: null,
            medicamento: "Amoxicilina",
            dose: "250 mg",
            frequencia_horas: 12,
            duracao_uso: "7 dias",
            recorrencia: null,
            ciclos: 1,
            data_inicio: "2026-11-22",
            data_fim: "2026-11-28",
            ativo: true,
            observacoes: "Dar após refeição",
            prescrito_por: "Tutor",
            historico_doses: {},
          },
        ]),
      });
    });

    await page.goto(`/shared/pets/${pet.id}/treatments/treatments`);

    await expect(page.getByText("Medicamentos", { exact: true })).toBeVisible();
    await expect(page.getByText(pet.nome)).toBeVisible();
    await expect(page.getByText("Amoxicilina")).toBeVisible();
    await expect(page.getByText("250 mg • a cada 12h")).toBeVisible();

    await page.getByText("Amoxicilina").click();
    await expect(page.getByText("Dose 1", { exact: true })).toBeVisible();
    await expect(page.getByText("Definir Horário")).toBeVisible();
  });

  test("deve abrir a tela de adicionar medicamento e enviar POST /api/treatments", async ({
    page,
  }) => {
    const pet = samplePet();
    let postCalled = false;

    await mockTutorSession(page);
    await mockPetApi(page, [pet]);

    await page.route("**/api/treatments", async (route) => {
      if (route.request().method() === "POST") {
        postCalled = true;
        const body = route.request().postDataJSON();
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ id: "treat-novo", ...body }),
        });
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify([]),
      });
    });

    await page.goto(
      `/shared/pets/${pet.id}/treatments/add-treatment?petName=${encodeURIComponent(pet.nome)}`,
    );

    await expect(page.getByText("Novo Medicamento")).toBeVisible();

    await page.getByPlaceholder("Ex: Antibiótico").fill("Omeprazol");
    await page.getByPlaceholder("Ex: 500").fill("10");
    await page.getByPlaceholder("Ex: 12").fill("24");
    await page.getByPlaceholder("DD/MM/AAAA").first().fill(getTodayBr());
    await page
      .getByPlaceholder("Observações sobre o tratamento...")
      .fill("Em jejum");

    await page.getByText("Salvar").click();

    await expect.poll(() => postCalled).toBe(true);
  });
});