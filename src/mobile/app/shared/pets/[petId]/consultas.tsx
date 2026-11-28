import { HomeHeader } from "@/components/home-header";
import { PetHealthScreenHeader } from "@/components/pet-health-screen-header";
import { Button } from "@/components/ui/button";
import { Colors, FontFamily, Radius, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/contexts/authContext";
import {
  atualizarStatusConsulta,
  buscarConsultasClinicas,
  excluirConsultaClinica,
  type ConsultaClinica,
} from "@/lib/prontuarioApi";
import { getPet } from "@/lib/petApi";
import { useFocusEffect, useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const STATUS_LABEL: Record<ConsultaClinica["status"], string> = {
  SOLICITADA: "Solicitada",
  CONFIRMADA: "Confirmada",
  CANCELADA: "Cancelada",
  REALIZADA: "Realizada",
  NAO_COMPARECEU: "Não compareceu",
};

function formatDate(value?: string | null): string {
  if (!value) return "—";
  const [year, month, day] = value.split("T")[0].split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

function formatMoney(value?: number | null): string {
  if (value == null) return "—";
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function Detail({ label, value }: { label: string; value?: string | number | null }) {
  if (value == null || String(value).trim() === "") return null;
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{String(value)}</Text>
    </View>
  );
}

export default function ConsultasScreen() {
  const router = useRouter();
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const resolvedPetId = Array.isArray(petId) ? petId[0] : petId;
  const { user } = useAuth();
  const isVet = user?.role?.toLowerCase().includes("veterin") ?? false;
  const [petName, setPetName] = useState("");
  const [consultas, setConsultas] = useState<ConsultaClinica[]>([]);
  const [selected, setSelected] = useState<ConsultaClinica | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!resolvedPetId) {
      setLoading(false);
      setError("Não foi possível identificar o pet.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const [data, pet] = await Promise.all([
        buscarConsultasClinicas(resolvedPetId),
        getPet(resolvedPetId).catch(() => null),
      ]);
      setConsultas(
        [...data].sort((a, b) =>
          `${b.data} ${b.hora ?? ""}`.localeCompare(`${a.data} ${a.hora ?? ""}`),
        ),
      );
      setPetName(pet?.nome ?? "");
    } catch {
      setError("Não foi possível carregar as consultas do pet.");
    } finally {
      setLoading(false);
    }
  }, [resolvedPetId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const changeStatus = async (
    consulta: ConsultaClinica,
    status: "CONFIRMADA" | "CANCELADA",
  ) => {
    if (!user?.id) return;
    try {
      const updated = await atualizarStatusConsulta(consulta.id, user.id, status);
      setConsultas((items) =>
        items.map((item) => (item.id === updated.id ? updated : item)),
      );
    } catch {
      Alert.alert("Erro", "Não foi possível atualizar a consulta. Tente novamente.");
    }
  };

  const handleDelete = (consulta: ConsultaClinica) => {
    if (!user?.id) return;
    Alert.alert("Excluir consulta", "Deseja excluir esta consulta?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await excluirConsultaClinica(consulta.id, user.id);
            setConsultas((items) => items.filter((item) => item.id !== consulta.id));
          } catch {
            Alert.alert("Erro", "Não foi possível excluir a consulta.");
          }
        },
      },
    ]);
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.homeHeader}>
          <HomeHeader />
        </View>
        <PetHealthScreenHeader
          title="Consultas"
          petName={petName}
          icon="🩺"
          onBack={() => router.back()}
          actionLabel={isVet ? "+ Nova consulta" : undefined}
          onAction={
            isVet
              ? () =>
                  router.push({
                    pathname: "/shared/pets/[petId]/add-consulta",
                    params: { petId: resolvedPetId, petName },
                  })
              : undefined
          }
        />
        <ScrollView contentContainerStyle={styles.content}>
          {loading ? (
            <ActivityIndicator size="large" color={Colors.orangeMedium} />
          ) : error ? (
            <Text style={styles.error}>{error}</Text>
          ) : consultas.length === 0 ? (
            <Text style={styles.empty}>Nenhuma consulta cadastrada.</Text>
          ) : (
            consultas.map((consulta) => (
              <View key={consulta.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.cardTitle}>{consulta.tipo_atendimento}</Text>
                  {(isVet ||
                    consulta.status === "SOLICITADA" ||
                    consulta.status === "CONFIRMADA") && (
                    <Text
                      style={[
                        styles.status,
                        consulta.status === "CONFIRMADA" && styles.confirmed,
                        consulta.status === "REALIZADA" && styles.completed,
                        consulta.status === "CANCELADA" && styles.cancelled,
                      ]}
                    >
                      {STATUS_LABEL[consulta.status]}
                    </Text>
                  )}
                </View>
                {!!consulta.clinica && (
                  <Text style={styles.clinic}>{consulta.clinica}</Text>
                )}
                <Text style={styles.meta}>
                  {formatDate(consulta.data)}
                  {consulta.hora ? ` • ${consulta.hora}` : ""}
                </Text>
                <Text style={styles.meta}>Valor: {formatMoney(consulta.valor)}</Text>
                {!!consulta.motivo && (
                  <Text style={styles.reason} numberOfLines={3}>
                    {consulta.motivo}
                  </Text>
                )}
                <View style={styles.actions}>
                  {isVet && consulta.status === "SOLICITADA" && (
                    <>
                      <Button
                        title="Aceitar"
                        size="sm"
                        variant="successOutline"
                        fullWidth={false}
                        onPress={() => void changeStatus(consulta, "CONFIRMADA")}
                      />
                      <Button
                        title="Recusar"
                        size="sm"
                        variant="destructive"
                        fullWidth={false}
                        onPress={() => void changeStatus(consulta, "CANCELADA")}
                      />
                    </>
                  )}
                  {isVet && consulta.status === "CONFIRMADA" && (
                    <Button
                      title="Iniciar atendimento"
                      size="sm"
                      fullWidth={false}
                      onPress={() =>
                        router.push({
                          pathname: "/shared/pets/[petId]/add-consulta",
                          params: {
                            petId: resolvedPetId,
                            petName,
                            consultaId: consulta.id,
                          },
                        })
                      }
                    />
                  )}
                  <Button
                    title="Ver detalhes"
                    size="sm"
                    variant="outline"
                    fullWidth={false}
                    onPress={() => setSelected(consulta)}
                  />
                  {isVet &&
                    consulta.status !== "SOLICITADA" &&
                    consulta.status !== "REALIZADA" && (
                      <Button
                        title="Excluir"
                        size="sm"
                        variant="ghost"
                        fullWidth={false}
                        textStyle={{ color: Colors.danger }}
                        onPress={() => handleDelete(consulta)}
                      />
                    )}
                </View>
              </View>
            ))
          )}
        </ScrollView>
      </SafeAreaView>

      <Modal
        visible={selected !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView>
              <Text style={styles.modalTitle}>Detalhes da consulta</Text>
              {selected ? (
                <>
                  <Detail label="Atendimento" value={selected.tipo_atendimento} />
                  <Detail label="Data" value={formatDate(selected.data)} />
                  <Detail label="Horário" value={selected.hora} />
                  <Detail label="Clínica" value={selected.clinica} />
                  <Detail label="Status" value={STATUS_LABEL[selected.status]} />
                  <Detail label="Motivo" value={selected.motivo} />
                  <Detail label="Descrição clínica" value={selected.descricao_clinica} />
                  <Detail label="Diagnóstico" value={selected.diagnostico} />
                  <Detail label="Conduta" value={selected.conduta} />
                  <Detail label="Peso (kg)" value={selected.peso_kg} />
                  <Detail label="Temperatura (°C)" value={selected.temperatura_c} />
                  <Detail label="Retorno previsto" value={formatDate(selected.retorno_previsto)} />
                  <Detail label="Observações" value={selected.observacoes} />
                  <Detail label="Valor" value={formatMoney(selected.valor)} />
                </>
              ) : null}
              <Button
                title="Fechar"
                variant="outline"
                onPress={() => setSelected(null)}
                style={styles.closeButton}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: Spacing.sm,
  },
  cardHeader: { flexDirection: "row", alignItems: "flex-start", gap: Spacing.sm },
  cardTitle: {
    flex: 1,
    color: "#111827",
    fontFamily: FontFamily.primary,
    fontSize: Typography.lg,
  },
  status: {
    color: "#9A5B00",
    backgroundColor: "#FFF4D6",
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
  },
  confirmed: { color: "#155DFC", backgroundColor: "#EAF1FF" },
  completed: { color: "#047857", backgroundColor: "#E6F7F1" },
  cancelled: { color: "#B42318", backgroundColor: "#FEECEB" },
  clinic: { color: "#374151", fontFamily: FontFamily.secondary },
  meta: { color: Colors.textMuted, fontFamily: FontFamily.body, fontSize: Typography.sm },
  reason: { color: "#374151", fontFamily: FontFamily.body, lineHeight: 21 },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, marginTop: Spacing.xs },
  empty: { textAlign: "center", color: Colors.textMuted, paddingVertical: Spacing.xxxl },
  error: { textAlign: "center", color: Colors.danger, paddingVertical: Spacing.xxxl },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.4)",
    padding: Spacing.lg,
  },
  modalCard: {
    maxHeight: "85%",
    backgroundColor: "#fff",
    borderRadius: Radius.xl,
    padding: Spacing.xl,
  },
  modalTitle: {
    color: "#111827",
    fontFamily: FontFamily.primary,
    fontSize: Typography.xl,
    marginBottom: Spacing.md,
  },
  detailRow: { paddingVertical: Spacing.sm, borderBottomWidth: 1, borderBottomColor: "#F1F5F9" },
  detailLabel: { color: Colors.textMuted, fontFamily: FontFamily.secondary, fontSize: Typography.xs },
  detailValue: { color: "#1F2937", fontFamily: FontFamily.body, marginTop: 2 },
  closeButton: { marginTop: Spacing.lg },
});
