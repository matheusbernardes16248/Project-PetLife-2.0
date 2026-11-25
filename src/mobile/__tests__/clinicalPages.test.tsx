import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { Linking } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { useAuth } from "@/contexts/authContext";
import {
  atualizarStatusConsulta,
  buscarConsultasClinicas,
  buscarDocumentosDoPet,
  buscarVacinasClinicas,
  confirmarVacinaClinica,
  criarConsultaClinica,
  criarDocumentoClinico,
  criarVacinaClinica,
  enviarArquivoDocumento,
} from "@/lib/prontuarioApi";
import { getPet } from "@/lib/petApi";
import ConsultasScreen from "@/app/shared/pets/[petId]/consultas";
import AddConsultaScreen from "@/app/shared/pets/[petId]/add-consulta";
import DocumentsScreen from "@/app/shared/pets/[petId]/documents";
import AddDocumentScreen from "@/app/shared/pets/[petId]/add-document";
import VaccinesScreen from "@/app/shared/pets/[petId]/vaccines/vaccines";
import AddVaccinesScreen from "@/app/shared/pets/[petId]/vaccines/add-vaccines";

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
  atualizarConsultaClinica: jest.fn(),
  atualizarStatusConsulta: jest.fn(),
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
  PetHealthScreenHeader: (
    props: {
      title: string;
      petName?: string;
      actionLabel?: string;
      onAction?: () => void;
    },
  ) => {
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

const consultation = {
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

const scheduledVaccine = {
  id: "vaccine-1",
  pet_id: "pet-1",
  tipo: "V10",
  status: "AGENDADA" as const,
  data_agendada: "2026-12-01",
  origem_registro: "TUTOR" as const,
  data_aplicacao: "2026-12-02",
  alerta_reforco: true
};

const documentRecord = {
  id: "document-1",
  pet_id: "pet-1",
  usuario_id: "tutor-1",
  perfil_autor: "Tutor",
  titulo: "Exame de sangue",
  tipo_doc: "Exame",
  arquivo_url: "https://files.example/exame.pdf",
  data_upload: "2026-11-20",
};

describe("páginas clínicas mobile", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRouteParams = { petId: "pet-1", petName: "Luna" };
    jest.mocked(useAuth).mockReturnValue({
      user: { id: "vet-1", role: "veterinario" },
    } as ReturnType<typeof useAuth>);
    jest.mocked(getPet).mockResolvedValue({ id: "pet-1", nome: "Luna" } as never);
    jest.mocked(buscarConsultasClinicas).mockResolvedValue([]);
    jest.mocked(buscarVacinasClinicas).mockResolvedValue([]);
    jest.mocked(buscarDocumentosDoPet).mockResolvedValue([]);
    jest.mocked(atualizarStatusConsulta).mockResolvedValue({
      ...consultation,
      status: "CONFIRMADA",
    });
    jest.mocked(confirmarVacinaClinica).mockResolvedValue({
      ...scheduledVaccine,
      status: "CONFIRMADA",
    });
    jest.mocked(criarConsultaClinica).mockResolvedValue(consultation);
    jest.mocked(criarVacinaClinica).mockResolvedValue(scheduledVaccine);
    jest.mocked(criarDocumentoClinico).mockResolvedValue(documentRecord);
    jest.mocked(enviarArquivoDocumento).mockResolvedValue(
      "https://files.example/exame.pdf",
    );
  });

  it("permite ao veterinário aceitar uma consulta solicitada", async () => {
    jest.mocked(buscarConsultasClinicas).mockResolvedValue([consultation]);

    await render(<ConsultasScreen />);
    expect(await screen.findByText("Retorno")).toBeTruthy();
    expect(screen.getByText("+ Nova consulta")).toBeTruthy();

    await fireEvent.press(screen.getByText("Aceitar"));

    await waitFor(() =>
      expect(atualizarStatusConsulta).toHaveBeenCalledWith(
        "consult-1",
        "vet-1",
        "CONFIRMADA",
      ),
    );
  });

  it("não mostra a ação de criar consulta para o tutor", async () => {
    jest.mocked(useAuth).mockReturnValue({
      user: { id: "tutor-1", role: "tutor" },
    } as ReturnType<typeof useAuth>);
    jest.mocked(buscarConsultasClinicas).mockResolvedValue([
      { ...consultation, status: "CONFIRMADA" },
    ]);

    await render(<ConsultasScreen />);

    expect(await screen.findByText("Retorno")).toBeTruthy();
    expect(screen.queryByText("+ Nova consulta")).toBeNull();
    expect(screen.queryByText("Aceitar")).toBeNull();
  });

  it("salva o atendimento com a autoria do veterinário", async () => {
    await render(<AddConsultaScreen />);
    await fireEvent.changeText(
      screen.getByPlaceholderText("Descreva a queixa"),
      "Coceira",
    );
    await fireEvent.press(screen.getByText("Salvar consulta"));

    await waitFor(() =>
      expect(criarConsultaClinica).toHaveBeenCalledWith(
        expect.objectContaining({
          pet_id: "pet-1",
          veterinario_id: "vet-1",
          autor_id: "vet-1",
          origem_registro: "VETERINARIO",
          status: "REALIZADA",
          motivo: "Coceira",
        }),
      ),
    );
    expect(mockRouter.back).toHaveBeenCalled();
  });

  it("permite ao veterinário confirmar vacina agendada", async () => {
    jest.mocked(buscarVacinasClinicas).mockResolvedValue([scheduledVaccine]);

    await render(<VaccinesScreen />);
    expect(await screen.findByText("V10")).toBeTruthy();

    await fireEvent.press(screen.getByText("Confirmar"));

    await waitFor(() =>
      expect(confirmarVacinaClinica).toHaveBeenCalledWith("vaccine-1"),
    );
  });

  it("registra vacina histórica como tutor e rejeita data de hoje", async () => {
    jest.mocked(useAuth).mockReturnValue({
      user: { id: "tutor-1", role: "tutor" },
    } as ReturnType<typeof useAuth>);

    await render(<AddVaccinesScreen />);
    await fireEvent.changeText(
      screen.getByPlaceholderText("Ex.: V10 ou Antirrábica"),
      "Antirrábica",
    );
    const applicationDate = new Date().toISOString().slice(0, 10);
    await fireEvent.changeText(
      screen.getByDisplayValue(applicationDate),
      "2020-01-15",
    );
    await fireEvent.press(screen.getByText("Salvar vacina"));

    await waitFor(() =>
      expect(criarVacinaClinica).toHaveBeenCalledWith(
        expect.objectContaining({
          pet_id: "pet-1",
          origem_registro: "TUTOR",
          status: "APLICADA",
          tipo: "Antirrábica",
          data_aplicacao: "2020-01-15",
        }),
      ),
    );
  });

  it("bloqueia o registro de vacina do tutor com data de hoje", async () => {
    jest.mocked(useAuth).mockReturnValue({
      user: { id: "tutor-1", role: "tutor" },
    } as ReturnType<typeof useAuth>);

    await render(<AddVaccinesScreen />);
    await fireEvent.changeText(
      screen.getByPlaceholderText("Ex.: V10 ou Antirrábica"),
      "V10",
    );
    await fireEvent.press(screen.getByText("Salvar vacina"));

    expect(
      await screen.findByText(
        "O tutor só pode registrar vacinas já aplicadas, com data anterior a hoje.",
      ),
    ).toBeTruthy();
    expect(criarVacinaClinica).not.toHaveBeenCalled();
  });

  it("permite abrir um documento e mostra excluir somente para seu autor", async () => {
    const openUrl = jest.spyOn(Linking, "openURL").mockResolvedValue();
    jest.mocked(buscarDocumentosDoPet).mockResolvedValue([documentRecord]);

    await render(<DocumentsScreen />);
    expect(await screen.findByText("Exame de sangue")).toBeTruthy();
    expect(screen.queryByText("Excluir")).toBeNull();

    await fireEvent.press(screen.getByText("Abrir arquivo"));
    expect(openUrl).toHaveBeenCalledWith(documentRecord.arquivo_url);

    jest.mocked(useAuth).mockReturnValue({
      user: { id: "tutor-1", role: "tutor" },
    } as ReturnType<typeof useAuth>);
    await render(<DocumentsScreen />);
    expect(await screen.findByText("Excluir")).toBeTruthy();
    openUrl.mockRestore();
  });

  it("envia o arquivo e salva o documento com o perfil de veterinário", async () => {
    jest.mocked(DocumentPicker.getDocumentAsync).mockResolvedValue({
      canceled: false,
      assets: [
        {
          name: "resultado.pdf",
          uri: "file:///resultado.pdf",
          mimeType: "application/pdf",
          size: 1024,
        },
      ],
    } as never);

    await render(<AddDocumentScreen />);
    await fireEvent.press(screen.getByText("Selecionar PDF, JPG ou PNG"));
    await waitFor(() =>
      expect(enviarArquivoDocumento).toHaveBeenCalledWith(
        expect.objectContaining({ name: "resultado.pdf" }),
      ),
    );
    expect(await screen.findByDisplayValue("resultado")).toBeTruthy();
    await fireEvent.press(screen.getByText("Salvar documento"));

    await waitFor(() =>
      expect(criarDocumentoClinico).toHaveBeenCalledWith(
        expect.objectContaining({
          pet_id: "pet-1",
          usuario_id: "vet-1",
          perfil_autor: "Veterinário",
          titulo: "resultado",
          arquivo_url: "https://files.example/exame.pdf",
        }),
      ),
    );
  });
});
