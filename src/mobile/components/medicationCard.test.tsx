import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { MedicationCard, type Medication } from "./medicationCard";

jest.mock("@expo/vector-icons", () => ({
  Feather: () => null,
}));

jest.mock("lucide-react-native", () => {
  const { Text } = require("react-native");
  return {
    Pencil: () => <Text>EditarIcon</Text>,
    Trash: () => <Text>ExcluirIcon</Text>,
  };
});

describe("MedicationCard", () => {
  const baseMedication: Medication = {
    id: "t-1-ciclo-1",
    medicamento: "Amoxicilina",
    dose: "250 mg",
    frequencia_horas: 12,
    type: "Em andamento",
    endDate: "22/11/2026 até 28/11/2026",
    observacoes: "Administrar após alimentação",
    cycleIndex: 1,
    totalCycles: 2,
    totalDoses: 10,
    dosesTaken: 5,
    rawTreatment: {
      id: "t-1",
      prescrito_por: "Veterinário",
      observacoes: "Administrar após alimentação",
    },
  };

  it("deve exibir medicamento, posologia, prescritor, ciclo e progresso", async () => {
    await render(
      <MedicationCard
        data={baseMedication}
        canModify={true}
        onPress={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(screen.getByText("Amoxicilina")).toBeTruthy();
    expect(screen.getByText("250 mg • a cada 12h")).toBeTruthy();
    expect(screen.getByText("Veterinário")).toBeTruthy();
    expect(screen.getByText("Ciclo 1 de 2")).toBeTruthy();
    expect(screen.getByText("Em andamento")).toBeTruthy();
    expect(screen.getByText("Obs: Administrar após alimentação")).toBeTruthy();
    expect(screen.getByText("50%")).toBeTruthy();
  });

  it("deve disparar onPress, onEdit e onDelete quando canModify for true", async () => {
    const onPress = jest.fn();
    const onEdit = jest.fn();
    const onDelete = jest.fn();

    await render(
      <MedicationCard
        data={baseMedication}
        canModify={true}
        onPress={onPress}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    await fireEvent.press(screen.getByText("Amoxicilina"));
    expect(onPress).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByText("EditarIcon"));
    expect(onEdit).toHaveBeenCalledTimes(1);

    await fireEvent.press(screen.getByText("ExcluirIcon"));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  it("deve ocultar os botões de editar e excluir quando canModify for false", async () => {
    await render(
      <MedicationCard
        data={baseMedication}
        canModify={false}
        onPress={jest.fn()}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
      />,
    );

    expect(screen.queryByText("EditarIcon")).toBeNull();
    expect(screen.queryByText("ExcluirIcon")).toBeNull();
  });
});