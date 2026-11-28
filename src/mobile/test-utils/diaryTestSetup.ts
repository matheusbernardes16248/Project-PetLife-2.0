import { Alert } from "react-native";
import {
  createDiaryEntry,
  deleteDiaryEntry,
  getDiaryByPet,
  getDiaryEntryById,
  updateDiaryEntry,
  type DiaryEntry,
} from "@/lib/petDiaryApi";
import { getPetById } from "@/lib/clinicalHistoryApi";

export const mockRouter = { back: jest.fn(), push: jest.fn() };

/** Parâmetros de rota usados pelas telas do diário (alterável por teste). */
export let mockRouteParams: Record<string, string> = { petId: "pet-1" };

export function setRouteParams(params: Record<string, string>) {
  mockRouteParams = params;
}

jest.mock("expo-router", () => {
  const ReactModule = jest.requireActual("react");
  return {
    Stack: { Screen: () => null },
    useRouter: () => mockRouter,
    useLocalSearchParams: () => mockRouteParams,
    useFocusEffect: (callback: () => void | (() => void)) =>
      ReactModule.useEffect(callback, [callback]),
  };
});

jest.mock("@/lib/petDiaryApi", () => ({
  getDiaryByPet: jest.fn(),
  getDiaryEntryById: jest.fn(),
  createDiaryEntry: jest.fn(),
  updateDiaryEntry: jest.fn(),
  deleteDiaryEntry: jest.fn(),
  getDiaryApiErrorMessage: (_error: unknown, fallback: string) => fallback,
}));

jest.mock("@/lib/clinicalHistoryApi", () => ({
  getPetById: jest.fn(),
}));

jest.mock("@/components/home-header", () => ({
  HomeHeader: () => null,
}));

jest.mock("@/components/pet-health-screen-header", () => {
  const React = require("react");
  const { View, Text } = require("react-native");
  return {
    PetHealthScreenHeader: ({
      title,
      petName,
    }: {
      title: string;
      petName: string;
    }) =>
      React.createElement(
        View,
        null,
        React.createElement(Text, null, title),
        React.createElement(Text, null, petName),
      ),
  };
});

jest.mock("@react-native-community/datetimepicker", () => ({
  __esModule: true,
  default: () => null,
}));

export const tutorEntry: DiaryEntry = {
  id: "diary-1",
  pet_id: "pet-1",
  Registro: "Aplicada vacina V10",
  data_registro: "2026-11-20T12:00:00.000Z",
  tags: ["vacina"],
  suspeita: "Leve inchaço no local",
  usuario_id: "tutor-1",
  perfil_autor: "tutor",
};

export const vetEntry: DiaryEntry = {
  id: "diary-2",
  pet_id: "pet-1",
  Registro: "Retorno em 15 dias",
  data_registro: "2026-11-24T12:00:00.000Z",
  tags: ["consulta"],
  usuario_id: "vet-1",
  perfil_autor: "veterinario",
};

export function resetDiaryMocks() {
  jest.resetAllMocks();
  mockRouteParams = { petId: "pet-1" };
  jest.spyOn(Alert, "alert").mockImplementation(() => undefined);
  jest.mocked(getPetById).mockResolvedValue({ nome: "Luna" } as never);
  jest.mocked(getDiaryByPet).mockResolvedValue([tutorEntry, vetEntry]);
  jest.mocked(getDiaryEntryById).mockResolvedValue(tutorEntry);
  jest.mocked(createDiaryEntry).mockResolvedValue(tutorEntry);
  jest.mocked(updateDiaryEntry).mockResolvedValue(tutorEntry);
  jest.mocked(deleteDiaryEntry).mockResolvedValue(true);
}

/** Executa o botão do Alert.alert com o texto informado. */
export async function pressAlertButton(text: string) {
  const call = jest
    .mocked(Alert.alert)
    .mock.calls.find(([, , buttons]) =>
      buttons?.some((button) => button.text === text),
    );
  const button = call?.[2]?.find((item) => item.text === text);
  await button?.onPress?.();
}
