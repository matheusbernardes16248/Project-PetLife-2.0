import React, { useCallback, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { useLocalSearchParams, useRouter, Stack, useFocusEffect } from "expo-router";
import { EyeIcon } from "@/components/icons/index";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Pressable,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HomeHeader } from "@/components/home-header";
import { PetHealthScreenHeader } from "@/components/pet-health-screen-header";
import { Button } from "@/components/ui/button";
import {
  Colors,
  FontFamily,
  Radius,
  Spacing,
  Typography,
} from "@/constants/theme";
import {
  getDiaryByPet,
  getDiaryApiErrorMessage,
  type DiaryEntry,
} from "@/lib/petDiaryApi";
import { getPetById } from "@/lib/clinicalHistoryApi";

export default function PatientDiaryScreen() {
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const router = useRouter();

  const [petName, setPetName] = useState("Pet");
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);

  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        if (!petId) return;

        setLoading(true);

        try {
          const [petData, diaryData] = await Promise.all([
            getPetById(String(petId)),
            getDiaryByPet(String(petId)),
          ]);

          setPetName(petData?.nome ?? "Pet");

          const sorted = (diaryData || []).slice().sort((a, b) => {
            const ta = new Date(a.data_registro).getTime();
            const tb = new Date(b.data_registro).getTime();
            const va = Number.isNaN(ta) ? -Infinity : ta;
            const vb = Number.isNaN(tb) ? -Infinity : tb;
            if (vb !== va) return vb - va;
            return String(b.id).localeCompare(String(a.id));
          });

          setEntries(sorted);
        } catch (error) {
          console.error("Erro ao carregar diário:", error);
          Alert.alert(
            "Erro",
            getDiaryApiErrorMessage(
              error,
              "Não foi possível carregar o diário.",
            ),
          );
        } finally {
          setLoading(false);
        }
      }

      loadData();
    }, [petId]),
  );

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safeArea} edges={["top"]}>
        <View style={styles.homeHeaderWrapper}>
          <HomeHeader />
        </View>

        <View style={styles.container}>
          <PetHealthScreenHeader
            title="Diário do Paciente"
            petName={petName}
            icon="📖"
            onBack={() => router.back()}
          />

          {loading ? (
            <ActivityIndicator
              size="large"
              color={Colors.blueMedium}
              style={{ marginTop: Spacing.xxl }}
            />
          ) : (
            <ScrollView
              contentContainerStyle={styles.content}
              showsVerticalScrollIndicator={false}
            >
              {entries.length === 0 ? (
                <Text style={styles.emptyText}>
                  Nenhum registro no diário ainda.
                </Text>
              ) : (
                entries.map((entry) => {
                  const authorLabel = getAuthorLabel(entry.perfil_autor);

                  return (
                    <View key={entry.id} style={styles.card}>
                      <View style={styles.cardHeader}>
                        <Text style={styles.date}>
                          {formatDate(entry.data_registro)}
                        </Text>
                        <Badge label={authorLabel} variant="blue" />
                      </View>

                      {entry.tags && entry.tags.length > 0 && (
                        <View style={styles.tagsRow}>
                          {entry.tags.map((tag) => (
                            <View key={tag} style={styles.tagPill}>
                              <Text style={styles.tagPillText}>{tag}</Text>
                            </View>
                          ))}
                        </View>
                      )}

                      <Text style={styles.description}>{entry.Registro}</Text>

                      {!!entry.suspeita && (
                        <View style={styles.suspeitaContainer}>
                          <Text style={styles.suspeitaLabel}>
                            Suspeita/Observação:
                          </Text>
                          <Text style={styles.suspeitaText}>
                            {entry.suspeita}
                          </Text>
                        </View>
                      )}

                      <View style={styles.actionsRow}>
                        <Pressable
                          onPress={() => setSelectedEntry(entry)}
                          style={styles.actionBtn}
                          accessibilityRole="button"
                          accessibilityLabel="Ver detalhes do registro"
                        >
                          <EyeIcon size={18} color={Colors.textMuted} />
                        </Pressable>
                      </View>
                    </View>
                  );
                })
              )}
            </ScrollView>
          )}
        </View>
      </SafeAreaView>

      <Modal
        visible={!!selectedEntry}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedEntry(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {selectedEntry && (
              <>
                <Text style={styles.modalTitle}>Detalhes do registro</Text>

                <Text style={styles.modalLabel}>Data</Text>
                <Text style={styles.modalValue}>
                  {formatDate(selectedEntry.data_registro)}
                </Text>

                <Text style={styles.modalLabel}>Autor</Text>
                <Text style={styles.modalValue}>
                  {getAuthorLabel(selectedEntry.perfil_autor)}
                </Text>

                {selectedEntry.tags && selectedEntry.tags.length > 0 && (
                  <>
                    <Text style={styles.modalLabel}>Tags</Text>
                    <Text style={styles.modalValue}>
                      {selectedEntry.tags.join(", ")}
                    </Text>
                  </>
                )}

                <Text style={styles.modalLabel}>Descrição</Text>
                <Text style={styles.modalValue}>{selectedEntry.Registro}</Text>

                {!!selectedEntry.suspeita && (
                  <>
                    <Text style={styles.modalLabel}>Suspeita/Observação</Text>
                    <Text style={styles.modalValue}>
                      {selectedEntry.suspeita}
                    </Text>
                  </>
                )}

                <View style={styles.modalActions}>
                  <Button
                    title="Fechar"
                    onPress={() => setSelectedEntry(null)}
                    variant="outline"
                    size="sm"
                  />
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

function getAuthorLabel(perfilAutor: DiaryEntry["perfil_autor"]) {
  if (perfilAutor === "veterinario") return "Veterinário";
  return "Tutor";
}

function formatDate(dateStr: string) {
  if (!dateStr) return "";

  const date = new Date(dateStr);

  if (Number.isNaN(date.getTime())) return dateStr;

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#fff",
  },

  homeHeaderWrapper: {
    marginHorizontal: Spacing.lg,
  },

  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  content: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },

  emptyText: {
    fontFamily: FontFamily.secondary,
    color: Colors.textMuted,
    fontSize: Typography.sm,
  },

  card: {
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.md,
    marginTop: Spacing.xs,
    marginBottom: Spacing.sm,
  },

  date: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs + 1,
    color: Colors.textMuted,
  },

  description: {
    fontFamily: FontFamily.secondary,
    color: Colors.light.text,
    fontSize: Typography.sm,
    marginTop: Spacing.sm,
    lineHeight: 20,
  },

  tagsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.xs,
    marginTop: Spacing.sm,
    marginBottom: Spacing.sm,
  },

  tagPill: {
    backgroundColor: "#EAF1FF",
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
  },

  tagPillText: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
    color: Colors.blueMedium,
  },

  actionsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "flex-end",
    gap: Spacing.lg,
    marginTop: Spacing.lg,
  },

  actionBtn: {
    padding: Spacing.xs,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    padding: Spacing.xl,
  },

  modalCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
  },

  modalTitle: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.lg,
    color: Colors.light.text,
    marginBottom: Spacing.lg,
  },

  modalLabel: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.xs + 1,
    color: Colors.textMuted,
    marginTop: Spacing.sm,
  },

  modalValue: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.light.text,
    marginTop: Spacing.xs,
  },

  modalActions: {
    marginTop: Spacing.xl,
  },

  suspeitaContainer: {
    marginTop: Spacing.sm,
    padding: Spacing.md,
    backgroundColor: "#F8FAFC",
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
  },

  suspeitaLabel: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
    color: Colors.textMuted,
    marginBottom: Spacing.xs,
  },

  suspeitaText: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: "#374151",
  },
});
