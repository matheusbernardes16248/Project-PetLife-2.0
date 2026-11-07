import { beforeEach, describe, expect, it, vi } from "vitest";

const { apiGet } = vi.hoisted(() => ({
  apiGet: vi.fn(),
}));

vi.mock("../api/client", () => ({
  default: {
    get: apiGet,
  },
}));

import {
  createReportTemplate,
  deleteReportTemplate,
  downloadReportPdf,
  executeReport,
  getActiveModulesFromFilters,
  getAvailablePets,
  getTemplatesByVet,
  updateReportTemplate,
} from "./reportService";

const pet = {
  id: "pet-1",
  nome: "Lulu",
  especie: "Felino",
  raca: "Siamês",
  peso_kg: "4.2",
  tutor_nome: "Maria",
};

const consulta = {
  id: "consulta-1",
  pet_id: "pet-1",
  data: "2026-10-25",
  hora: "14:30",
  clinica: "Clínica Vet Care",
  tipo_atendimento: "Rotina",
  motivo: "Check-up",
  status: "CONFIRMADA",
  observacoes: "Consulta de rotina",
};

const vacina = {
  id: "vacina-1",
  pet_id: "pet-1",
  tipo: "V10",
  fabricante: "Zoetis",
  lote: "LT-99",
  data_aplicacao: "2026-10-10",
  data_proxima_dose: "2027-10-10",
  situacao: "Agendada",
  origem_registro: "VETERINARIO",
};

const tratamento = {
  id: "trat-1",
  pet_id: "pet-1",
  medicamento: "Omeprazol",
  dose: "10 mg",
  frequencia_horas: 24,
  data_inicio: "2026-10-15",
  ativo: true,
  observacoes: "Dar em jejum",
};

const diario = {
  id: "diario-1",
  pet_id: "pet-1",
  data_registro: "2026-10-18",
  registro: "Comeu toda a ração",
  tags: ["Apetite", "Normal"],
};

const documento = {
  id: "doc-1",
  pet_id: "pet-1",
  titulo: "Hemograma Completo",
  tipo_doc: "Exame",
  data_upload: "2026-10-20",
};

const eventoRotina = {
  id: "rotina-1",
  petId: "pet-1",
  tipo: "tosa",
  dataHora: "2026-10-28T10:00:00Z",
  observacoes: "Tosa higiênica",
};

function configureApiMock() {
  apiGet.mockImplementation(async (...args: unknown[]) => {
    const path = String(args[0]);

    if (path === "/api/pets/shared") return { data: [pet] };
    if (path.startsWith("/api/treatments/pet/")) return { data: [tratamento] };
    if (path === "/api/vaccines") return { data: [vacina] };
    if (path === "/api/consultas") return { data: [consulta] };
    if (path === "/api/documents") return { data: [documento] };
    if (path === "/api/pet-diary") return { data: [diario] };
    if (path.startsWith("/api/EventosRotina/pet/")) return { data: [eventoRotina] };

    return { data: [] };
  });
}

describe("reportService", () => {
  beforeEach(() => {
    apiGet.mockReset();
    configureApiMock();
    localStorage.clear();
  });

  it("busca os pets compartilhados com o veterinário", async () => {
    await expect(getAvailablePets()).resolves.toEqual([
      expect.objectContaining({
        id: "pet-1",
        nome: "Lulu",
        especie: "Felino",
        tutorNome: "Maria",
      }),
    ]);

    expect(apiGet).toHaveBeenCalledWith("/api/pets/shared");
  });

  it("retorna somente consultas quando a área selecionada é Consulta", async () => {
    const result = await executeReport(
      "Consultas do mês",
      {
        tipoModulo: "Consulta",
        tipoPeriodo: "todos",
        ordenacao: "data_desc",
      },
      "Mariana Gressi",
    );

    expect(result.itens).toHaveLength(1);
    expect(result.itens[0].categoria).toBe("Consulta");
    expect(result.itens[0].itemDetalhe).toContain("Check-up");
  });

  it("permite combinar múltiplos módulos pelas pílulas (ex.: Consulta + Vacina)", async () => {
    const result = await executeReport(
      "Consultas e Vacinas",
      {
        modulosSelecionados: ["Consulta", "Vacina"],
        tipoPeriodo: "todos",
        ordenacao: "antigo_recente",
      },
      "Mariana Gressi",
    );

    const categorias = result.itens.map((item) => item.categoria);
    expect(categorias).toContain("Consulta");
    expect(categorias).toContain("Vacina");
    expect(categorias).not.toContain("Tratamento");
    // Verifica ordenação do mais antigo (10/10) ao mais recente (25/10)
    expect(result.itens[0].data).toBe("2026-10-10");
    expect(result.itens[1].data).toBe("2026-10-25");
  });

  it("puxa os agendamentos da Agenda do Veterinário (consultas confirmadas, vacinas agendadas e rotina)", async () => {
    const result = await executeReport(
      "Agenda da Semana",
      {
        modulosSelecionados: ["Agenda"],
        tipoPeriodo: "todos",
        statusAgenda: "Todos",
      },
      "Mariana Gressi",
    );

    expect(result.itens.length).toBeGreaterThanOrEqual(3);
    expect(result.itens.every((item) => item.categoria === "Agenda")).toBe(true);
    expect(
      result.itens.some((item) => item.itemDetalhe.includes("Clínica Vet Care")),
    ).toBe(true);
    expect(
      result.itens.some((item) => item.itemDetalhe.includes("Rotina do pet: tosa")),
    ).toBe(true);
  });

  it("filtra a Agenda do Veterinário apenas por consultas confirmadas", async () => {
    const result = await executeReport(
      "Consultas Confirmadas na Agenda",
      {
        modulosSelecionados: ["Agenda"],
        tipoPeriodo: "todos",
        statusAgenda: "CONFIRMADA",
      },
      "Mariana Gressi",
    );

    expect(result.itens).toHaveLength(1);
    expect(result.itens[0].status).toBe("Confirmada");
  });

  it("gera o Prontuário Completo do pet ordenado do mais antigo ao mais recente", async () => {
    const result = await executeReport(
      "Prontuário Lulu",
      {
        modoRelatorio: "prontuario_pet",
        petId: "pet-1",
        petNome: "Lulu",
        tipoPeriodo: "todos",
        ordenacao: "antigo_recente",
      },
      "Mariana Gressi",
    );

    // Deve conter Vacina (10/10), Tratamento (15/10), Diário (18/10), Exame/Doc (20/10) e Consulta (25/10)
    expect(result.itens).toHaveLength(5);
    expect(result.itens[0].data).toBe("2026-10-10");
    expect(result.itens[4].data).toBe("2026-10-25");
  });

  it("aplica o período personalizado aos registros", async () => {
    const result = await executeReport(
      "Consultas de outubro",
      {
        tipoModulo: "Consulta",
        tipoPeriodo: "personalizado",
        dataInicio: "2026-10-25",
        dataFim: "2026-10-25",
      },
      "Mariana Gressi",
    );

    expect(result.itens).toHaveLength(1);
    expect(result.itens[0].data).toBe("2026-10-25");
  });

  it("executa o CRUD completo de modelos de relatório no storage", async () => {
    const created = await createReportTemplate({
      veterinario_id: "vet-1",
      nome: "Modelo Mensal",
      descricao: "Resumo mensal",
      filtros: { modulosSelecionados: ["Tratamento", "Vacina"] },
    });

    expect(created.id).toMatch(/^tmpl_/);
    expect(getActiveModulesFromFilters(created.filtros)).toEqual([
      "Tratamento",
      "Vacina",
    ]);

    const list = await getTemplatesByVet("vet-1");
    expect(list).toHaveLength(1);

    const updated = await updateReportTemplate(created.id, {
      nome: "Modelo Mensal Atualizado",
      filtros: { modulosSelecionados: ["Consulta"] },
    });
    expect(updated.nome).toBe("Modelo Mensal Atualizado");

    await deleteReportTemplate(created.id);
    expect(await getTemplatesByVet("vet-1")).toHaveLength(0);
  });

  it("gera o arquivo PDF e aciona o download no navegador", async () => {
    const createObjectURLMock = vi.fn(() => "blob:http://localhost/pdf-mock");
    const revokeObjectURLMock = vi.fn();
    vi.stubGlobal("URL", {
      createObjectURL: createObjectURLMock,
      revokeObjectURL: revokeObjectURLMock,
    });

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    const report = await executeReport(
      "Relatório de Tratamentos",
      { modulosSelecionados: ["Tratamento"], tipoPeriodo: "todos" },
      "Mariana Gressi",
    );

    downloadReportPdf(report);

    expect(createObjectURLMock).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);

    clickSpy.mockRestore();
    vi.unstubAllGlobals();
  });
});