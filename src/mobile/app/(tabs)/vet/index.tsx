import { HomeHeader } from '@/components/home-header';
import { PatientCard } from '@/components/patient-card';
import { ErrorRetry } from '@/components/state/error-retry';
import { LoadingFullscreen } from '@/components/state/loading-fullscreen';
import { Colors, FontFamily } from '@/constants/theme';
import { UserContext } from '@/contexts/userContext';
import { useFocusedReload } from '@/hooks/use-focused-reload';
import { fetchVetHomeData, type VetPatientRow } from '@/lib/vetHomeData';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { AlertCircle, Search } from '@/lib/lucide';
import { useCallback, useContext, useMemo, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from '@/contexts/authContext';

export default function VetHomeScreen() {
  const router = useRouter();
  const { user } = useContext(UserContext);

  const {user: userNew} = useAuth();
  console.log(userNew);

  const [patients, setPatients] = useState<VetPatientRow[]>([]);
  const [vaccineReminderCount, setVaccineReminderCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const load = useCallback(
    async (options?: { showSpinner?: boolean }) => {
      if (!user?.id) {
        setPatients([]);
        setVaccineReminderCount(0);
        setLoading(false);
        setError(null);
        return;
      }
      const showSpinner = options?.showSpinner ?? true;
      if (showSpinner) setLoading(true);
      setError(null);
      try {
        const data = await fetchVetHomeData(user.id);
        setPatients(data.patients);
        setVaccineReminderCount(data.vaccineReminderCount);
      } catch {
        setPatients([]);
        setVaccineReminderCount(0);
        setError(
          "Não foi possível carregar os pacientes. Verifique se a API está em execução.",
        );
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

  const filteredPatients = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.species.toLowerCase().includes(q) ||
        p.breed.toLowerCase().includes(q) ||
        p.tutor.toLowerCase().includes(q),
    );
  }, [patients, search]);

  if (loading) {
    return (
      <LoadingFullscreen
        color={Colors.blueMedium}
        background="#f8fafc"
      />
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <ErrorRetry
          message={error}
          onRetry={() => load({ showSpinner: true })}
          variant="fullscreen"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.blueMedium}
            colors={[Colors.blueMedium]}
          />
        }
      >
        <HomeHeader />

        <LinearGradient
          colors={["#18c4ad", "#1b7df5"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.statsCard}
        >
          <Text style={styles.statsValue}>{patients.length}</Text>
          <Text style={styles.statsLabel}>Pacientes sob meus cuidados</Text>
        </LinearGradient>

        <View style={styles.sectionHeader}>
          <AlertCircle
            size={22}
            color={Colors.blueMedium}
            strokeWidth={2.5}
          />
          <Text style={styles.sectionTitle}>Alertas e Lembretes</Text>
        </View>

        <View style={styles.searchWrap}>
          <Search size={20} color="#9ca3af" />
          <TextInput
            placeholder="Buscar pacientes..."
            placeholderTextColor="#9ca3af"
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        <Text style={styles.patientsTitle}>Meus Pacientes</Text>

        {patients.length === 0 && (
          <View style={styles.emptyWrap}>
            <Text style={styles.emptyTitle}>
              Nenhum prontuário compartilhado
            </Text>
            <Text style={styles.emptySubtitle}>
              Quando tutores compartilharem pets com você, eles aparecerão aqui.
            </Text>
          </View>
        )}

        {patients.length > 0 && filteredPatients.length === 0 && (
          <Text style={styles.noMatch}>
            Nenhum paciente encontrado na busca.
          </Text>
        )}

        {patients.length > 0 &&
          filteredPatients.length > 0 &&
          filteredPatients.map((patient) => (
            <PatientCard
              key={patient.id}
              name={patient.name}
              species={patient.species}
              breed={patient.breed}
              age={patient.age}
              weight={patient.weight}
              tutor={patient.tutor}
              image={patient.photo}
              onPress={() =>
                router.push({
                  pathname: "/vet/patients/[petId]",
                  params: { petId: String(patient.id) },
                })
              }
            />
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#f8fafc",
  },
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
  statsCard: {
    borderRadius: 26,
    paddingVertical: 28,
    alignItems: "center",
    marginBottom: 24,
  },
  statsValue: {
    fontFamily: FontFamily.primary,
    fontSize: 50,
    fontWeight: "800",
    color: "#fff",
    lineHeight: 56,
  },
  statsLabel: {
    fontFamily: FontFamily.secondary,
    marginTop: 8,
    fontSize: 12,
    color: "#fff",
    fontWeight: "600",
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionTitle: {
    fontFamily: FontFamily.primary,
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
  },
  searchWrap: {
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 20,
  },
  searchInput: {
    fontFamily: FontFamily.body,
    flex: 1,
    fontSize: 16,
    color: "#111827",
  },
  patientsTitle: {
    fontFamily: FontFamily.primary,
    fontSize: 18,
    fontWeight: "800",
    color: "#111827",
    marginBottom: 14,
  },
  emptyWrap: {
    paddingVertical: 24,
    paddingHorizontal: 8,
  },
  emptyTitle: {
    fontFamily: FontFamily.secondary,
    fontSize: 18,
    fontWeight: "600",
    color: "#111827",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontFamily: FontFamily.body,
    fontSize: 15,
    color: "#6b7280",
    lineHeight: 22,
  },
  noMatch: {
    fontFamily: FontFamily.body,
    fontSize: 15,
    color: "#6b7280",
    marginBottom: 12,
  },
});
