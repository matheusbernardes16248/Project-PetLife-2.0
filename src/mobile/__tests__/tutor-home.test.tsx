import {
  emptyTutorHome,
  mockRouter,
  resetTutorHomeMocks,
} from "../test-utils/homeTestSetup";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { fetchTutorHomeData } from "@/lib/tutorHomeData";
import TutorHomeScreen from "@/app/(tabs)/tutor/index";

describe("tutor home", () => {
  beforeEach(() => {
    resetTutorHomeMocks();
  });

  it("mostra o pet do dia, o alerta e a atualização do veterinário", async () => {
    await render(<TutorHomeScreen />);

    expect(await screen.findByText("Pet do Dia")).toBeTruthy();
    expect(screen.getAllByText("Luna").length).toBeGreaterThan(0);
    expect(screen.getByText("Reforço: V10 · 01 de dez. de 2026")).toBeTruthy();
    expect(screen.getByText("Consulta de retorno registrada")).toBeTruthy();
  });

  it("abre o perfil do pet em destaque", async () => {
    await render(<TutorHomeScreen />);
    expect(await screen.findByText("Pet do Dia")).toBeTruthy();

    await fireEvent.press(screen.getAllByLabelText("Abrir perfil de Luna")[0]);

    expect(mockRouter.push).toHaveBeenCalledWith("/tutor/pets/pet-1");
  });

  it("abre o perfil do pet na lista Meus Pets", async () => {
    await render(<TutorHomeScreen />);
    expect(await screen.findByText("Meus Pets")).toBeTruthy();

    await fireEvent.press(screen.getAllByLabelText("Abrir perfil de Luna")[1]);

    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: "/tutor/pets/[petId]",
      params: { petId: "pet-1" },
    });
  });

  it("mostra o convite para cadastrar o primeiro pet", async () => {
    jest.mocked(fetchTutorHomeData).mockResolvedValue(emptyTutorHome);

    await render(<TutorHomeScreen />);

    expect(await screen.findByText("Adicionar primeiro pet")).toBeTruthy();
    expect(screen.getByText("Nenhum alerta no momento.")).toBeTruthy();

    await fireEvent.press(screen.getByLabelText("Adicionar primeiro pet"));
    expect(mockRouter.push).toHaveBeenCalledWith("/tutor/pets/add-pet");
  });

  it("mostra o erro de carga e tenta novamente", async () => {
    jest
      .mocked(fetchTutorHomeData)
      .mockRejectedValueOnce(new Error("falha"))
      .mockResolvedValue(emptyTutorHome);

    await render(<TutorHomeScreen />);

    expect(
      await screen.findByText(
        "Não foi possível carregar os dados. Verifique se a API está em execução.",
      ),
    ).toBeTruthy();

    await fireEvent.press(screen.getByText("Tentar novamente"));

    await waitFor(() => expect(fetchTutorHomeData).toHaveBeenCalledTimes(2));
    expect(await screen.findByText("Adicionar primeiro pet")).toBeTruthy();
  });
});
