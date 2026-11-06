import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import VetAgendaPage from "./VetAgendaPage";
import { fetchConsultasByPet, updateConsulta } from "../../services/consultaService";
import { fetchVaccinesByPet } from "../../services/vaccineService";
import {
  buscarPacientesDoVet,
  buscarRotinaDoPet,
} from "../../services/vetAgendaService";

const navigateMock = vi.fn();

vi.mock("react-router-dom", async (original) => ({
  ...(await original<typeof import("react-router-dom")>()),
  useNavigate: () => navigateMock,
}));

vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "vet-1", name: "Dra. Paula" } }),
}));

vi.mock("../../components/layout/VetLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("../../components/prontuario/ConsultaFormModal", () => ({
  default: ({ isOpen, petName }: { isOpen: boolean; petName?: string }) =>
    isOpen ? <div>Formulário de consulta para {petName}</div> : null,
}));

vi.mock("../../components/prontuario/VaccineFormModal", () => ({
  default: ({ isOpen, petName, isVet }: { isOpen: boolean; petName?: string; isVet: boolean }) =>
    isOpen ? <div>Formulário de vacina para {petName}{isVet ? " (vet)" : ""}</div> : null,
}));

vi.mock("../../services/vaccineService", () => ({
  fetchVaccinesByPet: vi.fn(),
}));

vi.mock("../../services/consultaService", async (original) => ({
  ...(await original<typeof import("../../services/consultaService")>()),
  fetchConsultasByPet: vi.fn(),
  updateConsulta: vi.fn(),
}));

vi.mock("../../services/vetAgendaService", () => ({
  buscarPacientesDoVet: vi.fn(),
  buscarRotinaDoPet: vi.fn(),
}));

const nomesMeses = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const hoje = new Date();
const p2 = (n: number) => String(n).padStart(2, "0");
const prefixo = `${hoje.getFullYear()}-${p2(hoje.getMonth() + 1)}`;
const diaFuturo = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1);
const textoDiaFuturo = `${diaFuturo.getFullYear()}-${p2(diaFuturo.getMonth() + 1)}-${p2(diaFuturo.getDate())}`;
const meioDiaDoDia15 = new Date(hoje.getFullYear(), hoje.getMonth(), 15, 12, 0).toISOString();

const pacientes = [
  { id: "pet-1", nome: "Belinha", especie: "Cachorro", tutor_id: "tutor-1", tutor_nome: "Ana Souza" },
];

const consultas = [
  {
    id: "consulta-1",
    pet_id: "pet-1",
    autor_id: "tutor-1",
    data: textoDiaFuturo,
    hora: "14:30",
    tipo_atendimento: "Retorno",
    clinica: "Clínica Bicho Feliz",
    motivo: "Revisão",
    status: "SOLICITADA",
    origem_registro: "TUTOR",
  },
  {
    id: "consulta-2",
    pet_id: "pet-1",
    autor_id: "vet-1",
    data: `${prefixo}-10`,
    hora: "09:00",
    tipo_atendimento: "Rotina",
    status: "REALIZADA",
    origem_registro: "VETERINARIO",
  },
];

const rotina = [
  {
    id: "evento-1",
    userId: "tutor-1",
    petId: "pet-1",
    tipo: "tosa",
    dataHora: meioDiaDoDia15,
    observacoes: "Tosa higiênica",
    status: "agendado",
  },
];

describe("Agenda do veterinário", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(buscarPacientesDoVet).mockResolvedValue(pacientes as never);
    vi.mocked(fetchConsultasByPet).mockResolvedValue(consultas as never);
    vi.mocked(buscarRotinaDoPet).mockResolvedValue(rotina as never);
    vi.mocked(updateConsulta).mockResolvedValue({} as never);
    vi.mocked(fetchVaccinesByPet).mockResolvedValue([]);
  });

  it("mostra o título, o mês atual e as consultas dos pacientes", async () => {
    render(<VetAgendaPage />);

    expect(screen.getByRole("heading", { name: "Agenda" })).toBeInTheDocument();
    expect(
      screen.getByText(`${nomesMeses[hoje.getMonth()]} ${hoje.getFullYear()}`)
    ).toBeInTheDocument();
    expect(await screen.findByText("09:00 Belinha")).toBeInTheDocument();
    expect(fetchConsultasByPet).toHaveBeenCalledWith("pet-1");
  });

  it("avisa quantas consultas solicitadas estão aguardando", async () => {
    render(<VetAgendaPage />);

    expect(
      await screen.findByText("1 consulta solicitada por tutor está aguardando.")
    ).toBeInTheDocument();
  });

  it("não mostra a rotina até ligar o filtro", async () => {
    render(<VetAgendaPage />);
    await screen.findByText("09:00 Belinha");

    expect(screen.queryByText("12:00 Tosa Belinha")).not.toBeInTheDocument();
    expect(buscarRotinaDoPet).not.toHaveBeenCalled();

    fireEvent.click(screen.getByLabelText("Mostrar rotina dos pacientes"));

    expect(await screen.findByText("12:00 Tosa Belinha")).toBeInTheDocument();
    expect(buscarRotinaDoPet).toHaveBeenCalledWith("pet-1");
  });

  it("abre os detalhes da consulta e leva ao prontuário", async () => {
    render(<VetAgendaPage />);

    fireEvent.click(await screen.findByText("09:00 Belinha"));

    expect(screen.getByText("Detalhes da consulta")).toBeInTheDocument();
    expect(screen.getByText("Ana Souza")).toBeInTheDocument();
    expect(screen.getByText("Você")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Abrir prontuário" }));

    expect(navigateMock).toHaveBeenCalledWith("/vet/pacientes/pet-1/consultas");
  });

  it("mostra a rotina do tutor só para leitura", async () => {
    render(<VetAgendaPage />);
    await screen.findByText("09:00 Belinha");

    fireEvent.click(screen.getByLabelText("Mostrar rotina dos pacientes"));
    fireEvent.click(await screen.findByText("12:00 Tosa Belinha"));

    expect(screen.getByText("Rotina do paciente")).toBeInTheDocument();
    expect(screen.getByText("Tosa higiênica")).toBeInTheDocument();
    expect(
      screen.getByText("Agendamento criado pelo tutor. Só ele pode alterar.")
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar" })).not.toBeInTheDocument();
  });

  it("escolhe o paciente e abre o formulário completo de consulta", async () => {
    render(<VetAgendaPage />);
    await screen.findByText("09:00 Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));
    expect(screen.getByLabelText("Paciente")).toHaveValue("pet-1");

    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() => {
      expect(screen.getByText("Formulário de consulta para Belinha")).toBeInTheDocument();
    });
  });

  it("mostra as consultas de amanhã na visão do dia, em ordem de horário", async () => {
    render(<VetAgendaPage />);
    await screen.findByText("09:00 Belinha");

    fireEvent.click(screen.getByRole("button", { name: "Dia" }));
    fireEvent.click(screen.getByLabelText("Próximo dia"));

    expect(screen.getByText("14:30")).toBeInTheDocument();
    expect(screen.getAllByText("Belinha").length).toBeGreaterThan(0);
  });

  it("confirma a consulta pedida pelo tutor com este veterinário", async () => {
    vi.mocked(fetchConsultasByPet).mockResolvedValue([
      {
        ...consultas[0],
        id: "consulta-3",
        data: `${prefixo}-12`,
        hora: "11:00",
        veterinario_id: "vet-1",
      },
    ] as never);
    render(<VetAgendaPage />);

    fireEvent.click(await screen.findByText("11:00 Belinha"));
    fireEvent.click(screen.getByRole("button", { name: "Confirmar consulta" }));

    await waitFor(() => {
      expect(updateConsulta).toHaveBeenCalledWith("consulta-3", {
        status: "CONFIRMADA",
        solicitante_id: "vet-1",
      });
    });
  });

  it("não mostra Confirmar fora de um pedido feito com este veterinário", async () => {
    render(<VetAgendaPage />);

    fireEvent.click(await screen.findByText("09:00 Belinha"));

    expect(screen.queryByRole("button", { name: "Confirmar consulta" })).not.toBeInTheDocument();
  });

  it("recusa o pedido do tutor depois de confirmar a recusa", async () => {
    vi.mocked(fetchConsultasByPet).mockResolvedValue([
      {
        ...consultas[0],
        id: "consulta-3",
        data: `${prefixo}-12`,
        hora: "11:00",
        veterinario_id: "vet-1",
      },
    ] as never);
    render(<VetAgendaPage />);

    fireEvent.click(await screen.findByText("11:00 Belinha"));
    fireEvent.click(screen.getByRole("button", { name: "Recusar" }));

    expect(screen.getByText(/Recusar este pedido\?/)).toBeInTheDocument();
    expect(updateConsulta).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Sim, recusar" }));

    await waitFor(() => {
      expect(updateConsulta).toHaveBeenCalledWith("consulta-3", {
        status: "CANCELADA",
        solicitante_id: "vet-1",
      });
    });
  });

  it("não mostra consultas canceladas ou recusadas", async () => {
    vi.mocked(fetchConsultasByPet).mockResolvedValue([
      { ...consultas[1] },
      { ...consultas[0], id: "consulta-4", data: `${prefixo}-12`, hora: "11:00", status: "CANCELADA" },
    ] as never);
    render(<VetAgendaPage />);

    await screen.findByText("09:00 Belinha");
    expect(screen.queryByText("11:00 Belinha")).not.toBeInTheDocument();
  });

  it("agenda uma vacina com o formulário do prontuário", async () => {
    render(<VetAgendaPage />);
    await screen.findByText("09:00 Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));
    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "vacina" } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar" }));

    await waitFor(() => {
      expect(screen.getByText("Formulário de vacina para Belinha (vet)")).toBeInTheDocument();
    });
    expect(screen.queryByText(/Formulário de consulta/)).not.toBeInTheDocument();
  });

  it("mostra as vacinas dos pacientes na agenda", async () => {
    vi.mocked(fetchVaccinesByPet).mockResolvedValue([
      {
        id: "vacina-1",
        pet_id: "pet-1",
        tipo: "V10",
        data_aplicacao: `${prefixo}-08`,
        origem_registro: "VETERINARIO",
        alerta_reforco: true,
      },
    ] as never);
    render(<VetAgendaPage />);

    fireEvent.click(await screen.findByText("Vacina V10 Belinha"));
    expect(navigateMock).toHaveBeenCalledWith("/vet/pacientes/pet-1/vacinas");
  });
});
