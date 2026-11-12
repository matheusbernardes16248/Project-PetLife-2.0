import { ThemedText } from "@/components/themed-text";
import { useRouter, Stack, useLocalSearchParams } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  View,
  TextInput,
  Alert,
  Platform,
  TouchableOpacity,
} from "react-native";
import { ArrowLeftButton } from "@/components/icons";
import { useState, useEffect, useContext } from "react";
import { CancelButton } from "@/components/cancel-button";
import { SaveButton } from "@/components/SaveButton";
import { HomeHeader } from "@/components/home-header";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Colors,
  Spacing,
  Radius,
  Typography,
  IconSize,
} from "@/constants/theme";
import { createVaccine, updateVaccine } from "@/lib/VaccineApi";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Feather } from "@expo/vector-icons";
import { UserContext } from "@/contexts/userContext";
import { FormInput } from "@/components/form-input";

export default function AddVaccinesScreen() {
  const router = useRouter();
  const { user } = useContext(UserContext);
  const { petId, vaccineId, initialData, petName } = useLocalSearchParams<{
    petId: string;
    vaccineId: string;
    initialData: string;
    petName: string;
  }>();
  const isEditing = !!vaccineId;
  const [isSaving, setIsSaving] = useState(false);
  const [nome, setNome] = useState("");
  const [dataAplicacao, setDataAplicacao] = useState("");
  const [proximaDose, setProximaDose] = useState("");
  const [observacoes, setObservacoes] = useState("");
  const [showPicker, setShowPicker] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<"aplicacao" | "reforco">(
    "aplicacao",
  );

  useEffect(() => {
    if (isEditing && initialData) {
      try {
        const data = JSON.parse(initialData);
        setNome(data.tipo || "");
        setObservacoes(data.observacao || "");

        if (data.data_aplicacao) {
          const [ano, mes, dia] = data.data_aplicacao.split("-");
          setDataAplicacao(`${dia}/${mes}/${ano}`);
        }
        if (data.data_reforco) {
          const [ano, mes, dia] = data.data_reforco.split("-");
          setProximaDose(`${dia}/${mes}/${ano}`);
        }
      } catch (error) {
        console.log("Erro ao carregar dados iniciais:", error);
      }
    }
  }, [isEditing, initialData]);

  const formatToIso = (dateBr: string) => {
    const parts = dateBr.split("/");
    if (parts.length === 3) {
      const [dia, mes, ano] = parts;
      return `${ano}-${mes}-${dia}`;
    }
    return "";
  };

  const handleDateInput = (
    text: string,
    setDateFunction: (val: string) => void,
  ) => {
    const cleaned = text.replace(/\D/g, "");
    let formatted = cleaned;
    if (cleaned.length > 2)
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    if (cleaned.length > 4)
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
    setDateFunction(formatted);
  };

  const openPicker = (target: "aplicacao" | "reforco") => {
    setPickerTarget(target);
    setShowPicker(true);
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") setShowPicker(false);

    if (selectedDate && event.type !== "dismissed") {
      const dia = String(selectedDate.getDate()).padStart(2, "0");
      const mes = String(selectedDate.getMonth() + 1).padStart(2, "0");
      const ano = selectedDate.getFullYear();
      const formatted = `${dia}/${mes}/${ano}`;

      if (pickerTarget === "aplicacao") setDataAplicacao(formatted);
      else setProximaDose(formatted);
    } else if (Platform.OS === "ios" && event.type === "dismissed") {
      setShowPicker(false);
    }
  };

  const handleSave = async () => {
    if (!nome.trim() || !dataAplicacao.trim()) {
      Alert.alert("Atenção", "Preencha o nome e a data da aplicação.");
      console.warn("Campos obrigatórios ausentes: nome ou data de aplicação.");
      return;
    }

    if (!petId) {
      Alert.alert("Erro", "ID do Pet não encontrado.");
      console.error("ID do Pet ausente nos parâmetros de navegação.");
      return;
    }

    try {
      console.log("Iniciando processo de salvamento da vacina...");
      setIsSaving(true);

      const dataAplicacaoFinal = formatToIso(dataAplicacao);
      const dataReforcoFinal =
        proximaDose.length === 10 ? formatToIso(proximaDose) : null;

      const payload = {
        pet_id: petId,
        veterinario_id: user?.perfil === "veterinario" ? String(user.id) : null,
        tipo: nome,
        data_aplicacao: dataAplicacaoFinal,
        data_reforco: dataReforcoFinal,
        alerta_reforco: proximaDose.length > 0,
        observacao: observacoes || null,
      };

      if (isEditing) {
        await updateVaccine(String(vaccineId), payload);
        Alert.alert("Sucesso!", "Vacina atualizada com sucesso.");
      } else {
        await createVaccine(payload);
        Alert.alert("Sucesso!", "Vacina salva com sucesso.");
      }
      router.back();
    } catch (error) {
      Alert.alert("Erro", "Não foi possível salvar a vacina.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.homeHeaderWrapper}>
          <HomeHeader />
        </View>

        <View style={styles.containerPrincipal}>
          <View style={styles.cabecalho}>
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 10 }}
            >
              <ArrowLeftButton
                onPress={() => router.back()}
                color="#000000"
                size={24}
              />

              <View style={{ flexDirection: "column" }}>
                <ThemedText style={styles.titulo}>
                  {isEditing ? "Editar Vacina" : "Nova Vacina"}
                </ThemedText>

                {petName ? (
                  <ThemedText style={styles.subtitulo}>{petName}</ThemedText>
                ) : null}
              </View>
            </View>
          </View>

          <ScrollView
            style={styles.formulario}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.cardBox}>
              <FormInput
                label="Nome da Vacina"
                placeholder="Ex: V10"
                value={nome}
                onChangeText={setNome}
                editable={!isSaving}
              />
            </View>

            <View style={styles.row}>
              <View
                style={[
                  styles.cardBox,
                  styles.flex1,
                  { marginRight: Spacing.md, marginBottom: 0 },
                ]}
              >
                <ThemedText style={styles.label}>Data de Aplicação</ThemedText>
                <View style={[styles.dateInput]}>
                  <TextInput
                    style={[
                      styles.dateTextInput,
                      { outlineStyle: "none" } as any,
                    ]}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor="#A0AEC0"
                    value={dataAplicacao}
                    onChangeText={(t) => handleDateInput(t, setDataAplicacao)}
                    keyboardType="numeric"
                    maxLength={10}
                    editable={!isSaving}
                    selectTextOnFocus={true}
                  />
                  <TouchableOpacity
                    onPress={() => openPicker("aplicacao")}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Feather
                      name="calendar"
                      size={IconSize.md}
                      color={Colors.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.cardBox, styles.flex1, { marginBottom: 0 }]}>
                <ThemedText style={styles.label}>Próxima Dose</ThemedText>
                <View style={[styles.dateInput]}>
                  <TextInput
                    style={[
                      styles.dateTextInput,
                      { outlineStyle: "none" } as any,
                    ]}
                    placeholder="DD/MM/AAAA"
                    placeholderTextColor="#A0AEC0"
                    value={proximaDose}
                    onChangeText={(t) => handleDateInput(t, setProximaDose)}
                    keyboardType="numeric"
                    maxLength={10}
                    editable={!isSaving}
                    selectTextOnFocus={true}
                  />
                  <TouchableOpacity
                    onPress={() => openPicker("reforco")}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Feather
                      name="calendar"
                      size={IconSize.md}
                      color={Colors.textMuted}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View style={styles.cardBox}>
              <FormInput
                label="Observações"
                placeholder="Ex: Reação alérgica"
                value={observacoes}
                onChangeText={setObservacoes}
                editable={!isSaving}
              />
            </View>

            <View style={styles.botoesContainer}>
              <CancelButton onPress={() => router.back()} />
              <SaveButton onPress={handleSave} />
            </View>
          </ScrollView>
        </View>

        {/* Pop-up do Calendário */}
        {showPicker && Platform.OS !== "web" && (
          <View
            style={{
              backgroundColor: "white",
              borderRadius: 10,
              padding: 10,
              marginBottom: 20,
              marginHorizontal: 20,
            }}
          >
            <DateTimePicker
              value={new Date()}
              mode="date"
              display={Platform.OS === "ios" ? "inline" : "default"}
              onChange={handleDateChange}
              themeVariant="light"
              textColor="#000000"
            />
            {Platform.OS === "ios" && (
              <TouchableOpacity
                onPress={() => setShowPicker(false)}
                style={{
                  marginTop: 10,
                  alignItems: "center",
                  paddingVertical: 12,
                  backgroundColor: Colors.border,
                  borderRadius: Radius.md,
                }}
              >
                <ThemedText
                  style={{
                    color: Colors.black,
                    fontWeight: "bold",
                    fontSize: 16,
                  }}
                >
                  Confirmar Data
                </ThemedText>
              </TouchableOpacity>
            )}
          </View>
        )}
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  homeHeaderWrapper: {
    marginHorizontal: Spacing.lg,
  },
  containerPrincipal: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    marginTop: -19,
  },
  cardBox: {
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.03)",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  flex1: { flex: 1 },
  cabecalho: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingTop: 40,
    backgroundColor: "#FFFFFF",
  },
  titulo: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#000000",
  },
  subtitulo: {
    fontSize: 14,
    color: "#718096",
    marginTop: 2,
  },
  formulario: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: 60,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333333",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: "#1A202C",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  botoesContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    gap: 12,
  },
  whiteHeader: {
    backgroundColor: Colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.xl,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  logoTextRow: { flexDirection: "row", alignItems: "baseline" },
  logoPet: {
    fontSize: Typography.xxl - 2,
    fontWeight: "700",
    color: Colors.orangeMedium,
  },
  logoLife: {
    fontSize: Typography.xxl - 2,
    fontWeight: "700",
    color: Colors.pinkMedium,
  },
  bellWrap: { position: "relative", padding: Spacing.xs },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: Radius.pill,
    backgroundColor: Colors.pinkMedium,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xs,
  },
  badgeText: { color: Colors.white, fontSize: 11, fontWeight: "700" },
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    backgroundColor: "#F7FAFC",
    paddingHorizontal: Spacing.lg,
  },
  dateTextInput: {
    flex: 1,
    fontSize: 16,
    color: "#1A202C",
    paddingVertical: 12,
    // backgroundColor: "transparent",
  },
});
