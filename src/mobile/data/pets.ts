import type { ImageSourcePropType } from 'react-native';

export type MyPetItem = {
  id: string;
  name: string;
  breedAge: string;
  weightLabel: string;
  image: ImageSourcePropType;
};

export type PetProfile = MyPetItem & {
  species: string;
  breed: string;
  ageLabel: string;
  microchip: string;
  vetName: string;
  vaccineCount: number;
  medicineCount: number;
  healthNote: string;
  routineNote: string;
  nextVaccineLine: string;
  medicationLine: string;
  /** Preenchido a partir do JSON Server (ex.: tela do veterinário). */
  vaccineList?: ReadonlyArray<{
    name: string;
    date: string;
    nextDose?: string;
  }>;
  /** Vacinas com alerta de reforço para este pet. */
  vaccineReminderCount?: number;
  /** Quantidade de registros no diário (JSON Server). */
  diaryEntryCount?: number;
};
