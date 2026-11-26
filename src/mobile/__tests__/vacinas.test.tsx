import {
  resetClinicalMocks,
  scheduledVaccine,
} from "../test-utils/clinicalTestSetup";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { useAuth } from "@/contexts/authContext";
import {
  buscarVacinasClinicas,
  confirmarVacinaClinica,
  criarVacinaClinica,
} from "@/lib/prontuarioApi";
import VaccinesScreen from "@/app/shared/pets/[petId]/vaccines/vaccines";
import AddVaccinesScreen from "@/app/shared/pets/[petId]/vaccines/add-vaccines";

describe("vacinas mobile", () => {
  beforeEach(() => {
    resetClinicalMocks();
  });

  it("permite ao veterinário confirmar uma vacina agendada", async () => {
    jest.mocked(buscarVacinasClinicas).mockResolvedValue([scheduledVaccine]);

    await render(<VaccinesScreen />);
    expect(await screen.findByText("V10")).toBeTruthy();

    await fireEvent.press(screen.getByText("Confirmar"));

    await waitFor(() =>
      expect(confirmarVacinaClinica).toHaveBeenCalledWith("vaccine-1"),
    );
  });

  it("registra vacina histórica como tutor com data anterior a hoje", async () => {
    jest.mocked(useAuth).mockReturnValue({
      user: { id: "tutor-1", role: "tutor" },
    } as ReturnType<typeof useAuth>);

    await render(<AddVaccinesScreen />);
    await fireEvent.changeText(
      screen.getByPlaceholderText("Ex.: V10 ou Antirrábica"),
      "Antirrábica",
    );
    const applicationDate = new Date().toISOString().slice(0, 10);
    await fireEvent.changeText(
      screen.getByDisplayValue(applicationDate),
      "2020-01-15",
    );
    await fireEvent.press(screen.getByText("Salvar vacina"));

    await waitFor(() =>
      expect(criarVacinaClinica).toHaveBeenCalledWith(
        expect.objectContaining({
          pet_id: "pet-1",
          origem_registro: "TUTOR",
          status: "APLICADA",
          tipo: "Antirrábica",
          data_aplicacao: "2020-01-15",
        }),
      ),
    );
  });

  it("bloqueia o registro do tutor com data de hoje", async () => {
    jest.mocked(useAuth).mockReturnValue({
      user: { id: "tutor-1", role: "tutor" },
    } as ReturnType<typeof useAuth>);

    await render(<AddVaccinesScreen />);
    await fireEvent.changeText(
      screen.getByPlaceholderText("Ex.: V10 ou Antirrábica"),
      "V10",
    );
    await fireEvent.press(screen.getByText("Salvar vacina"));

    expect(
      await screen.findByText(
        "O tutor só pode registrar vacinas já aplicadas, com data anterior a hoje.",
      ),
    ).toBeTruthy();
    expect(criarVacinaClinica).not.toHaveBeenCalled();
  });

  it("rejeita uma data de aplicação inexistente", async () => {
    await render(<AddVaccinesScreen />);
    await fireEvent.changeText(
      screen.getByPlaceholderText("Ex.: V10 ou Antirrábica"),
      "V10",
    );
    await fireEvent.changeText(
      screen.getByDisplayValue(new Date().toISOString().slice(0, 10)),
      "2026-02-30",
    );
    await fireEvent.press(screen.getByText("Salvar vacina"));

    expect(
      await screen.findByText("Informe as datas validas no formato AAAA-MM-DD."),
    ).toBeTruthy();
    expect(criarVacinaClinica).not.toHaveBeenCalled();
  });
});
