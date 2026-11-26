import { useAuth } from "@/contexts/authContext";
import * as api from "@/lib/prontuarioApi";
import { getPet } from "@/lib/petApi";

const mockRouter = { back: jest.fn(), push: jest.fn() };
let mockRouteParams: Record<string, string> = { petId: "pet-1", petName: "Luna" };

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

jest.mock("@/contexts/authContext", () => ({
  useAuth: jest.fn(),
}));

jest.mock("@/lib/prontuarioApi", () => ({
  aplicarVacinaClinica: jest.fn(),
  atualizarConsultaClinica: jest.fn(),
  atualizarStatusConsulta: jest.fn(),
  atualizarVacinaClinica: jest.fn(),
  buscarConsultaClinica: jest.fn(),
  buscarConsultasClinicas: jest.fn(),
  buscarDocumentosDoPet: jest.fn(),
  buscarVacinaClinica: jest.fn(),
  buscarVacinasClinicas: jest.fn(),
  confirmarVacinaClinica: jest.fn(),
  criarConsultaClinica: jest.fn(),
  criarDocumentoClinico: jest.fn(),
  criarVacinaClinica: jest.fn(),
  excluirConsultaClinica: jest.fn(),
  excluirDocumentoClinico: jest.fn(),
  enviarArquivoDocumento: jest.fn(),
}));

jest.mock("@/lib/petApi", () => ({
  getPet: jest.fn(),
}));

jest.mock("expo-document-picker", () => ({
  getDocumentAsync: jest.fn(),
}));

jest.mock("@/components/home-header", () => ({
  HomeHeader: () => null,
}));

jest.mock("@/components/pet-health-screen-header", () => ({
  PetHealthScreenHeader: (props: {
    title: string;
    petName?: string;
    actionLabel?: string;
    onAction?: () => void;
  }) => {
    const ReactModule = jest.requireActual("react");
    const { Text: MockText, Pressable: MockPressable } =
      jest.requireActual("react-native");
    return ReactModule.createElement(
      ReactModule.Fragment,
      null,
      ReactModule.createElement(MockText, null, props.title),
      props.petName
        ? ReactModule.createElement(MockText, null, props.petName)
        : null,
      props.actionLabel
        ? ReactModule.createElement(
            MockPressable,
            { onPress: props.onAction },
            ReactModule.createElement(MockText, null, props.actionLabel),
          )
        : null,
    );
  },
}));

export const consultation = {
  id: "consult-1",
  pet_id: "pet-1",
  tipo_atendimento: "Retorno",
  data: "2026-11-24",
  hora: "10:30",
  status: "SOLICITADA" as const,
  motivo: "Acompanhamento",
  autor_id: "vet-1",
  origem_registro: "TUTOR" as const,
};

export const scheduledVaccine = {
  id: "vaccine-1",
  pet_id: "pet-1",
  tipo: "V10",
  status: "AGENDADA" as const,
  data_agendada: "2026-12-01",
  origem_registro: "TUTOR" as const,
  data_aplicacao: "2026-12-02",
  alerta_reforco: true,
};

export const documentRecord = {
  id: "document-1",
  pet_id: "pet-1",
  usuario_id: "tutor-1",
  perfil_autor: "Tutor",
  titulo: "Exame de sangue",
  tipo_doc: "Exame",
  arquivo_url: "https://files.example/exame.pdf",
  data_upload: "2026-11-20",
};

export function setClinicalRouteParams(params: Record<string, string>) {
  mockRouteParams = params;
}

export function resetClinicalMocks() {
  jest.resetAllMocks();
  mockRouteParams = { petId: "pet-1", petName: "Luna" };

  jest.mocked(useAuth).mockReturnValue({
    user: { id: "vet-1", role: "veterinario" },
  });
  jest.mocked(getPet).mockResolvedValue({ id: "pet-1", nome: "Luna" });
  jest.mocked(api.buscarConsultasClinicas).mockResolvedValue([]);
  jest.mocked(api.buscarVacinasClinicas).mockResolvedValue([]);
  jest.mocked(api.buscarDocumentosDoPet).mockResolvedValue([]);
  jest.mocked(api.atualizarStatusConsulta).mockResolvedValue({
    ...consultation,
    status: "CONFIRMADA",
  });
  jest.mocked(api.confirmarVacinaClinica).mockResolvedValue({
    ...scheduledVaccine,
    status: "CONFIRMADA",
  });
  jest.mocked(api.criarConsultaClinica).mockResolvedValue(consultation);
  jest.mocked(api.criarVacinaClinica).mockResolvedValue(scheduledVaccine);
  jest.mocked(api.criarDocumentoClinico).mockResolvedValue(documentRecord);
  jest.mocked(api.enviarArquivoDocumento).mockResolvedValue(
    "https://files.example/exame.pdf",
  );
}
