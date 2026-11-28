import {
  consultation,
  documentRecord,
  resetClinicalMocks,
} from "../test-utils/clinicalTestSetup";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { Linking } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { useAuth } from "@/contexts/authContext";
import {
  buscarConsultasClinicas,
  buscarDocumentosDoPet,
  criarDocumentoClinico,
  enviarArquivoDocumento,
} from "@/lib/prontuarioApi";
import DocumentsScreen from "@/app/shared/pets/[petId]/documents";
import AddDocumentScreen from "@/app/shared/pets/[petId]/add-document";

describe("documentos mobile", () => {
  beforeEach(() => {
    resetClinicalMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("abre o arquivo e mostra exclusão somente para seu autor", async () => {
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

  it("salva um documento por URL vinculado a uma consulta", async () => {
    jest.mocked(buscarConsultasClinicas).mockResolvedValue([consultation]);

    await render(<AddDocumentScreen />);
    await fireEvent.changeText(
      screen.getByPlaceholderText("https://..."),
      "https://files.example/resultado.pdf",
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText("Ex.: Exame de sangue"),
      "Resultado do exame",
    );
    await fireEvent.press(screen.getByText("Retorno • 24/11/2026"));
    await fireEvent.press(screen.getByText("Salvar documento"));

    await waitFor(() =>
      expect(criarDocumentoClinico).toHaveBeenCalledWith(
        expect.objectContaining({
          pet_id: "pet-1",
          usuario_id: "vet-1",
          perfil_autor: "Veterinário",
          consulta_id: "consult-1",
          titulo: "Resultado do exame",
          tipo_doc: "Exame",
          arquivo_url: "https://files.example/resultado.pdf",
        }),
      ),
    );
  });
});
