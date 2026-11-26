import { useAuth } from "@/contexts/authContext";
import * as petApi from "@/lib/petApi";
import api from "@/lib/api";
import type { PetDto } from "@/lib/petApi";

export const mockRouter = { back: jest.fn(), push: jest.fn() };
let mockRouteParams: Record<string, string> = { petId: "pet-1" };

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

jest.mock("@/lib/api", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock("@/lib/petApi", () => {
  const actual = jest.requireActual("@/lib/petApi") as typeof import("@/lib/petApi");
  return {
    ...actual,
    listPets: jest.fn(),
    getPet: jest.fn(),
    createPet: jest.fn(),
    updatePet: jest.fn(),
    deletePet: jest.fn(),
    uploadPetPhoto: jest.fn(),
  };
});

jest.mock("@/lib/createNotificationApi", () => ({
  createNotification: jest.fn(),
}));

jest.mock("@/contexts/notificationsContext", () => {
  const ReactModule = jest.requireActual("react");
  return {
    NotificationsContext: ReactModule.createContext({
      notifications: 0,
      setNotifications: jest.fn(),
      vibrateOnNotification: jest.fn(),
      refreshNotifications: jest.fn(),
    }),
  };
});

jest.mock("@/components/home-header", () => ({
  HomeHeader: () => null,
}));

jest.mock("expo-image-picker", () => ({
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

export const pet: PetDto = {
  id: "pet-1",
  tutor_id: "tutor-1",
  nome: "Luna",
  especie: "Cão",
  raca: "Golden",
  peso_kg: 28,
  data_nascimento: "2022-01-15",
  microchip: "982000123456789",
};

export function setPetRouteParams(params: Record<string, string>) {
  mockRouteParams = params;
}

export function resetPetMocks() {
  jest.resetAllMocks();
  mockRouteParams = { petId: "pet-1" };

  jest.mocked(useAuth).mockReturnValue({
    user: { id: "tutor-1", role: "tutor", name: "Ana" },
  });
  jest.mocked(api.get).mockResolvedValue({ data: [] });
  jest.mocked(petApi.listPets).mockResolvedValue([]);
  jest.mocked(petApi.getPet).mockResolvedValue(pet);
  jest.mocked(petApi.createPet).mockResolvedValue(pet);
  jest.mocked(petApi.updatePet).mockResolvedValue(pet);
  jest.mocked(petApi.deletePet).mockResolvedValue(undefined);
  jest.mocked(petApi.uploadPetPhoto).mockResolvedValue(pet);
}
