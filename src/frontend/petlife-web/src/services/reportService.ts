export interface ReportFilters {
  tipoRegistro?: "Todos" | "Consulta" | "Tratamento" | "Vacina" | "Exame";
  status?: "Todos" | "Ativo" | "Concluido" | "Cancelado";
  tipoPeriodo?: "predefinido" | "personalizado" | "todos";
  periodoDias?: number;
  dataInicio?: string;
  dataFim?: string;
  petNome?: string;
  especie?: "Todas" | "Canino" | "Felino" | "Ave" | "Outro";
  tutorNome?: string;
  medicamento?: string;
  vacina?: string;
  tipoConsulta?: "Todas" | "Rotina" | "Retorno" | "Emergência" | "Especialidade";
  ordenacao?: "data_desc" | "data_asc" | "pet_asc";
  incluirObservacoes?: boolean;
}

export interface ReportTemplate {
  id: string;
  veterinario_id: string;
  nome: string;
  descricao?: string;
  filtros: ReportFilters;
  criado_em: string;
}

export interface ReportResultItem {
  id: string;
  pacienteNome: string;
  especie: string;
  tutorNome: string;
  categoria: string;
  itemDetalhe: string;
  data: string;
  status: string;
  observacoes: string;
}

export interface GeneratedReportResult {
  titulo: string;
  veterinarioNome: string;
  dataGeracao: string;
  filtrosAplicados: ReportFilters;
  totalRegistros: number;
  itens: ReportResultItem[];
}

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const TEMPLATES_STORAGE_KEY = "@petlife:report_templates";

export const DEFAULT_REPORT_FILTERS: ReportFilters = {
  tipoRegistro: "Todos",
  status: "Todos",
  tipoPeriodo: "predefinido",
  periodoDias: 30,
  dataInicio: "",
  dataFim: "",
  petNome: "",
  especie: "Todas",
  tutorNome: "",
  medicamento: "",
  vacina: "",
  tipoConsulta: "Todas",
  ordenacao: "data_desc",
  incluirObservacoes: true,
};

function getFallbackTemplates(): ReportTemplate[] {
  try {
    const raw = localStorage.getItem(TEMPLATES_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ReportTemplate[]) : [];
  } catch {
    return [];
  }
}

export async function getTemplatesByVet(vetId: string): Promise<ReportTemplate[]> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/reports/templates?vetId=${encodeURIComponent(vetId)}`
    );
    if (!response.ok) throw new Error("Erro ao buscar modelos");
    return (await response.json()) as ReportTemplate[];
  } catch {
    return getFallbackTemplates().filter((t) => t.veterinario_id === vetId);
  }
}

export async function createReportTemplate(
  payload: Omit<ReportTemplate, "id" | "criado_em">
): Promise<ReportTemplate> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/reports/templates`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error("Erro ao salvar modelo");
    return (await response.json()) as ReportTemplate;
  } catch {
    const newTemplate: ReportTemplate = {
      ...payload,
      id: `tmpl_${Date.now()}`,
      criado_em: new Date().toISOString(),
    };
    const list = getFallbackTemplates();
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify([newTemplate, ...list]));
    return newTemplate;
  }
}

export async function updateReportTemplate(
  id: string,
  payload: { nome: string; descricao?: string; filtros: ReportFilters }
): Promise<ReportTemplate> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/reports/templates/${encodeURIComponent(id)}`,
      {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    if (!response.ok) throw new Error("Erro ao atualizar modelo");
    return (await response.json()) as ReportTemplate;
  } catch {
    const list = getFallbackTemplates();
    let updatedItem: ReportTemplate | null = null;

    const updatedList = list.map((item) => {
      if (item.id === id) {
        updatedItem = {
          ...item,
          nome: payload.nome,
          descricao: payload.descricao,
          filtros: payload.filtros,
        };
        return updatedItem;
      }
      return item;
    });

    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(updatedList));

    return (
      updatedItem ?? {
        id,
        veterinario_id: "vet-1",
        nome: payload.nome,
        descricao: payload.descricao,
        filtros: payload.filtros,
        criado_em: new Date().toISOString(),
      }
    );
  }
}

export async function deleteReportTemplate(id: string): Promise<void> {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/reports/templates/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (!response.ok) throw new Error("Erro ao excluir modelo");
  } catch {
    const list = getFallbackTemplates().filter((t) => t.id !== id);
    localStorage.setItem(TEMPLATES_STORAGE_KEY, JSON.stringify(list));
  }
}

export async function executeReport(
  titulo: string,
  filtros: ReportFilters,
  vetNome: string
): Promise<GeneratedReportResult> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/reports/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ titulo, filtros }),
    });
    if (!response.ok) throw new Error("Erro ao gerar relatório");
    return (await response.json()) as GeneratedReportResult;
  } catch {
    const mockData: ReportResultItem[] = [
      {
        id: "1",
        pacienteNome: "Lulu",
        especie: "Felino",
        tutorNome: "Carlos Mendes",
        categoria: "Tratamento",
        itemDetalhe: "Amoxicilina 250mg (a cada 12h)",
        data: "2026-10-28",
        status: "Ativo",
        observacoes: "Boa aceitação da medicação.",
      },
      {
        id: "2",
        pacienteNome: "Thor",
        especie: "Canino",
        tutorNome: "Ana Souza",
        categoria: "Vacina",
        itemDetalhe: "Vacina V10 + Antirrábica",
        data: "2026-10-25",
        status: "Concluido",
        observacoes: "Reforço anual aplicado sem reações.",
      },
      {
        id: "3",
        pacienteNome: "Lulu",
        especie: "Felino",
        tutorNome: "Carlos Mendes",
        categoria: "Consulta",
        itemDetalhe: "Consulta de Rotina",
        data: "2026-10-18",
        status: "Concluido",
        observacoes: "Check-up geral e controle de peso.",
      },
    ];

    const filtrados = mockData.filter((item) => {
      if (filtros.tipoRegistro && filtros.tipoRegistro !== "Todos" && item.categoria !== filtros.tipoRegistro) {
        return false;
      }
      if (filtros.status && filtros.status !== "Todos" && item.status !== filtros.status) {
        return false;
      }
      if (filtros.especie && filtros.especie !== "Todas" && item.especie !== filtros.especie) {
        return false;
      }
      if (filtros.petNome && !item.pacienteNome.toLowerCase().includes(filtros.petNome.toLowerCase())) {
        return false;
      }
      if (filtros.tutorNome && !item.tutorNome.toLowerCase().includes(filtros.tutorNome.toLowerCase())) {
        return false;
      }
      if (filtros.medicamento && !item.itemDetalhe.toLowerCase().includes(filtros.medicamento.toLowerCase())) {
        return false;
      }
      if (filtros.vacina && !item.itemDetalhe.toLowerCase().includes(filtros.vacina.toLowerCase())) {
        return false;
      }
      if (filtros.tipoPeriodo === "personalizado") {
        if (filtros.dataInicio && item.data < filtros.dataInicio) return false;
        if (filtros.dataFim && item.data > filtros.dataFim) return false;
      }
      return true;
    });

    return {
      titulo,
      veterinarioNome: vetNome,
      dataGeracao: new Date().toLocaleDateString("pt-BR"),
      filtrosAplicados: filtros,
      totalRegistros: filtrados.length,
      itens: filtrados,
    };
  }
}

function escapePdfString(text: string): string {
  let result = "";
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    if (code === 40 || code === 41 || code === 92) {
      result += "\\" + text[i];
    } else if (code >= 32 && code <= 126) {
      result += text[i];
    } else if (code >= 160 && code <= 255) {
      result += "\\" + code.toString(8).padStart(3, "0");
    } else {
      result += " ";
    }
  }
  return result;
}

export function downloadReportPdf(report: GeneratedReportResult): void {
  const commands: string[] = [];

  // Cabeçalho colorido PetLife
  commands.push("0.94 0.16 0.55 rg");
  commands.push("40 765 515 48 re f");

  commands.push("BT");
  commands.push("1 1 1 rg");
  commands.push("/F2 16 Tf");
  commands.push(`52 790 Td (${escapePdfString("PetLife - Relatório Clínico Veterinário")}) Tj`);
  commands.push("/F1 10 Tf");
  commands.push(
    `0 -16 Td (${escapePdfString(
      `Emitido por: ${report.veterinarioNome} | Data: ${report.dataGeracao} | Registros: ${report.totalRegistros}`
    )}) Tj`
  );
  commands.push("ET");

  // Título e Resumo de Filtros
  commands.push("BT");
  commands.push("0.06 0.09 0.16 rg");
  commands.push("/F2 14 Tf");
  commands.push(`40 735 Td (${escapePdfString(report.titulo)}) Tj`);

  const f = report.filtrosAplicados;
  const resumoFiltro = `Filtros: Categoria=${f.tipoRegistro ?? "Todos"} | Status=${
    f.status ?? "Todos"
  } | Espécie=${f.especie ?? "Todas"}`;
  commands.push("/F1 9 Tf");
  commands.push("0.39 0.45 0.55 rg");
  commands.push(`0 -16 Td (${escapePdfString(resumoFiltro)}) Tj`);
  commands.push("ET");

  // Linha divisória
  commands.push("0.88 0.91 0.94 RG");
  commands.push("1 w");
  commands.push("40 708 m 555 708 l S");

  let y = 688;

  if (report.itens.length === 0) {
    commands.push("BT");
    commands.push("0.39 0.45 0.55 rg");
    commands.push("/F1 11 Tf");
    commands.push(
      `40 ${y} Td (${escapePdfString(
        "Nenhum registro clínico encontrado para os filtros selecionados."
      )}) Tj`
    );
    commands.push("ET");
  } else {
    report.itens.forEach((item, index) => {
      if (y < 90) return;

      commands.push("BT");
      commands.push("0.06 0.09 0.16 rg");
      commands.push("/F2 11 Tf");
      const mainLine = `${index + 1}. [${item.categoria}] ${item.pacienteNome} (${
        item.especie
      }) - Tutor: ${item.tutorNome}`;
      commands.push(`40 ${y} Td (${escapePdfString(mainLine)}) Tj`);

      commands.push("/F1 10 Tf");
      commands.push("0.20 0.25 0.33 rg");
      const detailLine = `Detalhe: ${item.itemDetalhe} | Data: ${item.data} | Status: ${item.status}`;
      commands.push(`0 -15 Td (${escapePdfString(detailLine)}) Tj`);

      if (report.filtrosAplicados.incluirObservacoes && item.observacoes) {
        commands.push("0.39 0.45 0.55 rg");
        commands.push(`0 -14 Td (${escapePdfString(`Observações: ${item.observacoes}`)}) Tj`);
        y -= 14;
      }

      commands.push("ET");

      y -= 38;
      commands.push("0.94 0.96 0.98 RG");
      commands.push(`40 ${y + 8} m 555 ${y + 8} l S`);
    });
  }

  const streamContent = commands.join("\n");

  const objects: string[] = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n",
    "4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n",
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n",
    `6 0 obj\n<< /Length ${streamContent.length} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += "0000000000 65535 f \n";

  for (let i = 1; i <= objects.length; i++) {
    pdf += `${offsets[i].toString().padStart(10, "0")} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const slug = report.titulo
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

  link.href = url;
  link.download = `${slug || "relatorio-clinico"}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}