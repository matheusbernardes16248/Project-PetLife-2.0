import React from 'react';
import { Alert } from 'react-native';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AddTreatmentScreen from '../app/shared/pets/[petId]/treatments/add-treatment';
import { useAuth } from '@/contexts/authContext';
import { createTreatment, updateTreatment } from '@/lib/treatmentsApi';

const mockBack = jest.fn();
let mockParams: Record<string, string | undefined> = {
  petId: 'pet-1',
  petName: 'Nina',
};

jest.mock('expo-router', () => ({
  useRouter: () => ({ back: mockBack }),
  useLocalSearchParams: () => mockParams,
  Stack: { Screen: () => null },
}));

jest.mock('expo-status-bar', () => ({
  StatusBar: () => null,
}));

jest.mock('@/contexts/authContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/lib/treatmentsApi', () => ({
  createTreatment: jest.fn(),
  updateTreatment: jest.fn(),
  getTreatmentApiErrorMessage: jest.fn((_err, fallback) => fallback),
}));

jest.mock('@/components/home-header', () => ({
  HomeHeader: () => null,
}));

jest.mock('@expo/vector-icons', () => ({
  Feather: () => null,
}));

jest.mock('@react-native-community/datetimepicker', () => {
  return function MockDateTimePicker() {
    return null;
  };
});

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }: any) => children,
}));

const FUTURE_YEAR = new Date().getFullYear() + 1;
const FUTURE_DATE_BR = `01/12/${FUTURE_YEAR}`;
const FUTURE_DATE_ISO = `${FUTURE_YEAR}-12-01`;

describe('AddTreatmentScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockParams = { petId: 'pet-1', petName: 'Nina' };
    (useAuth as jest.Mock).mockReturnValue({
      user: { id: 'vet-123', name: 'Dra. Ana', role: 'veterinario' },
    });
  });

  it('bloqueia salvamento quando campos obrigatórios estão vazios', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const { getByText } = await render(<AddTreatmentScreen />);

    await fireEvent.press(getByText('Salvar'));

    expect(alertSpy).toHaveBeenCalledWith(
      'Atenção',
      expect.stringContaining('preencha todos os campos principais')
    );
    expect(createTreatment).not.toHaveBeenCalled();
  });

  it('bloqueia cadastro novo com data de início no passado', async () => {
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    const { getByPlaceholderText, getByText } = await render(<AddTreatmentScreen />);

    await fireEvent.changeText(getByPlaceholderText('Ex: Antibiótico'), 'Dipirona');
    await fireEvent.changeText(getByPlaceholderText('Ex: 500'), '10');
    await fireEvent.changeText(getByPlaceholderText('Ex: 12'), '8');
    await fireEvent.changeText(getByPlaceholderText('DD/MM/AAAA'), '01/01/2020');

    await fireEvent.press(getByText('Salvar'));

    expect(alertSpy).toHaveBeenCalledWith(
      'Data Inválida',
      expect.stringContaining('anterior a hoje')
    );
    expect(createTreatment).not.toHaveBeenCalled();
  });

  it('cadastra medicamento como Veterinário enviando veterinario_id e prescrito_por corretos', async () => {
    (createTreatment as jest.Mock).mockResolvedValue({ id: 'new-1' });
    const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    const { getByPlaceholderText, getByText } = await render(<AddTreatmentScreen />);

    await fireEvent.changeText(getByPlaceholderText('Ex: Antibiótico'), 'Amoxicilina');
    await fireEvent.changeText(getByPlaceholderText('Ex: 500'), '250');
    await fireEvent.changeText(getByPlaceholderText('Ex: 12'), '12');
    await fireEvent.changeText(getByPlaceholderText('DD/MM/AAAA'), FUTURE_DATE_BR);

    await fireEvent.press(getByText('Salvar'));

    await waitFor(() => {
      expect(createTreatment).toHaveBeenCalledWith(
        expect.objectContaining({
          pet_id: 'pet-1',
          medicamento: 'Amoxicilina',
          dose: '250 mg',
          frequencia_horas: 12,
          data_inicio: FUTURE_DATE_ISO,
          veterinario_id: 'vet-123',
          prescrito_por: 'Veterinário',
        })
      );
      expect(alertSpy).toHaveBeenCalledWith(
        'Sucesso',
        'Medicamento adicionado com sucesso!',
        expect.any(Array)
      );
    });
  });

  it('cadastra medicamento como Tutor enviando veterinario_id null e prescrito_por Tutor', async () => {
    (useAuth as jest.Mock).mockReturnValue({
      user: { id: 'tutor-1', name: 'Mariana', role: 'tutor' },
    });
    (createTreatment as jest.Mock).mockResolvedValue({ id: 'new-2' });
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    const { getByPlaceholderText, getByText } = await render(<AddTreatmentScreen />);

    await fireEvent.changeText(getByPlaceholderText('Ex: Antibiótico'), 'Vitamina');
    await fireEvent.changeText(getByPlaceholderText('Ex: 500'), '1');
    await fireEvent.changeText(getByPlaceholderText('Ex: 12'), '24');
    await fireEvent.changeText(getByPlaceholderText('DD/MM/AAAA'), FUTURE_DATE_BR);

    await fireEvent.press(getByText('Salvar'));

    await waitFor(() => {
      expect(createTreatment).toHaveBeenCalledWith(
        expect.objectContaining({
          veterinario_id: null,
          prescrito_por: 'Tutor',
        })
      );
    });
  });

  it('calcula automaticamente a data de término quando não é uso contínuo', async () => {
    const { getByText, getByPlaceholderText, getAllByPlaceholderText } = await render(
      <AddTreatmentScreen />
    );

    await fireEvent.press(getByText('Não'));
    await fireEvent.changeText(getByPlaceholderText('Quantidade'), '5');

    const dateInputs = getAllByPlaceholderText('DD/MM/AAAA');
    await fireEvent.changeText(dateInputs[0], '01122026');

    expect(dateInputs[0].props.value).toBe('01/12/2026');
    expect(dateInputs[1].props.value).toBe('05/12/2026');
  });

  it('carrega dados iniciais e chama updateTreatment no modo de edição', async () => {
    mockParams = {
      petId: 'pet-1',
      petName: 'Nina',
      treatmentId: 't-99',
      initialData: JSON.stringify({
        rawTreatment: {
          id: 't-99',
          medicamento: 'Prednisolona',
          dose: '20 mg',
          frequencia_horas: 24,
          data_inicio: '2026-12-01',
          data_fim: null,
          prescrito_por: 'Veterinário',
          observacoes: 'Dar com comida',
        },
      }),
    };

    (updateTreatment as jest.Mock).mockResolvedValue({});
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});

    const { getByText, getByDisplayValue } = await render(<AddTreatmentScreen />);

    expect(getByText('Editar Medicamento')).toBeTruthy();
    expect(getByDisplayValue('Prednisolona')).toBeTruthy();
    expect(getByDisplayValue('20')).toBeTruthy();

    await fireEvent.press(getByText('Salvar'));

    await waitFor(() => {
      expect(updateTreatment).toHaveBeenCalledWith(
        't-99',
        expect.objectContaining({
          medicamento: 'Prednisolona',
          prescrito_por: 'Veterinário',
        })
      );
    });
  });
});