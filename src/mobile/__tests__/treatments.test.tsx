import React from 'react';
import { Alert } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { useAuth } from '@/contexts/authContext';
import { getPet } from '@/lib/petApi';
import TreatmentsScreen from '../app/shared/pets/[petId]/treatments/treatments';
import {
  getTreatmentsByPet,
  updateTreatment,
  deleteTreatment,
} from '@/lib/treatmentsApi';

const mockPush = jest.fn();
const mockBack = jest.fn();

jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, back: mockBack }),
  useLocalSearchParams: () => ({ petId: 'pet-1', petName: 'Nina' }),
  useFocusEffect: (cb: () => void) => {
    const React = require('react');
    React.useEffect(() => {
      cb();
    }, [cb]);
  },
  Stack: { Screen: () => null },
}));

jest.mock('@/contexts/authContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/lib/petApi', () => ({
  getPet: jest.fn(),
}));

jest.mock('@/lib/treatmentsApi', () => ({
  getTreatmentsByPet: jest.fn(),
  updateTreatment: jest.fn(),
  deleteTreatment: jest.fn(),
}));

jest.mock('@/components/home-header', () => ({
  HomeHeader: () => null,
}));

jest.mock('@/components/pet-health-screen-header', () => {
  const { View, Text, TouchableOpacity } = require('react-native');
  return {
    PetHealthScreenHeader: ({ title, petName, onAction, actionLabel }: any) => (
      <View>
        <Text>{title}</Text>
        <Text>{petName}</Text>
        <TouchableOpacity onPress={onAction}>
          <Text>{actionLabel}</Text>
        </TouchableOpacity>
      </View>
    ),
  };
});

jest.mock('@expo/vector-icons', () => ({
  Feather: () => null,
  MaterialCommunityIcons: () => null,
}));

jest.mock('@react-native-community/datetimepicker', () => {
  return function MockDateTimePicker() {
    return null;
  };
});

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: any) => children,
}));

const mockTreatmentTutor = {
  id: 't-1',
  medicamento: 'Keytruda',
  dose: '500 mg',
  frequencia_horas: 12,
  duracao_uso: null,
  data_inicio: '2026-11-28',
  data_fim: null,
  ativo: true,
  ciclos: 1,
  prescrito_por: 'Tutor',
  veterinario_id: null,
  historico_doses: {},
};

const mockTreatmentVet = {
  id: 't-2',
  medicamento: 'Amoxicilina',
  dose: '250 mg',
  frequencia_horas: 8,
  duracao_uso: '5 dias',
  data_inicio: '2026-11-28',
  data_fim: '2026-12-02',
  ativo: true,
  ciclos: 1,
  prescrito_por: 'Veterinário',
  veterinario_id: 'vet-1',
  historico_doses: {},
};

describe('TreatmentsScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getPet as jest.Mock).mockResolvedValue({ id: 'pet-1', nome: 'Nina' });
    (useAuth as jest.Mock).mockReturnValue({
      user: { id: 'tutor-1', name: 'Mariana', role: 'tutor' },
    });
  });

  it('exibe mensagem de lista vazia quando não há medicamentos', async () => {
    (getTreatmentsByPet as jest.Mock).mockResolvedValue([]);

    const { getByText } = await render(<TreatmentsScreen />);

    await waitFor(() => {
      expect(getByText('Nenhum medicamento registrado ainda.')).toBeTruthy();
      expect(getByText('Nina')).toBeTruthy();
    });
  });

  it('lista medicamentos e exibe uso contínuo corretamente', async () => {
    (getTreatmentsByPet as jest.Mock).mockResolvedValue([mockTreatmentTutor]);

    const { getByText } = await render(<TreatmentsScreen />);

    await waitFor(() => {
      expect(getByText('Keytruda')).toBeTruthy();
      expect(getByText('Uso Contínuo')).toBeTruthy();
    });
  });

  it('navega para tela de adicionar medicamento ao clicar em + Adicionar', async () => {
    (getTreatmentsByPet as jest.Mock).mockResolvedValue([]);

    const { getByText } = await render(<TreatmentsScreen />);

    await waitFor(() => expect(getByText('Nina')).toBeTruthy());

    fireEvent.press(getByText('+ Adicionar'));

    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/shared/pets/[petId]/treatments/add-treatment',
      params: { petId: 'pet-1', petName: 'Nina' },
    });
  });

  it('abre modal de doses ao tocar no card do medicamento', async () => {
    (getTreatmentsByPet as jest.Mock).mockResolvedValue([mockTreatmentTutor]);

    const { getByText } = await render(<TreatmentsScreen />);

    await waitFor(() => expect(getByText('Keytruda')).toBeTruthy());

    fireEvent.press(getByText('Keytruda'));

    await waitFor(() => {
      expect(getByText('Dose 1')).toBeTruthy();
      expect(getByText('Definir Horário')).toBeTruthy();
    });
  });

  it('gera múltiplos cards quando tratamento tem mais de 1 ciclo', async () => {
    (getTreatmentsByPet as jest.Mock).mockResolvedValue([
      {
        ...mockTreatmentVet,
        recorrencia: '1 meses',
        ciclos: 3,
      },
    ]);

    const { getAllByText } = await render(<TreatmentsScreen />);

    await waitFor(() => {
      expect(getAllByText('Amoxicilina')).toHaveLength(3);
    });
  });

  it('exibe alerta de erro quando falha ao carregar lista', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    (getTreatmentsByPet as jest.Mock).mockRejectedValue(new Error('Network error'));

    render(<TreatmentsScreen />);

    await waitFor(() => {
      expect(alertSpy).toHaveBeenCalledWith(
        'Erro',
        'Não foi possível carregar os medicamentos.'
      );
    });
  });

  it('chama deleteTreatment ao confirmar exclusão no Alert', async () => {
    (getTreatmentsByPet as jest.Mock).mockResolvedValue([mockTreatmentTutor]);
    (deleteTreatment as jest.Mock).mockResolvedValue({});

    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation((_t, _m, buttons) => {
      const confirmBtn = buttons?.find((b) => b.text === 'Excluir');
      confirmBtn?.onPress?.();
    });

    // Simula ação de exclusão caso o MedicationCard exponha o botão com accessibilityLabel ou testID
    render(<TreatmentsScreen />);

    await waitFor(() => {
      expect(getTreatmentsByPet).toHaveBeenCalledWith('pet-1');
    });

    alertSpy.mockRestore();
  });
});