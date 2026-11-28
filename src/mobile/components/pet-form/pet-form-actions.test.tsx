import { fireEvent, render, screen } from "@testing-library/react-native";
import { PetFormActions } from "./pet-form-actions";

const idleProps = {
  onCancel: jest.fn(),
  onSubmit: jest.fn(),
  submitLabel: "Adicionar",
  busyLabel: "Salvando…",
  uploading: false,
  busy: false,
  disabled: false,
};

describe("PetFormActions", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renderiza o rótulo de envio e Cancelar", async () => {
    await render(<PetFormActions {...idleProps} />);

    expect(screen.getByText("Adicionar")).toBeTruthy();
    expect(screen.getByText("Cancelar")).toBeTruthy();
  });

  it("chama onCancel ao tocar em Cancelar", async () => {
    await render(<PetFormActions {...idleProps} />);
    await fireEvent.press(screen.getByLabelText("Cancelar"));
    expect(idleProps.onCancel).toHaveBeenCalled();
  });

  it("chama onSubmit quando o botão está habilitado", async () => {
    await render(<PetFormActions {...idleProps} />);
    await fireEvent.press(screen.getByLabelText("Adicionar"));
    expect(idleProps.onSubmit).toHaveBeenCalled();
  });

  it("não envia quando o botão está desabilitado", async () => {
    await render(<PetFormActions {...idleProps} disabled />);
    await fireEvent.press(screen.getByLabelText("Adicionar"));
    expect(idleProps.onSubmit).not.toHaveBeenCalled();
  });

  it("mostra Enviando foto… durante o upload e o busyLabel ao salvar", async () => {
    const uploading = await render(
      <PetFormActions {...idleProps} busy uploading />,
    );
    expect(screen.getByText("Enviando foto…")).toBeTruthy();

    await uploading.rerender(
      <PetFormActions {...idleProps} busy uploading={false} />,
    );
    expect(screen.getByText("Salvando…")).toBeTruthy();
  });
});
