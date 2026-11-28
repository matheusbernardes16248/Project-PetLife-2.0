import { DEGRADE_HEADER_VET, PERFIL_TUTOR } from '@/constants/coresDoPerfil';
import { useAuth } from '@/contexts/authContext';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ChevronLeft } from '@/lib/lucide';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type HeroAction = Readonly<{
  id: string;
  icon: React.ReactNode;
  onPress: () => void;
  accessibilityLabel: string;
}>;

type PetProfileHeroProps = Readonly<{
  petImage: any;
  petName: string;
  petBreedAge: string;
  petWeight: string;
  microchip: string;
  onBack: () => void;
  rightActions?: HeroAction[];
  variant?: 'tutor' | 'vet';
}>;

export function PetProfileHero({
  petImage,
  petName,
  petBreedAge,
  petWeight,
  microchip,
  onBack,
  rightActions = [],
  variant = 'tutor',
}: PetProfileHeroProps) {
  const { user } = useAuth();
  const rawRole =
    (user as { perfil?: string; role?: string; tipo?: string } | null)?.perfil ??
    user?.role ??
    (user as { tipo?: string } | null)?.tipo ??
    "";
  const perfil = String(rawRole)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  const isVet = variant === "vet" || perfil.includes("vet");

  return (
    <LinearGradient
      colors={isVet ? DEGRADE_HEADER_VET : [...PERFIL_TUTOR.degrade]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.hero}
    >
      <View style={styles.heroToolbar}>
        <Pressable
          style={styles.heroIconBtn}
          onPress={onBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
        >
          <ChevronLeft size={28} color="#fff" strokeWidth={2.5} />
        </Pressable>
        {rightActions.length > 0 ? (
          <View style={styles.heroToolbarRight}>
            {rightActions.map((action) => (
              <Pressable
                key={action.id}
                style={styles.heroIconBtn}
                onPress={action.onPress}
                hitSlop={12}
                accessibilityRole="button"
                accessibilityLabel={action.accessibilityLabel}
              >
                {action.icon}
              </Pressable>
            ))}
          </View>
        ) : (
          <View />
        )}
      </View>

      <View style={styles.heroBody}>
        <Image source={petImage} style={styles.heroPhoto} contentFit="cover" />
        <View style={styles.heroInfo}>
          <Text style={styles.heroName}>{petName}</Text>
          <Text style={styles.heroSub}>{petBreedAge}</Text>
          <Text style={styles.heroDetail}>{petWeight}</Text>
          <Text style={styles.heroDetail}>Microchip: {microchip}</Text>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  hero: {
    borderRadius: 24,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  heroToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  heroToolbarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  heroIconBtn: {
    padding: 6,
  },
  heroBody: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'center',
  },
  heroPhoto: {
    width: 100,
    height: 100,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  heroInfo: {
    flex: 1,
    gap: 4,
  },
  heroName: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
  },
  heroSub: {
    color: 'rgba(255,255,255,0.95)',
    fontSize: 14,
    fontWeight: '600',
  },
  heroDetail: {
    color: 'rgba(255,255,255,0.92)',
    fontSize: 13,
    lineHeight: 18,
  },
});
