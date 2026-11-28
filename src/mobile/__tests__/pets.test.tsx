import {
  mockRouter,
  pet,
  resetPetMocks,
} from "../test-utils/petTestSetup";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { Alert } from "react-native";
import { AxiosError, type AxiosResponse } from "axios";
import {
  createPet,
  deletePet,
  getPet,
  listPets,
  updatePet,
} from "@/lib/petApi";
import TutorPets from "@/app/(tabs)/tutor/tutor-pets";
import AddPetScreen from "@/app/(tabs)/tutor/pets/add-pet";
import EditPetScreen from "@/app/(tabs)/tutor/pets/[petId]/edit";
import TutorPetProfileScreen from "@/app/(tabs)/tutor/pets/[petId]/index";

function axiosError(status: number): AxiosError {
  return new AxiosError(
    "Request failed",
    String(status),
    undefined,
    undefined,
    {
      status,
      data: {},
      statusText: "Error",
      headers: {},
      config: {} as AxiosResponse["config"],
    },
  );
}

function pressAlertButton(label: string) {
  const calls = jest.mocked(Alert.alert).mock.calls;
  const lastCall = calls[calls.length - 1];
  const buttons = lastCall?.[2] as
    | Array<{ text: string; onPress?: () => void }>
    | undefined;
  buttons?.find((button) => button.text === label)?.onPress?.();
}

describe("pets mobile", () => {
  beforeEach(() => {
    resetPetMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("lista os pets do tutor e abre o perfil ao tocar no card", async () => {
    jest.mocked(listPets).mockResolvedValue([pet]);

    await render(<TutorPets />);

    expect(await screen.findByText("Meus Pets")).toBeTruthy();
    expect(screen.getByText("Luna")).toBeTruthy();

    await fireEvent.press(screen.getByLabelText("Abrir paciente Luna"));

    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: "/tutor/pets/[petId]",
      params: { petId: "pet-1" },
    });
  });

  it("mostra o estado vazio quando o tutor ainda não cadastrou pets", async () => {
    await render(<TutorPets />);

    expect(await screen.findByText("Nenhum pet cadastrado")).toBeTruthy();
  });

  it("salva um pet novo e volta para a lista", async () => {
    await render(<AddPetScreen />);

    await fireEvent.changeText(screen.getByLabelText("Nome do Pet"), "Luna");
    await fireEvent.changeText(screen.getByLabelText("Espécie"), "Cão");
    await fireEvent.press(screen.getByLabelText("Adicionar pet"));

    await waitFor(() =>
      expect(createPet).toHaveBeenCalledWith(
        expect.objectContaining({
          nome: "Luna",
          especie: "Cão",
          raca: null,
          peso_kg: null,
          data_nascimento: null,
          microchip: null,
        }),
      ),
    );
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it("não salva um pet sem nome e espécie", async () => {
    await render(<AddPetScreen />);
    await fireEvent.press(screen.getByLabelText("Adicionar pet"));

    expect(createPet).not.toHaveBeenCalled();
  });

  it("carrega o cadastro e salva a edição do pet", async () => {
    await render(<EditPetScreen />);

    expect(await screen.findByDisplayValue("Luna")).toBeTruthy();
    expect(screen.getByDisplayValue("Cão")).toBeTruthy();

    await fireEvent.changeText(screen.getByLabelText("Nome do Pet"), "Mel");
    await fireEvent.press(screen.getByLabelText("Salvar alterações do pet"));

    await waitFor(() =>
      expect(updatePet).toHaveBeenCalledWith(
        "pet-1",
        expect.objectContaining({
          nome: "Mel",
          especie: "Cão",
          raca: "Golden",
          peso_kg: 28,
          data_nascimento: "2022-01-15",
          microchip: "982000123456789",
        }),
      ),
    );
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it("mostra erro quando o pet não pode ser carregado para edição", async () => {
    jest.mocked(getPet).mockRejectedValue(new Error("falha"));

    await render(<EditPetScreen />);

    expect(
      await screen.findByText("Não foi possível carregar o pet"),
    ).toBeTruthy();
  });

  it("mostra o perfil do pet com nome, raça e peso", async () => {
    await render(<TutorPetProfileScreen />);

    expect(await screen.findByText("Luna")).toBeTruthy();
    expect(screen.getByText("Golden")).toBeTruthy();
    expect(screen.getByText("28 kg")).toBeTruthy();
  });

  it("mostra pet não encontrado quando a API responde 404", async () => {
    jest.mocked(getPet).mockRejectedValue(axiosError(404));

    await render(<TutorPetProfileScreen />);

    expect(await screen.findByText("Pet não encontrado")).toBeTruthy();
  });

  it("exclui o pet após confirmar o alerta", async () => {
    const alertSpy = jest.spyOn(Alert, "alert");

    await render(<TutorPetProfileScreen />);
    expect(await screen.findByText("Luna")).toBeTruthy();

    await fireEvent.press(screen.getByLabelText("Excluir pet"));
    await act(async () => {
      pressAlertButton("Excluir");
    });

    await waitFor(() => expect(deletePet).toHaveBeenCalledWith("pet-1"));

    await act(async () => {
      pressAlertButton("OK");
    });
    expect(mockRouter.back).toHaveBeenCalled();

    alertSpy.mockRestore();
  });

  it("não exclui o pet se o tutor cancelar o alerta", async () => {
    const alertSpy = jest.spyOn(Alert, "alert");

    await render(<TutorPetProfileScreen />);
    expect(await screen.findByText("Luna")).toBeTruthy();

    await fireEvent.press(screen.getByLabelText("Excluir pet"));
    await act(async () => {
      pressAlertButton("Cancelar");
    });

    expect(deletePet).not.toHaveBeenCalled();
    expect(mockRouter.back).not.toHaveBeenCalled();

    alertSpy.mockRestore();
  });
});
