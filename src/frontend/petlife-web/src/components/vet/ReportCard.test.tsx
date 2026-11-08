import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ReportCard from "./ReportCard";
import type { ReportTemplate } from "../../services/reportService";

const mockTemplate: ReportTemplate = {
  id: "tmpl-1",
  veterinario_id: "vet-1",
  nome: "Acompanhamento Clínico",
  descricao: "Consultas e Agenda da semana",
  filtros: {
    modulosSelecionados: ["Consulta", "Agenda"],
    tipoPeriodo: "predefinido",
    periodoDias: 15,
    petNome: "Nina",
  },
  criado_em: "2026-11-02T10:00:00.000Z",
};

describe("ReportCard", () => {
  it("renderiza o título, a descrição e as badges dos módulos selecionados", () => {
    render(
      <ReportCard
        template={mockTemplate}
        onRun={vi.fn()}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(screen.getByText("Acompanhamento Clínico")).toBeInTheDocument();
    expect(screen.getByText("Consultas e Agenda da semana")).toBeInTheDocument();
    expect(screen.getByText("Consulta")).toBeInTheDocument();
    expect(screen.getByText("Agenda")).toBeInTheDocument();
    expect(screen.getByText(/últimos 15 dias/i)).toBeInTheDocument();
    expect(screen.getByText("Pet: Nina")).toBeInTheDocument();
  });

  it("aciona os callbacks onEdit, onDelete e onRun ao clicar nos botões", () => {
    const onRun = vi.fn();
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <ReportCard
        template={mockTemplate}
        onRun={onRun}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /editar/i }));
    expect(onEdit).toHaveBeenCalledWith(mockTemplate);

    fireEvent.click(screen.getByRole("button", { name: /excluir/i }));
    expect(onDelete).toHaveBeenCalledWith(mockTemplate);

    fireEvent.click(screen.getByRole("button", { name: /emitir relatório/i }));
    expect(onRun).toHaveBeenCalledWith(mockTemplate);
  });
});