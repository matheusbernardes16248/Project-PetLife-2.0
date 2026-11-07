import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TreatmentsPage from "./TreatmentsPage";
import { getPet } from "../../services/petService";
import {
  deleteTreatment,
  fetchTreatmentsByPet,
  type TreatmentView,
} from "../../services/treatmentService";

vi.mock("react-router-dom", () => ({
  useParams: () => ({ petId: "pet-1" }),
  useLocation: () => ({ pathname: "/vet/pacientes/pet-1/tratamentos" }),
}));

vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({
    user: { id: "vet-1", name: "Mariana Gressi", role: "Veterinário" },
  }),
}));

vi.mock("../../components/layout/ProntuarioLayout", () => ({
  default: ({
    title,
    petSummary,
    children,
  }: {
    title: string;
    petSummary: string;
    children: React.ReactNode;
  }) => (
    <div>
      <h1>{title}</h1>
      <p>{petSummary}</p>
      {children}
    </div>
  ),
}));

vi.mock("../../components/layout/SiteFooter", () => ({
  default: () => <footer>Rodapé</footer>,
}));

vi.mock("../../services/petService", () => ({
  getPet: vi.fn(),
}));

vi.mock("../../services/treatmentService", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../services/treatmentService")>();
  return {
    ...actual,
    fetchTreatmentsByPet: vi.fn(),
    deleteTreatment: vi.fn(),
  };
});

const initialTreatments: TreatmentView[] = [
  {
    id: "treat-1",
    pet_id: "pet-1",
    medicamento: "Loratadina",
    dose: "5 mg",
    frequencia_horas: 24,
    data_inicio: "2026-11-01",
    ativo: true,
  },
];

describe("TreatmentsPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getPet).mockResolvedValue({
      id: "pet-1",
      nome: "Nina",
      especie: "Cão",
      raca: "Shiba Inu",
    } as Awaited<ReturnType<typeof getPet>>);
    vi.mocked(fetchTreatmentsByPet).mockResolvedValue(initialTreatments);
    vi.mocked(deleteTreatment).mockResolvedValue();
  });

  it("carrega e exibe os tratamentos e o resumo do pet", async () => {
    render(<TreatmentsPage />);

    expect(await screen.findByText("Loratadina")).toBeInTheDocument();
    expect(screen.getByText("Nina • Cão • Shiba Inu")).toBeInTheDocument();
  });

  it("abre o modal ao clicar em + Novo tratamento", async () => {
    render(<TreatmentsPage />);

    fireEvent.click(await screen.findByRole("button", { name: /\+ novo tratamento/i }));
    expect(
      screen.getByRole("heading", { name: /novo tratamento/i }),
    ).toBeInTheDocument();
  });

  it("exclui um tratamento da lista ao clicar em Excluir", async () => {
    render(<TreatmentsPage />);

    const deleteBtn = await screen.findByRole("button", { name: /excluir/i });
    fireEvent.click(deleteBtn);

    await waitFor(() => {
      expect(deleteTreatment).toHaveBeenCalledWith("treat-1");
      expect(screen.queryByText("Loratadina")).not.toBeInTheDocument();
    });
  });
});