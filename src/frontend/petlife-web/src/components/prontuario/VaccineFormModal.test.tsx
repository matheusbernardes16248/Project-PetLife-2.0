import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Vaccine } from "../../types";
import VaccineFormModal from "./VaccineFormModal";
import { createVaccine } from "../../services/vaccineService";

vi.mock("../../services/vaccineService", async () => {
  const actual = await vi.importActual<typeof import("../../services/vaccineService")>(
    "../../services/vaccineService",
  );
  return {
    ...actual,
    createVaccine: vi.fn(),
  };
});

const mockedCreate = vi.mocked(createVaccine);

const createdVaccine: Vaccine = {
  id: "vaccine-1",
  pet_id: "pet-1",
  tipo: "V10 (Polivalente)",
  data_aplicacao: "2026-10-05",
  origem_registro: "TUTOR",
  alerta_reforco: true,
};

function setup(overrides: Partial<Parameters<typeof VaccineFormModal>[0]> = {}) {
  const onClose = vi.fn();
  const onCreated = vi.fn();
  render(
    <VaccineFormModal
      isOpen
      onClose={onClose}
      onCreated={onCreated}
      petId="pet-1"
      petName="Lulu"
      isVet={false}
      vetId={null}
      {...overrides}
    />,
  );
  return { onClose, onCreated };
}

describe("VaccineFormModal", () => {
  beforeEach(() => {
    mockedCreate.mockReset();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("não renderiza nada quando fechado", () => {
    const onClose = vi.fn();
    const onCreated = vi.fn();
    render(
      <VaccineFormModal
        isOpen={false}
        onClose={onClose}
        onCreated={onCreated}
        petId="pet-1"
        isVet={false}
      />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("exibe o título de nova vacina e o nome do pet para o tutor", () => {
    setup();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Nova Vacina" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Pet: Lulu")).toBeInTheDocument();
  });

  it("bloqueia o envio sem o tipo da vacina", async () => {
    const user = userEvent.setup();
    setup();

    await user.click(screen.getByRole("button", { name: "Salvar vacina" }));

    expect(
      screen.getByText(
        "Preencha pelo menos o tipo da vacina e a data de aplicação.",
      ),
    ).toBeInTheDocument();
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it("o tutor registra uma vacina passada (origem TUTOR) e dispara onCreated", async () => {
    const user = userEvent.setup();
    mockedCreate.mockResolvedValue(createdVaccine);
    const { onCreated } = setup();

    // Data no passado (registro histórico do tutor).
    const passada = new Date();
    passada.setDate(passada.getDate() - 30);
    const passadaStr = passada.toISOString().split("T")[0];

    await user.type(screen.getByLabelText("Vacina"), "V10 (Polivalente)");
    await user.clear(screen.getByLabelText("Data de aplicação"));
    await user.type(screen.getByLabelText("Data de aplicação"), passadaStr);
    // Salva sem preencher data de reforço.
    await user.click(screen.getByRole("button", { name: "Salvar vacina" }));

    await waitFor(() => {
      expect(mockedCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          pet_id: "pet-1",
          tipo: "V10 (Polivalente)",
          origem_registro: "TUTOR",
          data_aplicacao: passadaStr,
          intervalo_reforco_dias: null,
          data_proxima_dose: null,
        }),
      );
    });

    expect(onCreated).toHaveBeenCalled();
  });

  it("bloqueia o registro do tutor com data futura", async () => {
    const user = userEvent.setup();
    setup();

    const futura = new Date();
    futura.setDate(futura.getDate() + 30);
    const futuraStr = futura.toISOString().split("T")[0];

    await user.type(screen.getByLabelText("Vacina"), "V10 (Polivalente)");
    await user.clear(screen.getByLabelText("Data de aplicação"));
    await user.type(screen.getByLabelText("Data de aplicação"), futuraStr);
    await user.click(screen.getByRole("button", { name: "Salvar vacina" }));

    expect(
      screen.getByText(/só registra vacinas já aplicadas/i),
    ).toBeInTheDocument();
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it("fecha ao clicar em cancelar sem gravar", async () => {
    const user = userEvent.setup();
    const { onClose } = setup();

    await user.type(screen.getByLabelText("Vacina"), "Não salva");
    await user.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(onClose).toHaveBeenCalled();
    expect(mockedCreate).not.toHaveBeenCalled();
  });

  it("usa origem veterinário e o id do vet", async () => {
    const user = userEvent.setup();
    mockedCreate.mockResolvedValue({
      ...createdVaccine,
      origem_registro: "VETERINARIO",
    });
    setup({ isVet: true, vetId: "vet-1" });

    await user.type(screen.getByLabelText("Vacina"), "Antirrábica");
    await user.clear(screen.getByLabelText("Data de aplicação"));
    await user.type(screen.getByLabelText("Data de aplicação"), "2026-08-10");
    await user.click(screen.getByRole("button", { name: "Salvar vacina" }));

    await waitFor(() => {
      expect(mockedCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          veterinario_id: "vet-1",
          origem_registro: "VETERINARIO",
        }),
      );
    });
  });
});
