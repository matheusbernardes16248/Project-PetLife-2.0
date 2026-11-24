import { HomeHeader } from "@/components/home-header";
import { PetHealthScreenHeader } from "@/components/pet-health-screen-header";
import { Button } from "@/components/ui/button";
import { Colors, FontFamily, Radius, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/contexts/authContext";
import {
  buscarVacinasClinicas,
  confirmarVacinaClinica,
  type VacinaClinica,
} from "@/lib/prontuarioApi";
import { getPet } from "@/lib/petApi";
import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const STATUS_LABEL: Record<string, string> = {
  AGENDADA: "Agendada",
  CONFIRMADA: "Confirmada",
  APLICADA: "Aplicada",
  EXPIRADA: "Expirada",
};

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const [year, month, day] = value.split("T")[0].split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

export default function VaccinesScreen() {
  const router = useRouter();
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const resolvedPetId = Array.isArray(petId) ? petId[0] : petId;
  const { user } = useAuth();
  const isVet = user?.role?.toLowerCase().includes("veterin") ?? false;
  const [petName, setPetName] = useState("");
  const [vaccines, setVaccines] = useState<VacinaClinica[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState(0);

  const load = useCallback(async () => {
    if (!resolvedPetId) {
      setLoading(false);
      setError("Não foi possível identificar o pet.");
      return;
    }
    setLoading(true);
    setError(null);
    setNow(Date.now());
    try {
      const [data, pet] = await Promise.all([
        buscarVacinasClinicas(resolvedPetId),
        getPet(resolvedPetId).catch(() => null),
      ]);
      setVaccines(
        [...data].sort((a, b) =>
          `${b.data_agendada ?? b.data_aplicacao}`.localeCompare(
            `${a.data_agendada ?? a.data_aplicacao}`,
          ),
        ),
      );
      setPetName(pet?.nome ?? "");
    } catch {
      setError("Não foi possível carregar as vacinas do pet.");
    } finally {
      setLoading(false);
    }
  }, [resolvedPetId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const confirmAppointment = async (vaccine: VacinaClinica) => {
    try {
      const updated = await confirmarVacinaClinica(vaccine.id);
      setVaccines((items) => items.map((item) => (item.id === updated.id ? updated : item)));
    } catch {
      Alert.alert("Erro", "Não foi possível confirmar a vacina.");
    }
  };

  const canEdit = (vaccine: VacinaClinica) => {
    const isAuthor =
      (vaccine.origem_registro === "TUTOR" && !isVet) ||
      (vaccine.origem_registro === "VETERINARIO" &&
        isVet &&
        vaccine.veterinario_id === user?.id);
    const createdAt = vaccine.criado_at ? new Date(vaccine.criado_at).getTime() : NaN;
    return (
      isAuthor &&
      vaccine.status === "APLICADA" &&
      Number.isFinite(createdAt) &&
      now >= createdAt &&
      now - createdAt < 24 * 60 * 60 * 1000
    );
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.homeHeader}>
          <HomeHeader />
        </View>
        <PetHealthScreenHeader
          title="Vacinas"
          petName={petName}
          icon="💉"
          onBack={() => router.back()}
          actionLabel="+ Nova vacina"
          onAction={() =>
            router.push({
              pathname: "/shared/pets/[petId]/vaccines/add-vaccines",
              params: { petId: resolvedPetId, petName },
            })
          }
        />
        <ScrollView contentContainerStyle={styles.content}>
          {loading ? (
            <ActivityIndicator size="large" color={Colors.orangeMedium} />
          ) : error ? (
            <Text style={styles.error}>{error}</Text>
          ) : vaccines.length === 0 ? (
            <Text style={styles.empty}>Nenhuma vacina cadastrada.</Text>
          ) : (
            vaccines.map((vaccine) => {
              const appointmentDate =
                vaccine.status && vaccine.status !== "APLICADA"
                  ? vaccine.data_agendada
                  : vaccine.data_aplicacao;
              return (
                <View key={vaccine.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.title}>{vaccine.tipo}</Text>
                    <Text
                      style={[
                        styles.status,
                        vaccine.status === "APLICADA" && styles.applied,
                        vaccine.status === "CONFIRMADA" && styles.confirmed,
                      ]}
                    >
                      {STATUS_LABEL[vaccine.status ?? "APLICADA"] ?? "Aplicada"}
                    </Text>
                  </View>
                  <Text style={styles.meta}>
                    {vaccine.status && vaccine.status !== "APLICADA"
                      ? `Agendada para ${formatDate(appointmentDate)}`
                      : `Aplicada em ${formatDate(appointmentDate)}`}
                  </Text>
                  <Text style={styles.meta}>
                    Próxima dose: {formatDate(vaccine.data_proxima_dose)}
                  </Text>
                  {!!vaccine.fabricante && (
                    <Text style={styles.meta}>Fabricante: {vaccine.fabricante}</Text>
                  )}
                  {!!vaccine.lote && <Text style={styles.meta}>Lote: {vaccine.lote}</Text>}
                  {!!vaccine.observacoes && (
                    <Text style={styles.notes}>{vaccine.observacoes}</Text>
                  )}
                  <View style={styles.actions}>
                    {isVet && vaccine.status === "AGENDADA" && (
                      <Button
                        title="Confirmar"
                        size="sm"
                        variant="successOutline"
                        fullWidth={false}
                        onPress={() => void confirmAppointment(vaccine)}
                      />
                    )}
                    {isVet && vaccine.status === "CONFIRMADA" && (
                      <Button
                        title="Aplicar"
                        size="sm"
                        fullWidth={false}
                        onPress={() =>
                          router.push({
                            pathname: "/shared/pets/[petId]/vaccines/add-vaccines",
                            params: {
                              petId: resolvedPetId,
                              petName,
                              vaccineId: vaccine.id,
                              mode: "apply",
                            },
                          })
                        }
                      />
                    )}
                    {canEdit(vaccine) && (
                      <Button
                        title="Editar"
                        size="sm"
                        variant="outline"
                        fullWidth={false}
                        onPress={() =>
                          router.push({
                            pathname: "/shared/pets/[petId]/vaccines/add-vaccines",
                            params: {
                              petId: resolvedPetId,
                              petName,
                              vaccineId: vaccine.id,
                            },
                          })
                        }
                      />
                    )}
                  </View>
                </View>
              );
            })
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  homeHeader: { marginHorizontal: Spacing.lg },
  content: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing.xxxl },
  card: {
    backgroundColor: "#fff",
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    gap: Spacing.sm,
  },
  cardHeader: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.sm },
  title: { flex: 1, color: "#111827", fontFamily: FontFamily.primary, fontSize: Typography.lg },
  status: {
    color: "#9A5B00",
    backgroundColor: "#FFF4D6",
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
  },
  applied: { color: "#047857", backgroundColor: "#E6F7F1" },
  confirmed: { color: "#155DFC", backgroundColor: "#EAF1FF" },
  meta: { color: Colors.textMuted, fontFamily: FontFamily.body, fontSize: Typography.sm },
  notes: { color: "#374151", fontFamily: FontFamily.body, lineHeight: 21 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, marginTop: Spacing.xs },
  empty: { textAlign: "center", color: Colors.textMuted, paddingVertical: Spacing.xxxl },
  error: { textAlign: "center", color: Colors.danger, paddingVertical: Spacing.xxxl },
});
