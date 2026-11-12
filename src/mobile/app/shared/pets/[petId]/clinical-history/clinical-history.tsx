import React, { useCallback, useState, useContext } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Modal,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import {
  ArrowLeft,
  Plus,
  FileText,
  Activity,
  Stethoscope,
  Hospital,
  Scissors,
} from "@/lib/lucide";
import { HomeHeader } from "@/components/home-header";
import { Button } from "@/components/ui/button";
import { Colors, Spacing, Typography, Radius } from "@/constants/theme";
import { SafeAreaView } from "react-native-safe-area-context";
import { HistoryCard } from "@/components/cards/HistoryCard";
import { FontFamily } from "@/constants/theme";
import {
  deleteClinicalHistory,
  deleteDocumentsByEvent,
  getClinicalHistoryByPet,
  getDocumentsByEvent,
  getPetById,
} from "@/lib/clinicalHistoryApi";
import { UserContext } from "@/contexts/userContext";

type HistoryItem = {
  id: string;
  type: string;
  title: string;
  date: string;
  description?: string;
  originalType: "event";
  perfilAutor: "tutor" | "veterinario" | "desconhecido";
  usuarioId?: string;
  dataEventoIso: string;
  motivo?: string;
  detalhe?: string;
};

export default function ClinicalHistoryScreen() {
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const { user } = useContext(UserContext);
  const router = useRouter();

  const [petName, setPetName] = useState("Pet");
  const [events, setEvents] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedEvent, setSelectedEvent] = useState<HistoryItem | null>(null);
  const [selectedDocuments, setSelectedDocuments] = useState<any[]>([]);
  const [readLoading, setReadLoading] = useState(false);

  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        if (!petId) return;

        setLoading(true);

        try {
          const [petData, historyData] = await Promise.all([
            getPetById(String(petId)),
            getClinicalHistoryByPet(String(petId)),
          ]);

          setPetName(petData?.nome ?? "Pet");

          const formatted = (historyData || [])

            .map((item: any) => {
              const tipoFormatado = formatType(item.tipo);
              const detalhe = extractField(item.descricao, "Detalhe");

              return {
                id: String(item.id),
                type: tipoFormatado,
                title:
                  tipoFormatado === "Exame"
                    ? detalhe || "Exame"
                    : tipoFormatado === "Cirurgia"
                      ? detalhe || "Cirurgia"
                      : tipoFormatado,
                date: formatDate(item.data_evento),
                description:
                  getDetailedDescription(item.descricao) || undefined,
                originalType: "event" as const,
                perfilAutor:
                  item.perfil_autor === "tutor" ||
                  item.perfil_autor === "veterinario"
                    ? item.perfil_autor
                    : "desconhecido",
                usuarioId: item.usuario_id
                  ? String(item.usuario_id)
                  : undefined,
                dataEventoIso: item.data_evento,
                motivo: extractField(item.descricao, "Motivo") || undefined,
                detalhe: extractField(item.descricao, "Detalhe") || undefined,
              };
            })
            .sort(
              (a: HistoryItem, b: HistoryItem) =>
                parseDateToTime(b.date) - parseDateToTime(a.date),
            );

          setEvents(formatted);
        } catch (error) {
          console.error("Erro ao carregar histórico clínico:", error);
          Alert.alert(
            "Erro",
            error instanceof Error
              ? error.message
              : "Não foi possível carregar o histórico clínico.",
          );
        } finally {
          setLoading(false);
        }
      }

      loadData();
    }, [petId]),
  );

  const handleRead = async (event: HistoryItem) => {
    try {
      setReadLoading(true);
      setSelectedEvent(event);

      const docs = await getDocumentsByEvent(event.id);
      setSelectedDocuments(Array.isArray(docs) ? docs : []);
    } catch (error) {
      console.error("Erro ao carregar documentos do evento:", error);
      Alert.alert(
        "Erro",
        "Não foi possível carregar os detalhes do histórico.",
      );
    } finally {
      setReadLoading(false);
    }
  };

  const handleEdit = (event: HistoryItem) => {
    router.push({
      pathname: "/shared/pets/[petId]/clinical-history/add-history",
      params: {
        petId: String(petId),
        eventId: event.id,
        mode: "edit",
      },
    });
  };

  const handleDelete = (event: HistoryItem) => {
    Alert.alert(
      "Excluir histórico",
      "Deseja realmente excluir este histórico clínico?",
      [
        {
          text: "Cancelar",
          style: "cancel",
        },
        {
          text: "Excluir",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteDocumentsByEvent(event.id);
              await deleteClinicalHistory(event.id);

              setEvents((prev) => prev.filter((item) => item.id !== event.id));

              Alert.alert("Sucesso", "Histórico clínico excluído com sucesso.");
            } catch (error) {
              console.error("Erro ao excluir histórico clínico:", error);
              Alert.alert(
                "Erro",
                "Não foi possível excluir o histórico clínico.",
              );
            }
          },
        },
      ],
    );
  };

  const getEventMeta = (type: string) => {
    const lowerType = type.toLowerCase();

    if (lowerType === "exame") {
      return {
        icon: <FileText size={20} color={Colors.orangeMedium} />,
        accentColor: Colors.orangeMedium,
      };
    }

    if (lowerType === "consulta") {
      return {
        icon: <Stethoscope size={20} color={Colors.orangeMedium} />,
        accentColor: Colors.orangeMedium,
      };
    }

    if (lowerType === "retorno") {
      return {
        icon: <Activity size={20} color={Colors.orangeMedium} />,
        accentColor: Colors.orangeMedium,
      };
    }

    if (lowerType === "internação" || lowerType === "internacao") {
      return {
        icon: <Hospital size={20} color={Colors.orangeMedium} />,
        accentColor: Colors.orangeMedium,
      };
    }

    if (lowerType === "cirurgia") {
      return {
        icon: <Scissors size={20} color={Colors.orangeMedium} />,
        accentColor: Colors.orangeMedium,
      };
    }

    return {
      icon: <Activity size={20} color={Colors.textMuted} />,
      accentColor: Colors.textMuted,
    };
  };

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
                    pathname:
                      "/shared/pets/[petId]/clinical-history/add-history",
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
              <FileText size={22} color={Colors.white} />
              <Text style={styles.title}>Histórico Clínico</Text>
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
              {events.length === 0 ? (
                <Text style={styles.emptyText}>
                  Nenhum evento clínico registrado ainda.
                </Text>
              ) : (
                events.map((event) => {
                  const meta = getEventMeta(event.type);

                  return (
                    <HistoryCard
                      key={`${event.originalType}-${event.id}`}
                      icon={meta.icon}
                      accentColor={meta.accentColor}
                      type={event.type}
                      date={event.date}
                      description={event.description}
                      authorLabel={getAuthorLabel(event.perfilAutor)}
                      canEditOrDelete={
                        !!user?.id &&
                        !!event.usuarioId &&
                        String(event.usuarioId) === String(user.id)
                      }
                      onRead={() => handleRead(event)}
                      onEdit={() => handleEdit(event)}
                      onDelete={() => handleDelete(event)}
                    />
                  );
                })
              )}
            </ScrollView>
          )}
        </View>
      </SafeAreaView>

      <Modal
        visible={!!selectedEvent}
        transparent
        animationType="fade"
        onRequestClose={() => {
          setSelectedEvent(null);
          setSelectedDocuments([]);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {selectedEvent && (
              <>
                <Text style={styles.modalTitle}>Detalhes do histórico</Text>

                <Text style={styles.modalLabel}>Tipo do evento</Text>
                <Text style={styles.modalValue}>{selectedEvent.type}</Text>

                <Text style={styles.modalLabel}>Data</Text>
                <Text style={styles.modalValue}>{selectedEvent.date}</Text>

                <Text style={styles.modalLabel}>Hora</Text>
                <Text style={styles.modalValue}>
                  {formatType(selectedEvent.dataEventoIso)}
                </Text>

                <Text style={styles.modalLabel}>Autor</Text>
                <Text style={styles.modalValue}>
                  {getAuthorLabel(selectedEvent.perfilAutor)}
                </Text>

                {!!selectedEvent.motivo && (
                  <>
                    <Text style={styles.modalLabel}>Motivo</Text>
                    <Text style={styles.modalValue}>
                      {selectedEvent.motivo}
                    </Text>
                  </>
                )}

                {!!selectedEvent.description && (
                  <>
                    <Text style={styles.modalLabel}>Descrição</Text>
                    <Text style={styles.modalValue}>
                      {selectedEvent.description}
                    </Text>
                  </>
                )}

                {readLoading ? (
                  <ActivityIndicator color={Colors.orangeMedium} />
                ) : selectedDocuments.length > 0 ? (
                  <>
                    <Text style={styles.modalLabel}>Documentos anexados</Text>
                    {selectedDocuments.map((doc) => (
                      <Text key={String(doc.id)} style={styles.modalValue}>
                        • {doc.titulo}
                      </Text>
                    ))}
                  </>
                ) : (
                  <>
                    <Text style={styles.modalLabel}>Documentos anexados</Text>
                    <Text style={styles.modalValue}>
                      Nenhum documento anexado.
                    </Text>
                  </>
                )}

                <View style={styles.modalActions}>
                  <Button
                    title="Fechar"
                    onPress={() => {
                      setSelectedEvent(null);
                      setSelectedDocuments([]);
                    }}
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

function getAuthorLabel(perfilAutor: "tutor" | "veterinario" | "desconhecido") {
  if (perfilAutor === "tutor") return "Tutor";
  if (perfilAutor === "veterinario") return "Veterinário";
  return "Autor desconhecido";
}

function formatType(tipo: string) {
  const value = String(tipo || "")
    .trim()
    .toLowerCase();

  if (value === "consulta") return "Consulta";
  if (value === "exame") return "Exame";
  if (value === "retorno") return "Retorno";
  if (value === "internacao" || value === "internação") return "Internação";
  if (value === "cirurgia") return "Cirurgia";

  return tipo;
}

function extractField(text: string, label: string) {
  if (!text) return null;

  const regex = new RegExp(`^${label}:\\s*(.+)$`, "mi");
  const match = text.match(regex);

  return match?.[1]?.trim() || null;
}

function formatDate(dateStr: string) {
  if (!dateStr) return "";

  const date = new Date(dateStr);

  if (Number.isNaN(date.getTime())) {
    return dateStr;
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

function parseDateToTime(dateBr: string) {
  const parts = String(dateBr).split("/");

  if (parts.length !== 3) return 0;

  const [day, month, year] = parts;
  return new Date(`${year}-${month}-${day}T00:00:00`).getTime();
}

function getDetailedDescription(text: string) {
  return String(text || "")
    .replace(/^Motivo:\s*.*$/gim, "")
    .replace(/^Detalhe:\s*.*$/gim, "")
    .trim();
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
    fontFamily: FontFamily.secondary,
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

  emptyText: {
    fontFamily: FontFamily.secondary,
    color: Colors.textMuted,
    fontSize: Typography.sm,
  },

  content: {
    padding: Spacing.lg,
    gap: Spacing.md,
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
});
