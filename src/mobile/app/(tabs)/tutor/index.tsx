import { MyPetsSection } from '@/components/my-pets-section';
import { HomeHeader } from '@/components/home-header';
import { ErrorRetry } from '@/components/state/error-retry';
import { Colors, FontFamily } from '@/constants/theme';
import { useAuth } from '@/contexts/authContext';
import { useFocusedReload } from '@/hooks/use-focused-reload';
import {
  fetchTutorHomeData,
  type FeaturedPetHome,
  type HomeAlert,
  type HomeVetUpdate,
} from '@/lib/tutorHomeData';
import type { MyPetItem } from '@/data/pets';
import { LinearGradient } from 'expo-linear-gradient';
import { Image } from 'expo-image';
import { useRouter } from "expo-router";
import {
  AlertCircle,
  ChevronRight,
  FileText,
  Plus,
} from '@/lib/lucide';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TutorHomeScreen() {
  const router = useRouter();
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [featuredPet, setFeaturedPet] = useState<FeaturedPetHome | null>(null);
  const [alerts, setAlerts] = useState<HomeAlert[]>([]);
  const [vetUpdates, setVetUpdates] = useState<HomeVetUpdate[]>([]);
  const [myPets, setMyPets] = useState<MyPetItem[]>([]);

  const load = useCallback(
    async (options?: { showSpinner?: boolean }) => {
      if (!user?.id) {
        setLoading(false);
        setFeaturedPet(null);
        setAlerts([]);
        setVetUpdates([]);
        setMyPets([]);
        return;
      }
      const showSpinner = options?.showSpinner ?? true;
      if (showSpinner) setLoading(true);
      setError(null);
      try {
        const data = await fetchTutorHomeData(user.id);
        setFeaturedPet(data.featured);
        setAlerts(data.alerts);
        setVetUpdates(data.vetUpdates);
        setMyPets(data.pets);
      } catch {
        setError(
          "Não foi possível carregar os dados. Verifique se a API está em execução.",
        );
        setFeaturedPet(null);
        setAlerts([]);
        setVetUpdates([]);
        setMyPets([]);
      } finally {
        if (showSpinner) setLoading(false);
      }
    },
    [user?.id],
  );

  useFocusedReload(load, user?.id);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await load({ showSpinner: false });
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.orangeMedium}
            colors={[Colors.orangeMedium]}
          />
        }
      >
        <HomeHeader />

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={Colors.orangeMedium} />
          </View>
        ) : null}

        {error ? (
          <ErrorRetry
            message={error}
            onRetry={() => load({ showSpinner: true })}
            variant="inline"
          />
        ) : null}

        {!loading && !error && featuredPet ? (
          <Pressable
            onPress={() => router.push(`/tutor/pets/${featuredPet.id}`)}
            accessibilityRole="button"
            accessibilityLabel={`Abrir perfil de ${featuredPet.name}`}
          >
            <LinearGradient
              colors={[
                Colors.orangeMedium,
                Colors.pinkMedium,
                Colors.blueMedium,
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.petCard}
            >
              <Image
                source={featuredPet.image}
                style={styles.petPhoto}
                contentFit="cover"
              />
              <View style={styles.petInfo}>
                <View style={styles.petNameRow}>
                  <Text style={styles.petName}>{featuredPet.name}</Text>
                  <View style={styles.petChip}>
                    <Text style={styles.petChipText}>Pet do Dia</Text>
                  </View>
                </View>
                <Text style={styles.petLine}>{featuredPet.breedAge}</Text>
                <Text style={styles.petLine}>{featuredPet.weightLabel}</Text>
                <Text style={styles.petLine}>
                  {featuredPet.nextVaccineLine}
                </Text>
                <Text style={styles.petLine}>{featuredPet.medicationLine}</Text>
              </View>
            </LinearGradient>
          </Pressable>
        ) : null}

        {!loading && !error && !featuredPet ? (
          <Pressable
            onPress={() => router.push('/tutor/pets/add-pet')}
            accessibilityRole="button"
            accessibilityLabel="Adicionar primeiro pet"
          >
            <LinearGradient
              colors={[
                Colors.orangeMedium,
                Colors.pinkMedium,
                Colors.blueMedium,
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.petCard}
            >
              <View style={styles.emptyPetCardIcon}>
                <Plus size={40} color="#fff" strokeWidth={2.5} />
              </View>
              <View style={styles.petInfo}>
                <Text style={styles.petName}>Adicionar primeiro pet</Text>
                <Text style={styles.petLine}>
                  Toque para cadastrar e ver o resumo aqui.
                </Text>
              </View>
            </LinearGradient>
          </Pressable>
        ) : null}

        <View style={styles.sectionHeader}>
          <AlertCircle
            size={22}
            color={Colors.orangeMedium}
            strokeWidth={2.5}
          />
          <Text style={styles.sectionTitle}>Alertas e Lembretes</Text>
        </View>

        {alerts.length === 0 && !loading && !error ? (
          <Text style={styles.subtle}>Nenhum alerta no momento.</Text>
        ) : null}

        {alerts.map((item) => (
          <Pressable
            key={item.id}
            style={[
              styles.alertCard,
              item.accent === "blue"
                ? styles.alertBorderBlue
                : styles.alertBorderPink,
            ]}
          >
            <View style={styles.alertTextCol}>
              <Text style={styles.alertPet}>{item.pet}</Text>
              <Text style={styles.alertMessage}>{item.message}</Text>
            </View>
            <ChevronRight size={22} color="#9ca3af" />
          </Pressable>
        ))}

        <Text style={styles.vetSectionTitle}>Atualizações do Veterinário</Text>

        {vetUpdates.length === 0 && !loading && !error ? (
          <Text style={styles.subtle}>Nenhuma atualização recente.</Text>
        ) : null}

        {vetUpdates.map((item) => (
          <Pressable key={item.id} style={styles.vetCard}>
            <View style={styles.vetIconCircle}>
              <FileText size={22} color={Colors.blueMedium} strokeWidth={2} />
            </View>
            <View style={styles.vetTextCol}>
              <Text style={styles.vetPet}>{item.pet}</Text>
              <Text style={styles.vetDescription}>{item.description}</Text>
              <Text style={styles.vetDate}>{item.date}</Text>
            </View>
            <ChevronRight size={22} color="#9ca3af" />
          </Pressable>
        ))}

        <MyPetsSection
          pets={myPets}
          onNewPet={() => router.push("/tutor/pets/add-pet")}
          onPressPet={(pet) =>
            router.push({
              pathname: "/tutor/pets/[petId]",
              params: { petId: String(pet.id) },
            })
          }
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#fff",
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  centered: {
    paddingVertical: 16,
    alignItems: "center",
  },
  emptyPetCardIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtle: {
    fontFamily: FontFamily.body,
    color: "#9ca3af",
    marginBottom: 12,
    fontSize: 14,
  },
  petCard: {
    flexDirection: "row",
    borderRadius: 24,
    padding: 16,
    gap: 14,
    marginBottom: 28,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  petPhoto: {
    width: 100,
    height: 100,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  petInfo: {
    flex: 1,
    justifyContent: "center",
    gap: 4,
  },
  petNameRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 4,
  },
  petName: {
    fontFamily: FontFamily.primary,
    fontSize: 24,
    fontWeight: "800",
    color: "#fff",
  },
  petChip: {
    backgroundColor: "rgba(251, 100, 183, 0.45)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  petChipText: {
    fontFamily: FontFamily.secondary,
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  petLine: {
    fontFamily: FontFamily.body,
    color: "rgba(255,255,255,0.95)",
    fontSize: 13,
    lineHeight: 18,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 14,
  },
  sectionTitle: {
    fontFamily: FontFamily.secondary,
    fontSize: 17,
    fontWeight: "600",
    color: "#111",
  },
  alertCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#e8eef5",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderLeftWidth: 5,
  },
  alertBorderBlue: {
    borderLeftColor: Colors.blueMedium,
  },
  alertBorderPink: {
    borderLeftColor: Colors.pinkMedium,
  },
  alertTextCol: {
    flex: 1,
    marginRight: 8,
  },
  alertPet: {
    fontFamily: FontFamily.body,
    fontSize: 13,
    color: "#6b7280",
    marginBottom: 4,
  },
  alertMessage: {
    fontFamily: FontFamily.secondary,
    fontSize: 15,
    fontWeight: "600",
    color: "#111",
    lineHeight: 20,
  },
  vetSectionTitle: {
    fontFamily: FontFamily.secondary,
    fontSize: 17,
    fontWeight: "600",
    color: "#111",
    marginTop: 20,
    marginBottom: 14,
  },
  vetCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(81, 162, 255, 0.45)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  vetIconCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(81, 162, 255, 0.15)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  vetTextCol: {
    flex: 1,
    marginRight: 8,
  },
  vetPet: {
    fontFamily: FontFamily.secondary,
    fontSize: 14,
    fontWeight: "600",
    color: "#111",
    marginBottom: 4,
  },
  vetDescription: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: "#374151",
    lineHeight: 20,
    marginBottom: 4,
  },
  vetDate: {
    fontFamily: FontFamily.body,
    fontSize: 12,
    color: "#9ca3af",
  },
});
