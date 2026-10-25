import api from "../api/client";
import type { Pet } from "../types";

export interface FeaturedPetHome {
  id: string;
  name: string;
  breedAge: string;
  weightLabel: string;
  nextVaccineLine: string;
  medicationLine: string;
  image?: string;
}

export interface HomeAlert {
  id: string;
  pet: string;
  message: string;
  accent: "blue" | "pink";
}

export interface HomeVetUpdate {
  id: string;
  pet: string;
  description: string;
  date: string;
  type: "document" | "vaccine" | "consultation";
}

export interface TutorHomeData {
  featured: FeaturedPetHome | null;
  alerts: HomeAlert[];
  vetUpdates: HomeVetUpdate[];
  unreadNotificationsCount: number;
}

// Dados mock padrão caso a API esteja vazia ou offline,
// correspondendo exatamente à tela de referência.
const DEFAULT_MOCK_DATA: TutorHomeData = {
  featured: {
    id: "pet-1",
    name: "Lulu",
    breedAge: "Gato • Vira-lata • 2 anos",
    weightLabel: "Peso: 3,0 kg",
    nextVaccineLine: "Próxima vacina: V4 em 15/11",
    medicationLine: "Medicação: Vermífugo (em dia)",
    image: "/images/cat-featured.png",
  },
  alerts: [
    {
      id: "alert-1",
      pet: "Lulu",
      message: "Vacina V4 vence em 7 dias",
      accent: "blue",
    },
    {
      id: "alert-2",
      pet: "Rex",
      message: "Consulta agendada para amanhã",
      accent: "pink",
    },
  ],
  vetUpdates: [
    {
      id: "vet-1",
      pet: "Lulu",
      description: "Novo laudo adicionado ao prontuário",
      date: "há 2 dias",
      type: "document",
    },
    {
      id: "vet-2",
      pet: "Rex",
      description: "Vacina antirrábica registrada",
      date: "há 5 dias",
      type: "vaccine",
    },
  ],
  unreadNotificationsCount: 3,
};

export async function fetchTutorHomeData(tutorId?: string): Promise<TutorHomeData> {
  if (!tutorId) {
    return DEFAULT_MOCK_DATA;
  }

  try {
    // Tenta buscar dados reais do backend C# (MongoDB)
    const [petsRes] = await Promise.allSettled([
      api.get<Pet[]>(`/api/pets/tutor/${tutorId}`),
    ]);

    const pets = petsRes.status === "fulfilled" && Array.isArray(petsRes.value.data) ? petsRes.value.data : [];

    if (pets.length === 0) {
      // Se não tiver pets reais na API ainda, utiliza o mock da tela modelo
      return DEFAULT_MOCK_DATA;
    }

    const firstPet = pets[0];
    const featured: FeaturedPetHome = {
      id: firstPet.id,
      name: firstPet.nome,
      breedAge: `${firstPet.especie}${firstPet.raca ? ` • ${firstPet.raca}` : ""}`,
      weightLabel: firstPet.peso_kg ? `Peso: ${firstPet.peso_kg.toFixed(1)} kg` : "Peso não informado",
      nextVaccineLine: "Próxima vacina: Em dia",
      medicationLine: "Medicação: Nenhuma em andamento",
      image: firstPet.foto_url || undefined,
    };

    return {
      featured,
      alerts: DEFAULT_MOCK_DATA.alerts,
      vetUpdates: DEFAULT_MOCK_DATA.vetUpdates,
      unreadNotificationsCount: DEFAULT_MOCK_DATA.unreadNotificationsCount,
    };
  } catch (error) {
    console.warn("Não foi possível carregar dados reais do tutor, utilizando dados de demonstração.", error);
    return DEFAULT_MOCK_DATA;
  }
}
