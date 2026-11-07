import { describe, it, expect, beforeEach, vi } from "vitest";

const { apiGet, apiPost, apiPut, apiDelete } = vi.hoisted(() => ({
  apiGet: vi.fn(),
  apiPost: vi.fn(),
  apiPut: vi.fn(),
  apiDelete: vi.fn(),
}));

vi.mock("../api/client", () => ({
  default: {
    get: apiGet,
    post: apiPost,
    put: apiPut,
    delete: apiDelete,
  },
}));

import {
  formatTreatmentDetails,
  fetchTreatmentsByPet,
  createTreatment,
  updateTreatment,
  deleteTreatment,
} from "./treatmentService";

describe("treatmentService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe("formatTreatmentDetails", () => {
    it("deve formatar os detalhes com dose, frequência e data de início", () => {
      const text = formatTreatmentDetails({
        id: "1",
        pet_id: "pet-1",
        medicamento: "Antibiótico",
        dose: "50mg",
        frequencia_horas: 8,
        data_inicio: "2026-11-01",
        ativo: true,
      });

      expect(text).toContain("50mg");
      expect(text).toContain("a cada 8h");
      expect(text).toContain("início 01/11/2026");
    });

    it("deve formatar corretamente quando não houver frequência informada", () => {
      const text = formatTreatmentDetails({
        id: "2",
        pet_id: "pet-1",
        medicamento: "Pomada",
        dose: "1 aplicação",
        data_inicio: "2026-11-01",
        ativo: false,
      });

      expect(text).toContain("1 aplicação");
      expect(text).not.toContain("a cada");
      expect(text).toContain("01/11/2026");
    });
  });

  describe("operações de API e fallback local", () => {
    it("deve buscar tratamentos da API quando disponíveis", async () => {
      const mockList = [
        {
          id: "t-1",
          pet_id: "pet-1",
          medicamento: "Loratadina",
          dose: "5 mg",
          data_inicio: "2026-11-10",
          ativo: true,
        },
      ];
      apiGet.mockResolvedValueOnce({ data: mockList });

      const result = await fetchTreatmentsByPet("pet-1");
      expect(apiGet).toHaveBeenCalledWith("/api/treatments/pet/pet-1");
      expect(result).toEqual(mockList);
    });

    it("deve criar, atualizar e excluir tratamento no fallback local quando a API falhar", async () => {
      apiPost.mockRejectedValueOnce(new Error("Offline"));
      apiPut.mockRejectedValueOnce(new Error("Offline"));
      apiDelete.mockRejectedValueOnce(new Error("Offline"));

      const payload = {
        pet_id: "pet-1",
        medicamento: "Dipirona",
        dose: "10 gotas",
        frequencia_horas: 12,
        data_inicio: "2026-11-02",
        ativo: true,
      };

      const created = await createTreatment(payload);
      expect(created.id).toMatch(/^treat-/);
      expect(created.medicamento).toBe("Dipirona");

      const updated = await updateTreatment(created.id, {
        ...payload,
        dose: "15 gotas",
        ativo: false,
      });
      expect(updated.dose).toBe("15 gotas");
      expect(updated.ativo).toBe(false);

      await deleteTreatment(created.id);
      apiGet.mockRejectedValueOnce(new Error("Offline"));
      const remaining = await fetchTreatmentsByPet("pet-1");
      expect(remaining.some((item) => item.id === created.id)).toBe(false);
    });
  });
});