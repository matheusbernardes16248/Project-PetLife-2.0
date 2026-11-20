import { fireEvent, render, screen } from "@testing-library/react-native";
import { PetFormFields, type PetFormFieldsValues } from "./pet-form-fields";

jest.mock("@/lib/isWebPlatform", () => ({
  isWebPlatform: jest.fn(() => false),
}));

jest.mock("@react-native-community/datetimepicker", () => {
  const { View } = require("react-native");
  return {
    __esModule: true,
    default: () => <View testID="datetimepicker" />,
  };
});

import { isWebPlatform } from "@/lib/isWebPlatform";

const mockedIsWebPlatform = isWebPlatform as jest.MockedFunction<
  typeof isWebPlatform
>;

const emptyValues: PetFormFieldsValues = {
  nome: "",
  especie: "",
  raca: "",
  dataNascimento: "",
  peso: "",
  microchip: "",
};

describe("PetFormFields", () => {
  afterEach(() => {
    mockedIsWebPlatform.mockReturnValue(false);
  });

  it("renderiza nome, especie, raca, peso e microchip", async () => {
    await render(
      <PetFormFields
        values={{
          ...emptyValues,
          nome: "Lulu",
          especie: "Gato",
          raca: "Vira-lata",
          peso: "4.2",
          microchip: "123",
        }}
        onChange={jest.fn()}
      />,
    );

    expect(screen.getByLabelText("Nome do Pet").props.value).toBe("Lulu");
    expect(screen.getByLabelText("Espécie").props.value).toBe("Gato");
    expect(screen.getByLabelText("Raça").props.value).toBe("Vira-lata");
    expect(screen.getByLabelText("Peso").props.value).toBe("4.2");
    expect(
      screen.getByLabelText("Número do Microchip (opcional)").props.value,
    ).toBe("123");
  });

  it("propaga o texto digitado em onChange", async () => {
    const onChange = jest.fn();
    await render(<PetFormFields values={emptyValues} onChange={onChange} />);

    await fireEvent.changeText(screen.getByLabelText("Nome do Pet"), "Mel");
    await fireEvent.changeText(screen.getByLabelText("Espécie"), "Cão");
    await fireEvent.changeText(screen.getByLabelText("Raça"), "Golden");
    await fireEvent.changeText(screen.getByLabelText("Peso"), "28kg");
    await fireEvent.changeText(
      screen.getByLabelText("Número do Microchip (opcional)"),
      "982000123456789",
    );

    expect(onChange).toHaveBeenCalledWith("nome", "Mel");
    expect(onChange).toHaveBeenCalledWith("especie", "Cão");
    expect(onChange).toHaveBeenCalledWith("raca", "Golden");
    expect(onChange).toHaveBeenCalledWith("peso", "28kg");
    expect(onChange).toHaveBeenCalledWith("microchip", "982000123456789");
  });

  it("no web aceita yyyy-mm-dd e mostra a idade", async () => {
    mockedIsWebPlatform.mockReturnValue(true);
    const onChange = jest.fn();
    const view = await render(
      <PetFormFields values={emptyValues} onChange={onChange} />,
    );

    await fireEvent.changeText(
      screen.getByLabelText("Data de nascimento"),
      "2020-01-01",
    );
    expect(onChange).toHaveBeenCalledWith("dataNascimento", "2020-01-01");

    await view.rerender(
      <PetFormFields
        values={{ ...emptyValues, dataNascimento: "2020-01-01" }}
        onChange={onChange}
      />,
    );

    expect(screen.getByLabelText("Data de nascimento").props.value).toBe(
      "2020-01-01",
    );
    expect(screen.getByText(/ano/)).toBeTruthy();
  });
});
