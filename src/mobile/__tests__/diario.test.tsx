import {
  mockRouter,
  pressAlertButton,
  resetDiaryMocks,
  setRouteParams,
  tutorEntry,
  vetEntry,
} from "../test-utils/diaryTestSetup";
import { Alert } from "react-native";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import {
  createDiaryEntry,
  deleteDiaryEntry,
  getDiaryByPet,
  updateDiaryEntry,
} from "@/lib/petDiaryApi";
import PetDiaryScreen from "@/app/shared/pets/[petId]/pet-diary/pet-diary";
import AddDiaryScreen from "@/app/shared/pets/[petId]/pet-diary/add-diary";
import PatientDiaryScreen from "@/app/(tabs)/vet/patients/[petId]/diary/patient-diary";

describe("diário do pet (tutor)", () => {
  beforeEach(() => {
    resetDiaryMocks();
  });

  it("lista os registros do pet vindos da API e abre os detalhes", async () => {
    await render(<PetDiaryScreen />);

    expect(await screen.findByText("Aplicada vacina V10")).toBeTruthy();
    expect(screen.getByText("Retorno em 15 dias")).toBeTruthy();
    expect(screen.getByText("Luna")).toBeTruthy();
    expect(getDiaryByPet).toHaveBeenCalledWith("pet-1");

    await fireEvent.press(
      screen.getAllByLabelText("Ver detalhes do registro")[0],
    );

    expect(await screen.findByText("Detalhes do registro")).toBeTruthy();
  });

  it("permite editar e excluir só os registros do tutor", async () => {
    await render(<PetDiaryScreen />);
    await screen.findByText("Aplicada vacina V10");

    // Registro do veterinário (diary-2) não tem editar/excluir.
    expect(screen.getAllByLabelText("Editar registro")).toHaveLength(1);
    expect(screen.getAllByLabelText("Excluir registro")).toHaveLength(1);

    await fireEvent.press(screen.getByLabelText("Editar registro"));

    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: "/shared/pets/[petId]/pet-diary/add-diary",
      params: { petId: "pet-1", entryId: "diary-1", mode: "edit" },
    });
  });

  it("mostra o estado vazio quando não há registros", async () => {
    jest.mocked(getDiaryByPet).mockResolvedValue([]);

    await render(<PetDiaryScreen />);

    expect(
      await screen.findByText("Nenhum registro no diário ainda."),
    ).toBeTruthy();
  });

  it("avisa quando a API falha ao carregar o diário", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    jest.mocked(getDiaryByPet).mockRejectedValue(new Error("falha"));

    await render(<PetDiaryScreen />);

    await waitFor(() =>
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Não foi possível carregar o diário.",
      ),
    );
  });

  it("exclui o registro pela API depois da confirmação", async () => {
    await render(<PetDiaryScreen />);
    await screen.findByText("Aplicada vacina V10");

    await fireEvent.press(screen.getByLabelText("Excluir registro"));
    await pressAlertButton("Excluir");

    await waitFor(() => expect(deleteDiaryEntry).toHaveBeenCalledWith("diary-1"));
    await waitFor(() =>
      expect(screen.queryByText("Aplicada vacina V10")).toBeNull(),
    );
    expect(screen.getByText("Retorno em 15 dias")).toBeTruthy();
  });

  it("mantém o registro quando a exclusão falha", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    jest.mocked(deleteDiaryEntry).mockRejectedValue(new Error("403"));

    await render(<PetDiaryScreen />);
    await screen.findByText("Aplicada vacina V10");

    await fireEvent.press(screen.getByLabelText("Excluir registro"));
    await pressAlertButton("Excluir");

    await waitFor(() =>
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Não foi possível excluir o registro.",
      ),
    );
    expect(screen.getByText("Aplicada vacina V10")).toBeTruthy();
  });

  it("abre o formulário de novo registro", async () => {
    await render(<PetDiaryScreen />);
    await screen.findByText("Aplicada vacina V10");

    await fireEvent.press(screen.getByText("Adicionar"));

    expect(mockRouter.push).toHaveBeenCalledWith({
      pathname: "/shared/pets/[petId]/pet-diary/add-diary",
      params: { petId: "pet-1" },
    });
  });
});

describe("novo registro no diário (tutor)", () => {
  beforeEach(() => {
    resetDiaryMocks();
  });

  it("cria o registro na API sem enviar usuario_id nem perfil_autor", async () => {
    await render(<AddDiaryScreen />);

    await fireEvent.changeText(
      screen.getByPlaceholderText("Ex: vacina, consulta..."),
      "vacina",
    );
    await fireEvent.press(screen.getByText("Adicionar"));
    await fireEvent.changeText(
      screen.getByPlaceholderText("Descreva o que aconteceu com o pet..."),
      "  Aplicada vacina V10  ",
    );
    await fireEvent.press(screen.getByText("Salvar"));

    await waitFor(() => expect(createDiaryEntry).toHaveBeenCalledTimes(1));
    const payload = jest.mocked(createDiaryEntry).mock.calls[0][0];
    expect(payload).toEqual(
      expect.objectContaining({
        pet_id: "pet-1",
        tags: ["vacina"],
        Registro: "Aplicada vacina V10",
      }),
    );
    expect(payload).not.toHaveProperty("usuario_id");
    expect(payload).not.toHaveProperty("perfil_autor");
    expect(Alert.alert).toHaveBeenCalledWith(
      "Sucesso",
      "Registro salvo com sucesso!",
      expect.any(Array),
    );
  });

  it("exige ao menos uma tag antes de salvar", async () => {
    await render(<AddDiaryScreen />);

    await fireEvent.changeText(
      screen.getByPlaceholderText("Descreva o que aconteceu com o pet..."),
      "Aplicada vacina V10",
    );
    await fireEvent.press(screen.getByText("Salvar"));

    expect(Alert.alert).toHaveBeenCalledWith(
      "Campo obrigatório",
      "Adicione ao menos uma Tag.",
    );
    expect(createDiaryEntry).not.toHaveBeenCalled();
  });

  it("avisa quando a API recusa o salvamento", async () => {
    jest.mocked(createDiaryEntry).mockRejectedValue(new Error("403"));

    await render(<AddDiaryScreen />);
    await fireEvent.changeText(
      screen.getByPlaceholderText("Ex: vacina, consulta..."),
      "vacina",
    );
    await fireEvent.press(screen.getByText("Adicionar"));
    await fireEvent.changeText(
      screen.getByPlaceholderText("Descreva o que aconteceu com o pet..."),
      "Aplicada vacina V10",
    );
    await fireEvent.press(screen.getByText("Salvar"));

    await waitFor(() =>
      expect(Alert.alert).toHaveBeenCalledWith(
        "Erro",
        "Não foi possível salvar o registro.",
      ),
    );
  });

  it("carrega o registro e atualiza pela API no modo edição", async () => {
    setRouteParams({ petId: "pet-1", entryId: "diary-1", mode: "edit" });

    await render(<AddDiaryScreen />);

    expect(await screen.findByText("Editar Registro")).toBeTruthy();
    expect(
      await screen.findByDisplayValue("Aplicada vacina V10"),
    ).toBeTruthy();

    await fireEvent.changeText(
      screen.getByDisplayValue("Aplicada vacina V10"),
      "Reforço da V10",
    );
    await fireEvent.press(screen.getByText("Salvar"));

    await waitFor(() =>
      expect(updateDiaryEntry).toHaveBeenCalledWith(
        "diary-1",
        expect.objectContaining({
          pet_id: "pet-1",
          tags: ["vacina"],
          Registro: "Reforço da V10",
        }),
      ),
    );
    expect(createDiaryEntry).not.toHaveBeenCalled();
  });
});

describe("diário do paciente (veterinário)", () => {
  beforeEach(() => {
    resetDiaryMocks();
  });

  it("lista os registros em modo somente leitura", async () => {
    await render(<PatientDiaryScreen />);

    expect(await screen.findByText("Aplicada vacina V10")).toBeTruthy();
    expect(screen.getByText(vetEntry.Registro)).toBeTruthy();
    expect(screen.getByText("Diário do Paciente")).toBeTruthy();
    expect(getDiaryByPet).toHaveBeenCalledWith("pet-1");

    expect(screen.queryByText("Adicionar")).toBeNull();
    expect(screen.queryByLabelText("Editar registro")).toBeNull();
    expect(screen.queryByLabelText("Excluir registro")).toBeNull();
  });

  it("abre os detalhes de um registro do tutor", async () => {
    await render(<PatientDiaryScreen />);
    await screen.findByText(tutorEntry.Registro);

    // Ordenado por data decrescente: [0] = veterinário, [1] = tutor.
    await fireEvent.press(
      screen.getAllByLabelText("Ver detalhes do registro")[1],
    );

    expect(await screen.findByText("Detalhes do registro")).toBeTruthy();
    expect(screen.getAllByText("Leve inchaço no local").length).toBe(2);
  });

  it("mostra o estado vazio quando não há registros", async () => {
    jest.mocked(getDiaryByPet).mockResolvedValue([]);

    await render(<PatientDiaryScreen />);

    expect(
      await screen.findByText("Nenhum registro no diário ainda."),
    ).toBeTruthy();
  });
});
