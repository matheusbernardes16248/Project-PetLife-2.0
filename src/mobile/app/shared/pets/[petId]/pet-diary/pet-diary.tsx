import React, { useCallback, useState } from "react";
import { useLocalSearchParams, useRouter, Stack, useFocusEffect } from "expo-router";
import { ArrowLeft, Plus, BookOpen } from "@/lib/lucide";
import { EyeIcon, PencilIcon, TrashIcon } from "@/components/icons/index";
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
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import { HomeHeader } from "@/components/home-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Colors,
  FontFamily,
  Radius,
  Spacing,
  Typography,
} from "@/constants/theme";
import {
  getDiaryByPet,
  deleteDiaryEntry,
  getDiaryApiErrorMessage,
  type DiaryEntry,
} from "@/lib/petDiaryApi";
import { getPetById } from "@/lib/clinicalHistoryApi";

export default function PetDiary() {
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const router = useRouter();

  const [petName, setPetName] = useState("Pet");
  const [entries, setEntries] = useState<DiaryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEntry, setSelectedEntry] = useState<DiaryEntry | null>(null);

  const handleDelete = (entry: DiaryEntry) => {
    Alert.alert(
      "Excluir registro",
      "Deseja realmente excluir este registro do diário?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDiaryEntry(String(entry.id));
              setEntries((prev) => prev.filter((item) => item.id !== entry.id));
              Alert.alert("Sucesso", "Registro excluído com sucesso.");
            } catch (error) {
              console.error("Erro ao excluir registro:", error);
              Alert.alert(
                "Erro",
                getDiaryApiErrorMessage(
                  error,
                  "Não foi possível excluir o registro.",
                ),
              );
            }
          },
        },
      ],
    );
  };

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
          <LinearGradient
            colors={[Colors.orangeMedium, Colors.pinkMedium, Colors.blueMedium]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.header}
          >
            <View style={styles.headerTopRow}>
              <Button
                title=""
                onPress={() => router.back()}
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft size={18} color={Colors.white} />}
                fullWidth={false}
              />

              <Button
                title="Adicionar"
                onPress={() =>
                  router.push({
                    pathname: "/shared/pets/[petId]/pet-diary/add-diary",
                    params: { petId: String(petId) },
                  })
                }
                variant="whiteOutline"
                size="sm"
                leftIcon={<Plus size={16} color={Colors.orangeMedium} />}
                fullWidth={false}
              />
            </View>

            <View style={styles.titleRow}>
              <BookOpen size={22} color={Colors.white} />
              <Text style={styles.title}>Diário do Pet</Text>
            </View>

            <Text style={styles.subtitle}>{petName}</Text>
          </LinearGradient>

          {loading ? (
            <ActivityIndicator
              size="large"
              color={Colors.orangeMedium}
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
                  const canEditOrDelete = entry.perfil_autor !== "veterinario";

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
                        {canEditOrDelete && (
                          <>
                            <Pressable
                              onPress={() =>
                                router.push({
                                  pathname:
                                    "/shared/pets/[petId]/pet-diary/add-diary",
                                  params: {
                                    petId: String(petId),
                                    entryId: String(entry.id),
                                    mode: "edit",
                                  },
                                })
                              }
                              style={styles.actionBtn}
                              accessibilityRole="button"
                              accessibilityLabel="Editar registro"
                            >
                              <PencilIcon size={18} color={Colors.info} />
                            </Pressable>
                            <Pressable
                              onPress={() => handleDelete(entry)}
                              style={styles.actionBtn}
                              accessibilityRole="button"
                              accessibilityLabel="Excluir registro"
                            >
                              <TrashIcon size={18} color={Colors.danger} />
                            </Pressable>
                          </>
                        )}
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
    backgroundColor: Colors.light.background,
  },

  homeHeaderWrapper: {
    marginHorizontal: Spacing.lg,
  },

  container: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },

  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
    paddingBottom: Spacing.xl,
  },

  headerTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },

  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
  },

  title: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.xxl,
    color: Colors.white,
  },

  subtitle: {
    fontFamily: FontFamily.secondary,
    marginTop: Spacing.xs,
    marginLeft: 38,
    fontSize: Typography.sm,
    color: Colors.white,
    opacity: 0.88,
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
    borderLeftWidth: 4,
    borderLeftColor: Colors.orangeMedium,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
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
    backgroundColor: "#ffedd5",
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: Spacing.xs,
    borderRadius: Radius.pill,
  },

  tagPillText: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
    color: Colors.orangeMedium,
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
    backgroundColor: "#fff7ed",
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: "#fed7aa",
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
    color: "#c2410c",
  },
});
