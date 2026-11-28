import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { useAuth } from "@/contexts/authContext";
import SearchScreen from "@/app/(tabs)/search";
import ShareProfileScreen from "@/app/(tabs)/tutor/pets/[petId]/share-profile";
import { api } from "@/lib/api";
import { getPetById } from "@/lib/clinicalHistoryApi";
import {
  createSharing,
  deleteSharing,
  getPetsByTutor,
  getSharingByPetAndVet,
  getSharedVetProfiles,
  getSharingsByPet,
  getSharingsByTutor,
  getVeterinarians,
} from "@/lib/sharingApi";

const mockRouter = {
  back: jest.fn(),
  replace: jest.fn(),
};

const veterinarian = {
  id: "vet-1",
  name: "Dra. Ana",
  nome: "Dra. Ana",
  crmv: "MG-1234",
  email: "ana@example.com",
  telefone: "(31) 99999-9999",
  imagem: "https://images.example/ana.jpg",
  crmv_documento: "https://files.example/crmv-ana.jpg",
};

const pet = {
  id: "pet-1",
  tutor_id: "tutor-1",
  nome: "Luna",
};

jest.mock("expo-router", () => {
  const ReactModule = jest.requireActual("react");
  return {
    useRouter: () => mockRouter,
    useLocalSearchParams: () => ({ petId: "pet-1" }),
    useFocusEffect: (callback: () => void | (() => void)) =>
      ReactModule.useEffect(callback, [callback]),
  };
});

jest.mock("@/contexts/authContext", () => ({
  useAuth: jest.fn(),
}));

jest.mock("@/contexts/notificationsContext", () => {
  const ReactModule = jest.requireActual("react");
  return {
    NotificationsContext: ReactModule.createContext({
      setNotifications: () => {},
    }),
  };
});

jest.mock("@/lib/api", () => ({
  api: {
    get: jest.fn(),
  },
}));

jest.mock("@/lib/clinicalHistoryApi", () => ({
  getPetById: jest.fn(),
}));

jest.mock("@/lib/sharingApi", () => ({
  createSharing: jest.fn(),
  deleteSharing: jest.fn(),
  getPetsByTutor: jest.fn(),
  getSharingByPetAndVet: jest.fn(),
  getSharedVetProfiles: jest.fn(),
  getSharingsByPet: jest.fn(),
  getSharingsByTutor: jest.fn(),
  getVeterinarians: jest.fn(),
}));

jest.mock("@/components/home-header", () => ({
  HomeHeader: () => null,
}));

jest.mock("@/components/cards/ShareCard", () => ({
  ShareCard: () => null,
}));

jest.mock("@/components/crmv-document-button", () => {
  const ReactModule = jest.requireActual("react");
  const { Text: MockText } = jest.requireActual("react-native");
  return {
    CrmvDocumentButton: ({ documentUrl }: { documentUrl?: string }) =>
      documentUrl
        ? ReactModule.createElement(
            MockText,
            null,
            "Visualizar comprovante CRMV",
          )
        : null,
  };
});

jest.mock("@/components/icons", () => ({
  ArrowLeftButton: () => null,
  CheckIcon: () => null,
}));

describe("busca e compartilhamento de veterinários", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.mocked(useAuth).mockReturnValue({
      user: {
        id: "tutor-1",
        name: "Joana",
        email: "joana@example.com",
        role: "Tutor",
      },
    } as ReturnType<typeof useAuth>);

    jest.mocked(api.get).mockResolvedValue({
      data: [veterinarian],
    } as never);
    jest.mocked(getPetsByTutor).mockResolvedValue([pet]);
    jest.mocked(getSharingsByTutor).mockResolvedValue([]);
    jest.mocked(getSharedVetProfiles).mockResolvedValue([]);
    jest.mocked(getSharingByPetAndVet).mockResolvedValue(undefined);
    jest.mocked(createSharing).mockResolvedValue({
      id: "sharing-1",
      pet_id: "pet-1",
      vet_id: "vet-1",
    });

    jest.mocked(getPetById).mockResolvedValue({
      id: "pet-1",
      nome: "Luna",
    } as never);
    jest.mocked(getVeterinarians).mockResolvedValue([veterinarian]);
    jest.mocked(getSharingsByPet).mockResolvedValue([]);
    jest.mocked(deleteSharing).mockResolvedValue(undefined);
  });

  afterEach(() => {
    cleanup();
  });

  it("busca veterinários, abre os detalhes e compartilha um pet", async () => {
    await render(<SearchScreen />);

    expect(await screen.findByText("Dra. Ana")).toBeTruthy();
    await fireEvent.changeText(
      screen.getByPlaceholderText("Buscar por nome, CRMV ou endereço..."),
      "Ana",
    );
    await waitFor(() =>
      expect(api.get).toHaveBeenLastCalledWith("/api/users/vets", {
        params: { search: "Ana" },
      }),
    );

    await fireEvent.press(screen.getAllByText("Dra. Ana")[0]);
    expect(await screen.findByText("ana@example.com")).toBeTruthy();
    expect(screen.getByText("Visualizar comprovante CRMV")).toBeTruthy();

    await fireEvent.press(screen.getByText("Gerenciar pets"));
    expect(
      await screen.findByText("Selecionar pet para Dra. Ana"),
    ).toBeTruthy();
    await fireEvent.press(screen.getByText("Compartilhar"));

    await waitFor(() =>
      expect(createSharing).toHaveBeenCalledWith({
        pet_id: "pet-1",
        vet_id: "vet-1",
      }),
    );
  });

  it("compartilha o pet com um veterinário selecionado na tela de compartilhamento", async () => {
    await render(<ShareProfileScreen />);

    await fireEvent.press(await screen.findByText("Dra. Ana"));
    expect(await screen.findByText("Sem acesso ao perfil")).toBeTruthy();
    expect(screen.getByText("Visualizar comprovante CRMV")).toBeTruthy();

    const shareButtons = screen.getAllByText("Compartilhar");
    await fireEvent.press(shareButtons[shareButtons.length - 1]);

    await waitFor(() =>
      expect(createSharing).toHaveBeenCalledWith({
        pet_id: "pet-1",
        vet_id: "vet-1",
      }),
    );
  });

  it("revoga o compartilhamento existente", async () => {
    jest.mocked(getSharingsByPet).mockResolvedValue([
      {
        id: "sharing-existing",
        pet_id: "pet-1",
        vet_id: "vet-1",
      },
    ]);
    jest.mocked(getSharedVetProfiles).mockResolvedValue([
      { id: "vet-1", name: "Dra. Ana" },
    ]);

    await render(<ShareProfileScreen />);
    await fireEvent.press(await screen.findByText("Dra. Ana"));
    expect(await screen.findByText("Perfil compartilhado")).toBeTruthy();
    await fireEvent.press(screen.getByText("Revogar acesso"));

    await waitFor(() =>
      expect(deleteSharing).toHaveBeenCalledWith("sharing-existing"),
    );
  });
});
