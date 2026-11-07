import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ReportFormModal from "./ReportFormModal";
import type { PetSummary } from "../../services/reportService";

const mockPets: PetSummary[] = [
  {
    id: "pet-1",
    nome: "Nina",
    especie: "Canino",
    raca: "Shiba Inu",
    tutorNome: "Mariana",
  },
];

describe("ReportFormModal", () => {
  const onClose = vi.fn();
  const onSubmitTemplate = vi.fn();
  const onUpdateTemplate = vi.fn();
  const onExecuteReport = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("exibe apenas Pet, Período e Ordem no modo Prontuário Completo (1 etapa)", () => {
    render(
      <ReportFormModal
        isOpen={true}
        onClose={onClose}
        mode="prontuario_pet"
        availablePets={mockPets}
        onExecuteReport={onExecuteReport}
      />,
    );

    expect(
      screen.getByRole("heading", { name: /emitir prontuário completo do pet/i }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/selecionar pet cadastrado/i), {
      target: { value: "pet-1" },
    });

    fireEvent.click(screen.getByRole("button", { name: /gerar pdf/i }));

    expect(onExecuteReport).toHaveBeenCalledWith(
      expect.stringContaining("Prontuário"),
      expect.objectContaining({
        modoRelatorio: "prontuario_pet",
        petId: "pet-1",
        petNome: "Nina",
      }),
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("permite selecionar múltiplas pílulas de dados no modo Relatório Avulso (2 etapas)", () => {
    render(
      <ReportFormModal
        isOpen={true}
        onClose={onClose}
        mode="ad_hoc"
        availablePets={mockPets}
        onExecuteReport={onExecuteReport}
      />,
    );

    // Seleciona as pílulas "Consultas" e "Agenda (Agendamentos)"
    fireEvent.click(screen.getByRole("button", { name: /consultas/i }));
    fireEvent.click(screen.getByRole("button", { name: /agenda \(agendamentos\)/i }));

    // Avança para a etapa 2 (Filtros finos e revisão)
    fireEvent.click(screen.getByRole("button", { name: /continuar/i }));

    expect(
      screen.getByText(/filtros da agenda do veterinário/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/filtros de consultas/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /gerar pdf/i }));

    expect(onExecuteReport).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        modulosSelecionados: ["Consulta", "Agenda"],
      }),
    );
  });

  it("pede o nome do modelo na etapa 1 e salva o modelo na etapa 3 (modo create_template)", () => {
    render(
      <ReportFormModal
        isOpen={true}
        onClose={onClose}
        mode="create_template"
        availablePets={mockPets}
        onSubmitTemplate={onSubmitTemplate}
      />,
    );

    // Etapa 1: Identificação
    fireEvent.change(screen.getByLabelText(/nome do modelo/i), {
      target: { value: "Controle de Vacinas e Agenda" },
    });
    fireEvent.click(screen.getByRole("button", { name: /continuar/i }));

    // Etapa 2: Escopo e Pílulas
    fireEvent.click(screen.getByRole("button", { name: /vacinas/i }));
    fireEvent.click(screen.getByRole("button", { name: /continuar/i }));

    // Etapa 3: Filtros específicos e salvar
    fireEvent.change(screen.getByLabelText(/tipo da vacina/i), {
      target: { value: "V10" },
    });
    fireEvent.click(screen.getByRole("button", { name: /salvar modelo/i }));

    expect(onSubmitTemplate).toHaveBeenCalledWith({
      nome: "Controle de Vacinas e Agenda",
      descricao: undefined,
      filtros: expect.objectContaining({
        modulosSelecionados: ["Vacina"],
        vacinaTipo: "V10",
      }),
    });
  });
});