import { HomeHeader } from "@/components/home-header";
import { PetHealthScreenHeader } from "@/components/pet-health-screen-header";
import { Button } from "@/components/ui/button";
import { Colors, FontFamily, Radius, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/contexts/authContext";
import {
  buscarConsultasClinicas,
  buscarDocumentosDoPet,
  excluirDocumentoClinico,
  type DocumentoClinico,
} from "@/lib/prontuarioApi";
import { getPet } from "@/lib/petApi";
import { FileText } from "@/lib/lucide";
import { useFocusEffect, useLocalSearchParams, useRouter, Stack } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function formatDate(value?: string): string {
  if (!value) return "";
  const [year, month, day] = value.split("T")[0].split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

export default function DocumentsScreen() {
  const router = useRouter();
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const resolvedPetId = Array.isArray(petId) ? petId[0] : petId;
  const { user } = useAuth();
  const [petName, setPetName] = useState("");
  const [documents, setDocuments] = useState<DocumentoClinico[]>([]);
  const [consultas, setConsultas] = useState<Record<string, string>>({});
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
      const [docs, consultaItems, pet] = await Promise.all([
        buscarDocumentosDoPet(resolvedPetId),
        buscarConsultasClinicas(resolvedPetId),
        getPet(resolvedPetId).catch(() => null),
      ]);
      setDocuments(
        [...docs].sort((a, b) =>
          (b.data_upload ?? "").localeCompare(a.data_upload ?? ""),
        ),
      );
      setConsultas(
        Object.fromEntries(
          consultaItems.map((consulta) => [consulta.id, formatDate(consulta.data)]),
        ),
      );
      setPetName(pet?.nome ?? "");
    } catch {
      setError("Não foi possível carregar os documentos do pet.");
    } finally {
      setLoading(false);
    }
  }, [resolvedPetId]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const handleDelete = (document: DocumentoClinico) => {
    if (!user?.id) return;
    Alert.alert("Excluir documento", "Deseja excluir este documento?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await excluirDocumentoClinico(document.id, user.id);
            setDocuments((items) => items.filter((item) => item.id !== document.id));
          } catch {
            Alert.alert("Erro", "Não foi possível excluir o documento.");
          }
        },
      },
    ]);
  };

  const openDocument = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert("Erro", "Não foi possível abrir o arquivo.");
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.homeHeader}>
          <HomeHeader />
        </View>
        <PetHealthScreenHeader
          title="Documentos"
          petName={petName}
          icon="📄"
          onBack={() => router.back()}
          actionLabel="+ Novo documento"
          onAction={() =>
            router.push({
              pathname: "/shared/pets/[petId]/add-document",
              params: { petId: resolvedPetId, petName },
            })
          }
        />
        <ScrollView contentContainerStyle={styles.content}>
          {loading ? (
            <ActivityIndicator size="large" color={Colors.orangeMedium} />
          ) : error ? (
            <Text style={styles.error}>{error}</Text>
          ) : documents.length === 0 ? (
            <Text style={styles.empty}>Nenhum documento cadastrado.</Text>
          ) : (
            documents.map((document) => {
              const consultaDate = document.consulta_id
                ? consultas[document.consulta_id]
                : undefined;
              return (
                <View key={document.id} style={styles.card}>
                  <View style={styles.heading}>
                    <View style={styles.iconBox}>
                      <FileText size={20} color={Colors.orangeMedium} />
                    </View>
                    <View style={styles.titleColumn}>
                      <Text style={styles.title}>{document.titulo}</Text>
                      {!!document.tipo_doc && (
                        <Text style={styles.type}>{document.tipo_doc}</Text>
                      )}
                    </View>
                  </View>
                  <Text style={styles.meta}>
                    {document.data_upload
                      ? `Enviado em ${formatDate(document.data_upload)}`
                      : "Data de envio indisponível"}
                    {document.perfil_autor ? ` • por ${document.perfil_autor}` : ""}
                  </Text>
                  <Text style={styles.meta}>
                    {document.consulta_id
                      ? `Vinculado à consulta${consultaDate ? ` de ${consultaDate}` : ""}`
                      : "Sem vínculo com consulta"}
                  </Text>
                  <View style={styles.actions}>
                    <Button
                      title="Abrir arquivo"
                      size="sm"
                      fullWidth={false}
                      onPress={() => void openDocument(document.arquivo_url)}
                    />
                    {document.usuario_id === user?.id && (
                      <Button
                        title="Excluir"
                        size="sm"
                        variant="ghost"
                        fullWidth={false}
                        textStyle={{ color: Colors.danger }}
                        onPress={() => handleDelete(document)}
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
  heading: { flexDirection: "row", alignItems: "center", gap: Spacing.md },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: Radius.md,
    backgroundColor: "#FFF4EB",
    alignItems: "center",
    justifyContent: "center",
  },
  titleColumn: { flex: 1, gap: Spacing.xs },
  title: { color: "#111827", fontFamily: FontFamily.primary, fontSize: Typography.md },
  type: {
    alignSelf: "flex-start",
    color: Colors.orangeMedium,
    backgroundColor: "#FFF4EB",
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
  },
  meta: { color: Colors.textMuted, fontFamily: FontFamily.body, fontSize: Typography.sm },
  actions: { flexDirection: "row", alignItems: "center", gap: Spacing.sm, marginTop: Spacing.xs },
  empty: { textAlign: "center", color: Colors.textMuted, paddingVertical: Spacing.xxxl },
  error: { textAlign: "center", color: Colors.danger, paddingVertical: Spacing.xxxl },
});
