import {
  consultation,
  resetClinicalMocks,
} from "../test-utils/clinicalTestSetup";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { useAuth } from "@/contexts/authContext";
import {
  atualizarStatusConsulta,
  buscarConsultasClinicas,
  criarConsultaClinica,
} from "@/lib/prontuarioApi";
import ConsultasScreen from "@/app/shared/pets/[petId]/consultas";
import AddConsultaScreen from "@/app/shared/pets/[petId]/add-consulta";

describe("consultas mobile", () => {
  beforeEach(() => {
    resetClinicalMocks();
  });

  it("permite ao veterinário aceitar uma consulta solicitada", async () => {
    jest.mocked(buscarConsultasClinicas).mockResolvedValue([consultation]);

    await render(<ConsultasScreen />);
    expect(await screen.findByText("Retorno")).toBeTruthy();
    expect(screen.getByText("+ Nova consulta")).toBeTruthy();

    await fireEvent.press(screen.getByText("Aceitar"));

    await waitFor(() =>
      expect(atualizarStatusConsulta).toHaveBeenCalledWith(
        "consult-1",
        "vet-1",
        "CONFIRMADA",
      ),
    );
  });

  it("não mostra ações exclusivas do veterinário para o tutor", async () => {
    jest.mocked(useAuth).mockReturnValue({
      user: { id: "tutor-1", role: "tutor" },
    } as ReturnType<typeof useAuth>);
    jest.mocked(buscarConsultasClinicas).mockResolvedValue([
      { ...consultation, status: "CONFIRMADA" },
    ]);

    await render(<ConsultasScreen />);

    expect(await screen.findByText("Retorno")).toBeTruthy();
    expect(screen.queryByText("+ Nova consulta")).toBeNull();
    expect(screen.queryByText("Aceitar")).toBeNull();
  });

  it("salva o atendimento com a autoria do veterinário", async () => {
    await render(<AddConsultaScreen />);
    await fireEvent.changeText(
      screen.getByPlaceholderText("Descreva a queixa"),
      "Coceira",
    );
    await fireEvent.press(screen.getByText("Salvar consulta"));

    await waitFor(() =>
      expect(criarConsultaClinica).toHaveBeenCalledWith(
        expect.objectContaining({
          pet_id: "pet-1",
          veterinario_id: "vet-1",
          autor_id: "vet-1",
          origem_registro: "VETERINARIO",
          status: "REALIZADA",
          motivo: "Coceira",
        }),
      ),
    );
  });

  it("não salva uma consulta sem o motivo preenchido", async () => {
    await render(<AddConsultaScreen />);
    await fireEvent.press(screen.getByText("Salvar consulta"));

    expect(
      await screen.findByText("Preencha o tipo, a data e o motivo da consulta."),
    ).toBeTruthy();
    expect(criarConsultaClinica).not.toHaveBeenCalled();
  });
});
