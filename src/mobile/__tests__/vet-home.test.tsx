import {
  emptyVetHome,
  mockNavigation,
  resetVetHomeMocks,
} from "../test-utils/homeTestSetup";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { fetchVetHomeData } from "@/lib/vetHomeData";
import VetHomeScreen from "@/app/(tabs)/vet/index";

describe("vet home", () => {
  beforeEach(() => {
    resetVetHomeMocks();
  });

  it("lista os pacientes compartilhados e abre o prontuário", async () => {
    await render(<VetHomeScreen />);

    expect(await screen.findByText("Pacientes sob meus cuidados")).toBeTruthy();
    expect(screen.getByText("Meus Pacientes")).toBeTruthy();
    expect(screen.getByText("Luna")).toBeTruthy();

    await fireEvent.press(screen.getByLabelText("Abrir paciente Luna"));

    expect(mockNavigation.navigate).toHaveBeenCalledWith(
      "vet/patients/[petId]",
      { petId: "pet-1" },
    );
  });

  it("mostra o estado vazio quando não há prontuário compartilhado", async () => {
    jest.mocked(fetchVetHomeData).mockResolvedValue(emptyVetHome);

    await render(<VetHomeScreen />);

    expect(
      await screen.findByText("Nenhum prontuário compartilhado"),
    ).toBeTruthy();
  });

  it("filtra a lista quando a busca não encontra paciente", async () => {
    await render(<VetHomeScreen />);
    expect(await screen.findByText("Luna")).toBeTruthy();

    await fireEvent.changeText(
      screen.getByPlaceholderText("Buscar pacientes..."),
      "mingau",
    );

    expect(
      await screen.findByText("Nenhum paciente encontrado na busca."),
    ).toBeTruthy();
    expect(screen.queryByText("Luna")).toBeNull();
  });

  it("mostra o erro de carga e tenta novamente", async () => {
    jest
      .mocked(fetchVetHomeData)
      .mockRejectedValueOnce(new Error("falha"))
      .mockResolvedValue(emptyVetHome);

    await render(<VetHomeScreen />);

    expect(
      await screen.findByText(
        "Não foi possível carregar os pacientes. Verifique se a API está em execução.",
      ),
    ).toBeTruthy();

    await fireEvent.press(screen.getByText("Tentar novamente"));

    await waitFor(() => expect(fetchVetHomeData).toHaveBeenCalledTimes(2));
    expect(
      await screen.findByText("Nenhum prontuário compartilhado"),
    ).toBeTruthy();
  });
});
