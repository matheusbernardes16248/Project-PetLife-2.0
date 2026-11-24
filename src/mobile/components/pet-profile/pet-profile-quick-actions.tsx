import {
  PetQuickActions,
  type PetQuickActionItem,
} from '@/components/pet-profile/pet-quick-actions';
import { Colors } from '@/constants/theme';
import { BookOpen, FileText, Pill, Stethoscope, Syringe } from '@/lib/lucide';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

type PetProfileQuickActionsVariant = 'tutor' | 'vet';

type PetProfileQuickActionsProps = Readonly<{
  petId: string;
  variant: PetProfileQuickActionsVariant;
}>;

export function PetProfileQuickActions({
  petId,
  variant,
}: PetProfileQuickActionsProps) {
  const router = useRouter();

  const diaryPathname =
    variant === 'vet'
      ? '/vet/patients/[petId]/diary/patient-diary'
      : '/shared/pets/[petId]/pet-diary/pet-diary';

  const items: PetQuickActionItem[] = useMemo(
    () => [
      {
        id: 'vaccines',
        label: 'Vacinas',
        icon: (
          <View style={styles.vaccinesIconBadge}>
            <Syringe size={20} color={Colors.white} strokeWidth={2} />
          </View>
        ),
        badgeColor: 'blue',
        onPress: () =>
          router.push({
            pathname: '/shared/pets/[petId]/vaccines/vaccines',
            params: { petId },
          }),
      },
      {
        id: 'consultas',
        label: 'Consultas',
        icon: (
          <View style={styles.consultasIconBadge}>
            <Stethoscope size={20} color={Colors.white} strokeWidth={2} />
          </View>
        ),
        onPress: () =>
          router.push({
            pathname: '/shared/pets/[petId]/consultas',
            params: { petId },
          }),
      },
      {
        id: 'documents',
        label: 'Documentos',
        icon: (
          <View style={styles.documentsIconBadge}>
            <FileText size={20} color={Colors.white} strokeWidth={2} />
          </View>
        ),
        onPress: () =>
          router.push({
            pathname: '/shared/pets/[petId]/documents',
            params: { petId },
          }),
      },
      {
        id: 'medicines',
        label: 'Remédios',
        icon: (
          <View style={styles.medicinesIconBadge}>
            <Pill size={20} color={Colors.white} strokeWidth={2} />
          </View>
        ),
        badgeColor: 'pink',
        onPress: () =>
          router.push({
            pathname: '/shared/pets/[petId]/treatments/treatments',
            params: { petId },
          }),
      },
      {
        id: 'diary',
        label: 'Diário',
        icon: (
          <View style={styles.diaryIconBadge}>
            <BookOpen size={20} color={Colors.white} strokeWidth={2} />
          </View>
        ),
        onPress: () =>
          router.push({
            pathname: diaryPathname,
            params: { petId },
          }),
      },
    ],
    [diaryPathname, petId, router],
  );

  return <PetQuickActions items={items} />;
}

const styles = StyleSheet.create({
  vaccinesIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: Colors.blueMedium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  medicinesIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: Colors.pinkMedium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  consultasIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: Colors.orangeMedium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  documentsIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: Colors.greenMedium,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diaryIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: Colors.purpleMedium,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
