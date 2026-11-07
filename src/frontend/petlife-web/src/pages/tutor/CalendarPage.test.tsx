import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import CalendarPage from "./CalendarPage";
import {
  buscarEventosDoUsuario,
  buscarPetsDoTutor,
  apagarEvento,
  atualizarEvento,
  criarEvento,
} from "../../services/eventoRotinaService";
import {
  fetchConsultasByPet,
  createConsulta,
  updateConsulta,
} from "../../services/consultaService";
import {
  atualizarVacina,
  buscarVeterinariosDosPets,
  criarVacinaComHora,
} from "../../services/agendaService";
import { deleteVaccine, fetchVaccinesByPet } from "../../services/vaccineService";

vi.mock("../../services/vaccineService", () => ({
  fetchVaccinesByPet: vi.fn(),
  deleteVaccine: vi.fn(),
  STATUS_VACINA_LABEL: {
    AGENDADA: "Agendada",
    CONFIRMADA: "Confirmada",
    APLICADA: "Aplicada",
    EXPIRADA: "Expirada",
  },
}));

vi.mock("../../contexts/AuthContext", () => ({
  useAuth: () => ({ user: { id: "user-1", name: "Ana Souza" } }),
}));

vi.mock("../../components/layout/TutorLayout", () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock("../../services/eventoRotinaService", () => ({
  buscarEventosDoUsuario: vi.fn(),
  buscarPetsDoTutor: vi.fn(),
  criarEvento: vi.fn(),
  atualizarEvento: vi.fn(),
  apagarEvento: vi.fn(),
}));

vi.mock("../../services/agendaService", () => ({
  buscarVeterinariosDosPets: vi.fn(),
  atualizarVacina: vi.fn(),
  criarVacinaComHora: vi.fn(),
}));

vi.mock("../../services/consultaService", () => ({
  fetchConsultasByPet: vi.fn(),
  createConsulta: vi.fn(),
  updateConsulta: vi.fn(),
  deleteConsulta: vi.fn(),
  STATUS_CONSULTA_LABEL: {
    SOLICITADA: "Solicitada",
    CONFIRMADA: "Confirmada",
    CANCELADA: "Cancelada",
    REALIZADA: "Realizada",
    NAO_COMPARECEU: "Não compareceu",
  },
}));

const nomesMeses = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

const hoje = new Date();
const meioDiaDoDia15 = new Date(hoje.getFullYear(), hoje.getMonth(), 15, 12, 0).toISOString();

const pets = [{ id: "pet-1", nome: "Belinha" }];

const eventos = [
  {
    id: "evento-1",
    userId: "user-1",
    petId: "pet-1",
    tipo: "vacina",
    dataHora: meioDiaDoDia15,
    observacoes: "teste",
    status: "agendado",
  },
];

const p2 = (n: number) => String(n).padStart(2, "0");
const dia10 = `${hoje.getFullYear()}-${p2(hoje.getMonth() + 1)}-10`;
// O tutor só registra vacina já aplicada: a data de aplicação vai até ontem.
const ontem = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - 1);
const textoOntem = `${ontem.getFullYear()}-${p2(ontem.getMonth() + 1)}-${p2(ontem.getDate())}`;
// Na Agenda, o tutor só agenda vacinas futuras: a data começa amanhã.
const amanha = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() + 1);
const textoAmanha = `${amanha.getFullYear()}-${p2(amanha.getMonth() + 1)}-${p2(amanha.getDate())}`;
const textoHoje = `${hoje.getFullYear()}-${p2(hoje.getMonth() + 1)}-${p2(hoje.getDate())}`;

const consultas = [
  {
    id: "consulta-1",
    pet_id: "pet-1",
    autor_id: "user-1",
    tutor_id: "user-1",
    clinica: "Clínica Bicho Feliz",
    data: dia10,
    hora: "14:30",
    tipo_atendimento: "Retorno",
    motivo: "Revisão",
    status: "SOLICITADA",
    origem_registro: "TUTOR",
    valor: 120,
  },
];

describe("Agenda (CalendarPage)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(buscarEventosDoUsuario).mockResolvedValue(eventos as never);
    vi.mocked(buscarPetsDoTutor).mockResolvedValue(pets as never);
    vi.mocked(apagarEvento).mockResolvedValue(undefined);
    vi.mocked(atualizarEvento).mockResolvedValue(undefined);
    vi.mocked(fetchConsultasByPet).mockResolvedValue(consultas as never);
    vi.mocked(createConsulta).mockResolvedValue({} as never);
    vi.mocked(updateConsulta).mockResolvedValue({} as never);
    vi.mocked(buscarVeterinariosDosPets).mockResolvedValue({
      "pet-1": [{ id: "vet-1", nome: "Dra. Paula", crmv: "12345" }],
    });
    vi.mocked(fetchVaccinesByPet).mockResolvedValue([]);
    vi.mocked(criarVacinaComHora).mockResolvedValue({ id: "vacina-nova" } as never);
    vi.mocked(atualizarVacina).mockResolvedValue({} as never);
    vi.mocked(deleteVaccine).mockResolvedValue(undefined);
  });

  it("mostra o título e o mês atual", async () => {
    render(<CalendarPage />);

    expect(screen.getByRole("heading", { name: "Agenda" })).toBeInTheDocument();
    expect(
      screen.getByText(`${nomesMeses[hoje.getMonth()]} ${hoje.getFullYear()}`)
    ).toBeInTheDocument();

    await screen.findByText("Vacina Belinha");
  });

  it("troca de mês ao clicar na seta", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByLabelText("Próximo mês"));

    const proximo = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1);
    expect(
      screen.getByText(`${nomesMeses[proximo.getMonth()]} ${proximo.getFullYear()}`)
    ).toBeInTheDocument();
  });

  it("mostra o agendamento na agenda com o nome do pet", async () => {
    render(<CalendarPage />);

    expect(await screen.findByText("Vacina Belinha")).toBeInTheDocument();
  });

  it("abre o formulário de novo agendamento", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));

    expect(screen.getByRole("heading", { name: "Novo agendamento" })).toBeInTheDocument();
  });

  it("abre a edição ao clicar em um agendamento", async () => {
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Vacina Belinha"));

    expect(screen.getByRole("heading", { name: "Editar agendamento" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Apagar" })).toBeInTheDocument();
  });

  it("apaga o agendamento depois de confirmar", async () => {
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Vacina Belinha"));
    fireEvent.click(screen.getByRole("button", { name: "Apagar" }));

    expect(screen.getByText("Apagar agendamento?")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Sim, apagar" }));

    await waitFor(() => {
      expect(apagarEvento).toHaveBeenCalledWith("evento-1");
    });
  });

  it("não apaga se cancelar a confirmação", async () => {
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Vacina Belinha"));
    fireEvent.click(screen.getByRole("button", { name: "Apagar" }));

    const janela = screen.getByText("Apagar agendamento?").parentElement as HTMLElement;
    fireEvent.click(janela.querySelector("button") as HTMLElement);

    expect(apagarEvento).not.toHaveBeenCalled();
  });
    it("mostra os dados do agendamento preenchidos na edição", async () => {
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Vacina Belinha"));

    expect(screen.getByLabelText("Tipo")).toHaveValue("vacina");
    expect(screen.getByLabelText("Pet")).toHaveValue("pet-1");
    expect(screen.getByLabelText("Observações")).toHaveValue("teste");
  });

  it("salva as alterações ao editar um agendamento", async () => {
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Vacina Belinha"));

    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "tosa" } });
    fireEvent.change(screen.getByLabelText("Observações"), {
      target: { value: "mudei a observação" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => {
      expect(atualizarEvento).toHaveBeenCalledWith(
        "evento-1",
        expect.objectContaining({
          petId: "pet-1",
          tipo: "tosa",
          observacoes: "mudei a observação",
        })
      );
    });
  });

  it("mostra as consultas do pet na agenda", async () => {
    render(<CalendarPage />);

    expect(await screen.findByText("Consulta Belinha")).toBeInTheDocument();
    expect(fetchConsultasByPet).toHaveBeenCalledWith("pet-1");
  });

  it("mostra os campos da consulta ao escolher o tipo Consulta", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));
    expect(screen.queryByLabelText("Clínica")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "consulta" } });

    expect(screen.getByLabelText("Clínica")).toBeInTheDocument();
    expect(screen.getByLabelText("Valor (R$)")).toBeInTheDocument();
    expect(screen.getByLabelText("Motivo")).toBeInTheDocument();
    expect(screen.getByLabelText("Rotina")).toBeChecked();
    expect(screen.getByLabelText("Status")).toHaveValue("SOLICITADA");
    expect(screen.queryByText("Repetir este agendamento")).not.toBeInTheDocument();
  });

  it("salva a consulta como Solicitada", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));
    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "consulta" } });
    fireEvent.click(screen.getByLabelText("Emergência"));
    fireEvent.change(screen.getByLabelText("Clínica"), { target: { value: "Vet Center" } });
    fireEvent.change(screen.getByLabelText("Data"), { target: { value: dia10 } });
    fireEvent.change(screen.getByLabelText("Horário"), { target: { value: "09:00" } });
    fireEvent.change(screen.getByLabelText("Valor (R$)"), { target: { value: "150" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(createConsulta).toHaveBeenCalledWith(
        expect.objectContaining({
          pet_id: "pet-1",
          autor_id: "user-1",
          tipo_atendimento: "Emergência",
          clinica: "Vet Center",
          data: dia10,
          hora: "09:00",
          valor: 150,
          status: "SOLICITADA",
          origem_registro: "TUTOR",
        })
      );
    });
  });

  it("edita uma consulta marcada pelo tutor", async () => {
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Consulta Belinha"));

    expect(screen.getByRole("heading", { name: "Editar agendamento" })).toBeInTheDocument();
    expect(screen.getByLabelText("Clínica")).toHaveValue("Clínica Bicho Feliz");
    expect(screen.getByLabelText("Retorno")).toBeChecked();

    fireEvent.change(screen.getByLabelText("Horário"), { target: { value: "16:00" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => {
      expect(updateConsulta).toHaveBeenCalledWith(
        "consulta-1",
        expect.objectContaining({ hora: "16:00", solicitante_id: "user-1" })
      );
    });
  });

  it("mostra a consulta do veterinário só para leitura", async () => {
    vi.mocked(fetchConsultasByPet).mockResolvedValue([
      { ...consultas[0], autor_id: "vet-9", origem_registro: "VETERINARIO" },
    ] as never);
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Consulta Belinha"));

    expect(screen.getByRole("heading", { name: "Detalhes da consulta" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar alterações" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Apagar" })).not.toBeInTheDocument();
  });

  it("escolhe o veterinário do pet e envia no pedido de consulta", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));
    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "consulta" } });

    // Belinha só tem a Dra. Paula, então ela já vem escolhida.
    expect(screen.getByLabelText("Veterinário")).toHaveValue("vet-1");
    expect(screen.getByText("Dra. Paula (CRMV 12345)")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Data"), { target: { value: dia10 } });
    fireEvent.change(screen.getByLabelText("Horário"), { target: { value: "09:00" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(createConsulta).toHaveBeenCalledWith(
        expect.objectContaining({ veterinario_id: "vet-1", status: "SOLICITADA" })
      );
    });
  });

  it("avisa quando nenhum veterinário tem acesso ao pet", async () => {
    vi.mocked(buscarVeterinariosDosPets).mockResolvedValue({});
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));
    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "consulta" } });

    expect(screen.getByLabelText("Veterinário")).toHaveValue("");
    expect(
      screen.getByText(/Nenhum veterinário tem acesso a este pet/)
    ).toBeInTheDocument();
  });

  it("envia o veterinário ao editar a consulta", async () => {
    vi.mocked(fetchConsultasByPet).mockResolvedValue([
      { ...consultas[0], veterinario_id: "vet-1" },
    ] as never);
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Consulta Belinha"));
    expect(screen.getByLabelText("Veterinário")).toHaveValue("vet-1");

    fireEvent.change(screen.getByLabelText("Veterinário"), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => {
      expect(updateConsulta).toHaveBeenCalledWith(
        "consulta-1",
        expect.objectContaining({ veterinario_id: "" })
      );
    });
  });

  it("abre a visão do dia ao clicar no número do dia", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    const mesTexto = nomesMeses[hoje.getMonth()].toLowerCase();
    fireEvent.click(screen.getByRole("button", { name: `Ver o dia 15 de ${mesTexto}` }));

    expect(screen.getByRole("button", { name: "Dia" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(new RegExp(`15 de ${mesTexto} de ${hoje.getFullYear()}`))).toBeInTheDocument();
    expect(screen.getByText("12:00")).toBeInTheDocument();
    expect(screen.getByText("Vacina Belinha")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Próximo dia"));
    expect(screen.getByText("Nenhum agendamento neste dia.")).toBeInTheDocument();
  });

  it("mostra a semana com a hora de cada agendamento", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    const mesTexto = nomesMeses[hoje.getMonth()].toLowerCase();
    fireEvent.click(screen.getByRole("button", { name: `Ver o dia 15 de ${mesTexto}` }));
    fireEvent.click(screen.getByRole("button", { name: "Semana" }));

    expect(screen.getByRole("button", { name: "Semana" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("12:00 Vacina Belinha")).toBeInTheDocument();
    expect(screen.getByLabelText("Próxima semana")).toBeInTheDocument();
  });

  it("volta para hoje", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByLabelText("Próximo mês"));
    fireEvent.click(screen.getByRole("button", { name: "Hoje" }));

    expect(
      screen.getByText(`${nomesMeses[hoje.getMonth()]} ${hoje.getFullYear()}`)
    ).toBeInTheDocument();
  });

  it("muda o status da consulta do tutor", async () => {
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Consulta Belinha"));
    expect(screen.getByLabelText("Status")).toHaveValue("SOLICITADA");

    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "CONFIRMADA" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => {
      expect(updateConsulta).toHaveBeenCalledWith(
        "consulta-1",
        expect.objectContaining({ status: "CONFIRMADA" })
      );
    });
  });

  it("cria um agendamento de rotina com o status escolhido", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));
    expect(screen.getByLabelText("Tipo")).toHaveValue("vermifugo");
    expect(screen.getByLabelText("Status")).toHaveValue("agendado");

    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "concluido" } });
    fireEvent.change(screen.getByLabelText("Data"), { target: { value: dia10 } });
    fireEvent.change(screen.getByLabelText("Horário"), { target: { value: "08:00" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(criarEvento).toHaveBeenCalledWith(
        expect.objectContaining({ tipo: "vermifugo", status: "concluido" })
      );
    });
  });

  it("salva o novo status ao editar um agendamento de rotina", async () => {
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Vacina Belinha"));
    expect(screen.getByLabelText("Status")).toHaveValue("agendado");

    fireEvent.change(screen.getByLabelText("Status"), { target: { value: "cancelado" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => {
      expect(atualizarEvento).toHaveBeenCalledWith(
        "evento-1",
        expect.objectContaining({ status: "cancelado" })
      );
    });
  });

  const vacinaDoTutor = {
    id: "vacina-1",
    pet_id: "pet-1",
    tipo: "V10",
    data_aplicacao: dia10,
    data_proxima_dose: `${hoje.getFullYear()}-${p2(hoje.getMonth() + 1)}-20`,
    fabricante: "Zoetis",
    origem_registro: "TUTOR",
    alerta_reforco: true,
  };

  it("mostra as vacinas do prontuário na aplicação e no reforço", async () => {
    vi.mocked(fetchVaccinesByPet).mockResolvedValue([vacinaDoTutor] as never);
    render(<CalendarPage />);

    expect(await screen.findByText("Vacina V10 Belinha")).toBeInTheDocument();
    expect(screen.getByText("Reforço V10 Belinha")).toBeInTheDocument();
    expect(fetchVaccinesByPet).toHaveBeenCalledWith("pet-1");
  });

  it("agenda a vacina com vacina, data e horário (igual ao veterinário)", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));
    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "vacina" } });

    expect(screen.queryByLabelText("Lote")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Data")).toHaveAttribute("min", textoAmanha);

    fireEvent.change(screen.getByLabelText("Vacina"), { target: { value: "V10" } });
    fireEvent.change(screen.getByLabelText("Data"), { target: { value: textoAmanha } });
    fireEvent.change(screen.getByLabelText("Horário"), { target: { value: "09:00" } });
    expect(screen.getByLabelText("Veterinário")).toHaveValue("vet-1");
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(atualizarVacina).toHaveBeenCalledWith("vacina-nova", { veterinario_id: "vet-1" });
    });
    await waitFor(() => {
      expect(criarVacinaComHora).toHaveBeenCalledWith(
        expect.objectContaining({
          pet_id: "pet-1",
          tipo: "V10",
          data_aplicacao: textoAmanha,
          data_agendada: textoAmanha,
          hora: "09:00",
          status: "AGENDADA",
          origem_registro: "TUTOR",
        })
      );
    });
    expect(criarEvento).not.toHaveBeenCalled();
  });

  it("pede a vacina, a data e o horário", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));
    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "vacina" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    expect(
      await screen.findByText("Preencha a vacina, a data e o horário.")
    ).toBeInTheDocument();
    expect(criarVacinaComHora).not.toHaveBeenCalled();
  });

  it("não agenda vacina para hoje ou antes", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));
    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "vacina" } });
    fireEvent.change(screen.getByLabelText("Vacina"), { target: { value: "V10" } });
    fireEvent.change(screen.getByLabelText("Data"), { target: { value: textoHoje } });
    fireEvent.change(screen.getByLabelText("Horário"), { target: { value: "09:00" } });
    // O navegador já barra a data pelo "min"; aqui enviamos direto para testar a nossa mensagem.
    fireEvent.submit(screen.getByRole("button", { name: "Salvar" }).closest("form")!);

    expect(
      await screen.findByText(
        "Escolha uma data a partir de amanhã. Vacinas já tomadas são registradas no prontuário."
      )
    ).toBeInTheDocument();
    expect(criarVacinaComHora).not.toHaveBeenCalled();
  });

  it("mostra a vacina agendada no dia agendado e deixa apagar", async () => {
    vi.mocked(fetchVaccinesByPet).mockResolvedValue([
      {
        ...vacinaDoTutor,
        data_aplicacao: textoAmanha,
        data_agendada: textoAmanha,
        data_proxima_dose: null,
        status: "AGENDADA",
      },
    ] as never);
    render(<CalendarPage />);
    await screen.findByText("Consulta Belinha");

    if (amanha.getMonth() !== hoje.getMonth()) {
      fireEvent.click(screen.getByLabelText("Próximo mês"));
    }
    fireEvent.click(await screen.findByText("Vacina V10 Belinha"));

    expect(screen.getByRole("heading", { name: "Vacina agendada" })).toBeInTheDocument();
    expect(screen.getByText("Aguardando o veterinário confirmar.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar alterações" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Apagar" }));
    fireEvent.click(screen.getByRole("button", { name: "Sim, apagar" }));
    await waitFor(() => {
      expect(deleteVaccine).toHaveBeenCalledWith("vacina-1");
    });
  });

  it("vacina confirmada pelo veterinário não pode ser apagada pelo tutor", async () => {
    vi.mocked(fetchVaccinesByPet).mockResolvedValue([
      {
        ...vacinaDoTutor,
        data_aplicacao: textoAmanha,
        data_agendada: textoAmanha,
        data_proxima_dose: null,
        status: "CONFIRMADA",
      },
    ] as never);
    render(<CalendarPage />);
    await screen.findByText("Consulta Belinha");

    if (amanha.getMonth() !== hoje.getMonth()) {
      fireEvent.click(screen.getByLabelText("Próximo mês"));
    }
    fireEvent.click(await screen.findByText("Vacina V10 Belinha"));

    expect(screen.getByText("Confirmada pelo veterinário.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Apagar" })).not.toBeInTheDocument();
  });

  it("edita a vacina registrada pelo tutor", async () => {
    vi.mocked(fetchVaccinesByPet).mockResolvedValue([
      { ...vacinaDoTutor, data_aplicacao: textoOntem, data_proxima_dose: null },
    ] as never);
    render(<CalendarPage />);
    await screen.findByText("Consulta Belinha");

    // Se hoje é dia 1, ontem fica no mês anterior.
    if (ontem.getMonth() !== hoje.getMonth()) {
      fireEvent.click(screen.getByLabelText("Mês anterior"));
    }
    fireEvent.click(await screen.findByText("Vacina V10 Belinha"));

    expect(screen.getByRole("heading", { name: "Editar agendamento" })).toBeInTheDocument();
    expect(screen.getByLabelText("Fabricante")).toHaveValue("Zoetis");

    fireEvent.change(screen.getByLabelText("Lote"), { target: { value: "LT-2" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    await waitFor(() => {
      expect(atualizarVacina).toHaveBeenCalledWith(
        "vacina-1",
        expect.objectContaining({ tipo: "V10", lote: "LT-2" })
      );
    });
  });

  it("apaga a vacina depois de confirmar", async () => {
    vi.mocked(fetchVaccinesByPet).mockResolvedValue([vacinaDoTutor] as never);
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Vacina V10 Belinha"));
    fireEvent.click(screen.getByRole("button", { name: "Apagar" }));
    fireEvent.click(screen.getByRole("button", { name: "Sim, apagar" }));

    await waitFor(() => {
      expect(deleteVaccine).toHaveBeenCalledWith("vacina-1");
    });
  });

  it("mostra a vacina do veterinário só para leitura", async () => {
    vi.mocked(fetchVaccinesByPet).mockResolvedValue([
      { ...vacinaDoTutor, origem_registro: "VETERINARIO" },
    ] as never);
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Vacina V10 Belinha"));

    expect(screen.getByRole("heading", { name: "Detalhes da vacina" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Salvar alterações" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Apagar" })).not.toBeInTheDocument();
  });

  it("com veterinário escolhido, o tutor não confirma a consulta", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));
    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "consulta" } });

    expect(screen.getByLabelText("Veterinário")).toHaveValue("vet-1");
    expect(screen.queryByRole("option", { name: "Confirmada" })).not.toBeInTheDocument();
    expect(screen.getByText(/O veterinário escolhido confirma a consulta/)).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Veterinário"), { target: { value: "" } });
    expect(screen.getByRole("option", { name: "Confirmada" })).toBeInTheDocument();
  });

  it("pedido com o veterinário ainda não confirmado: o tutor só pode cancelar", async () => {
    vi.mocked(fetchConsultasByPet).mockResolvedValue([
      { ...consultas[0], veterinario_id: "vet-1" },
    ] as never);
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Consulta Belinha"));

    const opcoes = Array.from(
      (screen.getByLabelText("Status") as HTMLSelectElement).options
    ).map((o) => o.value);
    expect(opcoes).toEqual(["SOLICITADA", "CANCELADA"]);
  });

  it("avisa que remarcar uma consulta confirmada pede nova confirmação", async () => {
    vi.mocked(fetchConsultasByPet).mockResolvedValue([
      { ...consultas[0], veterinario_id: "vet-1", status: "CONFIRMADA" },
    ] as never);
    render(<CalendarPage />);

    fireEvent.click(await screen.findByText("Consulta Belinha"));
    expect(screen.queryByText(/volta para\s+Solicitada/)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Horário"), { target: { value: "17:00" } });

    expect(screen.getByText(/volta para\s+Solicitada/)).toBeInTheDocument();
  });

  it("mostra a legenda de cores e a hora da vacina", async () => {
    vi.mocked(fetchVaccinesByPet).mockResolvedValue([
      {
        id: "vacina-9",
        pet_id: "pet-1",
        tipo: "V8",
        data_aplicacao: dia10,
        hora: "09:30",
        origem_registro: "VETERINARIO",
        alerta_reforco: true,
      },
    ] as never);
    render(<CalendarPage />);

    expect(await screen.findByText("Vacina V8 Belinha")).toBeInTheDocument();
    expect(screen.getByLabelText("Legenda")).toHaveTextContent("Tosa");

    const mesTexto = nomesMeses[hoje.getMonth()].toLowerCase();
    fireEvent.click(screen.getByRole("button", { name: `Ver o dia 10 de ${mesTexto}` }));
    expect(screen.getByText("09:30")).toBeInTheDocument();
  });

  it("envia o horário da rotina em UTC", async () => {
    render(<CalendarPage />);
    await screen.findByText("Vacina Belinha");

    fireEvent.click(screen.getByRole("button", { name: /novo agendamento/i }));
    fireEvent.change(screen.getByLabelText("Data"), { target: { value: dia10 } });
    fireEvent.change(screen.getByLabelText("Horário"), { target: { value: "08:00" } });
    fireEvent.click(screen.getByRole("button", { name: "Salvar" }));

    await waitFor(() => {
      expect(criarEvento).toHaveBeenCalledWith(
        expect.objectContaining({ dataHora: new Date(`${dia10}T08:00:00`).toISOString() })
      );
    });
  });
});
