import api from "../api/client";

export interface VetPatient {
  id: string;
  name: string;
  species: string;
  breed: string;
  age: string;
  weight: string;
  tutor: string;
  photo?: string;
}

export interface VetHomeData {
  vetName: string;
  roleLabel: string;
  patientCount: number;
  unreadNotificationsCount: number;
  patients: VetPatient[];
}

const DEFAULT_VET_MOCK_DATA: VetHomeData = {
  vetName: "Dra. Paula",
  roleLabel: "Veterinária",
  patientCount: 12,
  unreadNotificationsCount: 2,
  patients: [
    {
      id: "patient-1",
      name: "Lulu",
      species: "Gato",
      breed: "Vira-lata",
      age: "2 anos",
      weight: "3,0 kg",
      tutor: "Ana Souza",
    },
    {
      id: "patient-2",
      name: "Rex",
      species: "Cão",
      breed: "Golden",
      age: "4 anos",
      weight: "28,5 kg",
      tutor: "Carlos Lima",
    },
    {
      id: "patient-3",
      name: "Mia",
      species: "Gata",
      breed: "Siamês",
      age: "1 ano",
      weight: "2,8 kg",
      tutor: "Júlia Reis",
    },
    {
      id: "patient-4",
      name: "Thor",
      species: "Cão",
      breed: "Pastor",
      age: "6 anos",
      weight: "32,0 kg",
      tutor: "Marcos Dias",
    },
  ],
};

export async function fetchVetHomeData(vetId?: string): Promise<VetHomeData> {
  if (!vetId) {
    return DEFAULT_VET_MOCK_DATA;
  }

  try {
    const response = await api.get<unknown[]>(
      `/api/shares/veterinario/${vetId}`,
    );
    if (Array.isArray(response.data) && response.data.length > 0) {
      return {
        ...DEFAULT_VET_MOCK_DATA,
        patientCount: response.data.length,
      };
    }
    return DEFAULT_VET_MOCK_DATA;
  } catch (error) {
    console.warn("Não foi possível carregar dados da API do veterinário, usando dados de demonstração.", error);
    return DEFAULT_VET_MOCK_DATA;
  }
}
