import { useAuth } from "@/contexts/authContext";
import { fetchTutorHomeData } from "@/lib/tutorHomeData";
import { fetchVetHomeData } from "@/lib/vetHomeData";
import type { FeaturedPetHome, HomeAlert, HomeVetUpdate } from "@/lib/tutorHomeData";
import type { MyPetItem } from "@/data/pets";
import type { VetPatientRow } from "@/lib/vetHomeData";

export const mockRouter = { back: jest.fn(), push: jest.fn() };
export const mockNavigation = { navigate: jest.fn() };

const petImage = { uri: "https://files.example/luna.jpg" };

jest.mock("expo-router", () => {
  const ReactModule = jest.requireActual("react");
  return {
    Stack: { Screen: () => null },
    useRouter: () => mockRouter,
    useNavigation: () => mockNavigation,
    useLocalSearchParams: () => ({}),
    useFocusEffect: (callback: () => void | (() => void)) =>
      ReactModule.useEffect(callback, [callback]),
  };
});

jest.mock("@/contexts/authContext", () => ({
  useAuth: jest.fn(),
}));

jest.mock("@/lib/tutorHomeData", () => ({
  fetchTutorHomeData: jest.fn(),
}));

jest.mock("@/lib/vetHomeData", () => ({
  fetchVetHomeData: jest.fn(),
}));

jest.mock("@/components/home-header", () => ({
  HomeHeader: () => null,
}));

export const featuredPet: FeaturedPetHome = {
  id: "pet-1",
  name: "Luna",
  breedAge: "Golden • 4 anos",
  weightLabel: "Peso: 28 kg",
  image: petImage,
  nextVaccineLine: "Próxima vacina (V10): 01 de dez. de 2026",
  medicationLine: "Sem medicamento em andamento.",
};

export const myPet: MyPetItem = {
  id: "pet-1",
  name: "Luna",
  breedAge: "Golden • 4 anos",
  weightLabel: "Peso: 28 kg",
  image: petImage,
};

export const homeAlert: HomeAlert = {
  id: "vac-1",
  pet: "Luna",
  message: "Reforço: V10 · 01 de dez. de 2026",
  accent: "blue",
};

export const homeVetUpdate: HomeVetUpdate = {
  id: "consult-1",
  pet: "Luna",
  description: "Consulta de retorno registrada",
  date: "24 de nov. de 2026",
};

export const filledTutorHome = {
  pets: [myPet],
  featured: featuredPet,
  alerts: [homeAlert],
  vetUpdates: [homeVetUpdate],
};

export const emptyTutorHome = {
  pets: [] as MyPetItem[],
  featured: null,
  alerts: [] as HomeAlert[],
  vetUpdates: [] as HomeVetUpdate[],
};

export const vetPatient: VetPatientRow = {
  id: "pet-1",
  name: "Luna",
  species: "Cão",
  breed: "Golden",
  age: "4 anos",
  weight: "28kg",
  tutor: "Ana",
  photo: petImage,
};

export const filledVetHome = {
  patients: [vetPatient],
  vaccineReminderCount: 1,
};

export const emptyVetHome = {
  patients: [] as VetPatientRow[],
  vaccineReminderCount: 0,
};

export function resetTutorHomeMocks() {
  jest.resetAllMocks();
  jest.mocked(useAuth).mockReturnValue({
    user: { id: "tutor-1", role: "tutor", name: "Ana" },
  });
  jest.mocked(fetchTutorHomeData).mockResolvedValue(filledTutorHome);
}

export function resetVetHomeMocks() {
  jest.resetAllMocks();
  jest.mocked(useAuth).mockReturnValue({
    user: { id: "vet-1", role: "veterinario", name: "Dr. Paulo" },
  });
  jest.mocked(fetchVetHomeData).mockResolvedValue(filledVetHome);
}
