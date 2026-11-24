import { HomeHeader } from "@/components/home-header";
import { PetHealthScreenHeader } from "@/components/pet-health-screen-header";
import { Button } from "@/components/ui/button";
import { Colors, FontFamily, Radius, Spacing, Typography } from "@/constants/theme";
import { useAuth } from "@/contexts/authContext";
import {
  buscarConsultasClinicas,
  criarDocumentoClinico,
  enviarArquivoDocumento,
  type ConsultaClinica,
} from "@/lib/prontuarioApi";
import { getPet } from "@/lib/petApi";
import * as DocumentPicker from "expo-document-picker";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DOCUMENT_TYPES = ["Exame", "Carteirinha", "Receita", "Atestado", "Outro"];

function formatDate(value: string): string {
  const [year, month, day] = value.split("T")[0].split("-");
  return year && month && day ? `${day}/${month}/${year}` : value;
}

export default function AddDocumentScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { petId, petName: nameParam } = useLocalSearchParams<{
    petId: string;
    petName?: string;
  }>();
  const resolvedPetId = Array.isArray(petId) ? petId[0] : petId;
  const resolvedPetName = Array.isArray(nameParam) ? nameParam[0] : nameParam;
  const isVet = user?.role?.toLowerCase().includes("veterin") ?? false;
  const [petName, setPetName] = useState(resolvedPetName ?? "");
  const [consultas, setConsultas] = useState<ConsultaClinica[]>([]);
  const [titulo, setTitulo] = useState("");
  const [tipo, setTipo] = useState("Exame");
  const [consultaId, setConsultaId] = useState("");
  const [arquivoUrl, setArquivoUrl] = useState("");
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      if (!resolvedPetId) {
        setError("Não foi possível identificar o pet.");
        setLoading(false);
        return;
      }
      try {
        const [pet, consultationItems] = await Promise.all([
          getPet(resolvedPetId).catch(() => null),
          buscarConsultasClinicas(resolvedPetId),
        ]);
        if (!active) return;
        setPetName(pet?.nome ?? resolvedPetName ?? "Pet");
        setConsultas(consultationItems);
      } catch {
        if (active) setError("Não foi possível carregar as consultas do pet.");
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [resolvedPetId, resolvedPetName]);

  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/pdf", "image/jpeg", "image/png"],
        copyToCacheDirectory: true,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset) return;

      setUploading(true);
      setError(null);
      setFileName(asset.name);
      const uploadedUrl = await enviarArquivoDocumento(asset);
      setArquivoUrl(uploadedUrl);
      if (!titulo.trim()) {
        setTitulo(asset.name.replace(/\.[^/.]+$/, ""));
      }
    } catch (requestError) {
      console.error("Erro ao enviar documento:", requestError);
      setFileName("");
      setError("Não foi possível enviar o arquivo. Verifique a conexão e tente novamente.");
    } finally {
      setUploading(false);
    }
  };

  const save = async () => {
    if (!resolvedPetId || !user?.id) {
      setError("Não foi possível identificar o pet ou o usuário.");
      return;
    }
    if (!titulo.trim() || !arquivoUrl.trim()) {
      setError("Informe o título e envie um arquivo ou uma URL.");
      return;
    }
    if (!/^https?:\/\//i.test(arquivoUrl.trim())) {
      setError("A URL do arquivo deve começar com http:// ou https://.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await criarDocumentoClinico({
        pet_id: resolvedPetId,
        usuario_id: user.id,
        perfil_autor: isVet ? "Veterinário" : "Tutor",
        consulta_id: consultaId || null,
        titulo: titulo.trim(),
        tipo_doc: tipo,
        arquivo_url: arquivoUrl.trim(),
      });
      router.back();
    } catch (requestError) {
      console.error("Erro ao salvar documento:", requestError);
      setError("Não foi possível salvar o documento. Tente novamente.");
    } finally {
      setSaving(false);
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
          title="Novo documento"
          petName={petName}
          icon="📄"
          onBack={() => router.back()}
        />
        {loading ? (
          <ActivityIndicator style={styles.loader} color={Colors.orangeMedium} />
        ) : (
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Arquivo</Text>
              <Pressable
                style={styles.uploadBox}
                onPress={() => void pickFile()}
                disabled={uploading}
              >
                {uploading ? (
                  <ActivityIndicator color={Colors.orangeMedium} />
                ) : (
                  <Text style={styles.uploadTitle}>
                    {fileName || "Selecionar PDF, JPG ou PNG"}
                  </Text>
                )}
                <Text style={styles.uploadHint}>
                  {uploading ? "Enviando arquivo..." : "Toque para escolher no dispositivo"}
                </Text>
              </Pressable>
              <Text style={styles.label}>Ou informe a URL do arquivo</Text>
              <TextInput
                value={arquivoUrl}
                onChangeText={setArquivoUrl}
                placeholder="https://..."
                placeholderTextColor="#9CA3AF"
                autoCapitalize="none"
                keyboardType="url"
                style={styles.input}
              />
            </View>

            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Dados do documento</Text>
              <Text style={styles.label}>Título</Text>
              <TextInput
                value={titulo}
                onChangeText={setTitulo}
                placeholder="Ex.: Exame de sangue"
                placeholderTextColor="#9CA3AF"
                style={styles.input}
              />
              <Text style={styles.label}>Tipo de documento</Text>
              <View style={styles.chips}>
                {DOCUMENT_TYPES.map((item) => (
                  <Button
                    key={item}
                    title={item}
                    size="sm"
                    variant={tipo === item ? "default" : "outline"}
                    fullWidth={false}
                    onPress={() => setTipo(item)}
                  />
                ))}
              </View>
              <Text style={styles.label}>Vincular a uma consulta (opcional)</Text>
              <View style={styles.consultas}>
                <Button
                  title="Nenhuma"
                  size="sm"
                  variant={consultaId ? "outline" : "default"}
                  fullWidth={false}
                  onPress={() => setConsultaId("")}
                />
                {consultas.map((consulta) => (
                  <Button
                    key={consulta.id}
                    title={`${consulta.tipo_atendimento} • ${formatDate(consulta.data)}`}
                    size="sm"
                    variant={consultaId === consulta.id ? "default" : "outline"}
                    fullWidth={false}
                    onPress={() => setConsultaId(consulta.id)}
                  />
                ))}
              </View>
            </View>

            {error ? <Text style={styles.error}>{error}</Text> : null}
            <View style={styles.actions}>
              <Button
                title="Cancelar"
                variant="outline"
                onPress={() => router.back()}
                style={styles.actionButton}
              />
              <Button
                title={saving ? "Salvando..." : "Salvar documento"}
                onPress={() => void save()}
                disabled={saving || uploading}
                style={styles.actionButton}
              />
            </View>
          </ScrollView>
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F8FAFC" },
  homeHeader: { marginHorizontal: Spacing.lg },
  content: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing.xxxl },
  card: {
    backgroundColor: "#fff",
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sectionTitle: {
    color: "#111827",
    fontFamily: FontFamily.primary,
    fontSize: Typography.lg,
    marginBottom: Spacing.md,
  },
  uploadBox: {
    minHeight: 116,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: Colors.borderStrong,
    borderRadius: Radius.md,
    backgroundColor: "#FFFAF5",
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
  },
  uploadTitle: { color: Colors.orangeMedium, fontFamily: FontFamily.secondary, textAlign: "center" },
  uploadHint: { color: Colors.textMuted, fontFamily: FontFamily.body, fontSize: Typography.xs, marginTop: Spacing.xs },
  label: {
    color: "#374151",
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    marginBottom: Spacing.xs,
  },
  input: {
    minHeight: 46,
    color: "#111827",
    backgroundColor: "#F8FAFC",
    borderColor: Colors.border,
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontFamily: FontFamily.body,
    fontSize: Typography.sm,
    marginBottom: Spacing.md,
  },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: Spacing.sm, marginBottom: Spacing.lg },
  consultas: { gap: Spacing.sm, flexDirection: "row", flexWrap: "wrap" },
  actions: { flexDirection: "row", gap: Spacing.md },
  actionButton: { flex: 1 },
  loader: { marginTop: Spacing.xxxl },
  error: {
    color: Colors.danger,
    textAlign: "center",
    padding: Spacing.md,
    fontFamily: FontFamily.secondary,
  },
});
