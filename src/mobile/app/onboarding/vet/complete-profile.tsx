import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Colors,
  Spacing,
  Radius,
  Typography,
  IconSize,
} from "@/constants/theme";
import { FormInput } from "@/components/form-input";
import { HomeHeader } from "@/components/home-header";
import { Button } from "@/components/ui/button";
import { UserContext, type User } from "@/contexts/userContext";
import { parseBirthBrToIso } from "@/lib/tutorCompleteProfileApi";
import {
  loadVetCompleteProfile,
  saveVetCompleteProfile,
} from "@/lib/vetCompleteProfileApi";
import { fetchVetProfileScreenData } from "@/lib/vetHomeData";
import DateTimePicker from "@react-native-community/datetimepicker";
import { NotificationsContext } from "@/contexts/notificationsContext";

export default function ProfileVetScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isEditing = params.isEditing === "true";
  const { user, setUser } = useContext(UserContext);
  const { setNotifications } = useContext(NotificationsContext);

  const [nome, setNome] = useState("");
  const [birthDateBr, setBirthDateBr] = useState("");
  const [crmv, setCrmv] = useState("");
  const [cnpj, setCnpj] = useState("");
  const [logradouro, setLogradouro] = useState("");
  const [enderecoId, setEnderecoId] = useState<string | null>(null);
  const [telefone, setTelefone] = useState("");

  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateObj, setDateObj] = useState(new Date());

  const load = useCallback(async () => {
    if (!user?.id || user.perfil !== "veterinario") {
      setInitialLoading(false);
      return;
    }
    setInitialLoading(true);
    try {
      const [form] = await Promise.all([
        loadVetCompleteProfile(user.id),
        fetchVetProfileScreenData(user.id),
      ]);
      setNome(form.nome);
      setBirthDateBr(form.birthDateBr);
      setCrmv(form.crmv);
      setCnpj(form.cnpj);
      setLogradouro(form.logradouro);
      setEnderecoId(form.enderecoId);
      setTelefone(form.telefone || "");
    } catch {
      Alert.alert(
        "Erro",
        "Não foi possível carregar seus dados. Verifique o json-server.",
      );
    } finally {
      setInitialLoading(false);
    }
  }, [user?.id, user?.perfil]);

  useEffect(() => {
    if (!user) {
      router.replace("/");
      return;
    }
    if (user.perfil !== "veterinario") {
      router.replace("/tutor");
      return;
    }
    void load();
  }, [user, load, router]);

  const validate = (): string | null => {
    if (!nome.trim()) return "Informe o nome completo.";
    if (!birthDateBr.trim()) {
      return "Informe a data de nascimento (dd/mm/aaaa).";
    }
    if (parseBirthBrToIso(birthDateBr) == null) {
      return "Data inválida. Use o formato dd/mm/aaaa.";
    }
    if (!crmv.trim()) return "Informe o CRMV.";

    const numerosCrmv = crmv.replace(/[^0-9]/g, "");
    if (numerosCrmv.length < 4) {
      return "O CRMV deve ter pelo menos 4 dígitos numéricos (Ex: MG-0001).";
    }
    if (!logradouro.trim()) return "Informe o endereço de trabalho.";
    return null;
  };

  const handleSave = async () => {
    const err = validate();
    if (err) {
      Alert.alert("Campos obrigatórios", err);
      return;
    }
    if (!user?.id) return;

    setSaving(true);
    try {
      const { user: updated, enderecoId: nextEid } =
        await saveVetCompleteProfile(
          user.id,
          {
            nome,
            birthDateBr,
            crmv,
            cnpj,
            logradouro,
            telefone,
          },
          enderecoId,
        ).then((data) => {
          setNotifications((prev) => prev + 1);
          return data;
        });
      setEnderecoId(nextEid);
      setUser((prev) => {
        if (prev == null) return prev;
        const u = updated as {
          nome?: string;
          name?: string;
          email?: string;
          password?: string;
        };
        return {
          ...prev,
          ...updated,
          name: String(u.nome ?? u.name ?? prev.name),
          email: String(u.email ?? prev.email),
          password: String(u.password ?? prev.password),
        } as User;
      });
      if (Platform.OS === "web") {
        window.alert("Perfil atualizado! Seus dados foram salvos.");
        if (isEditing) {
          router.replace("/(tabs)/vet/profile");
        } else {
          router.replace("/(tabs)/vet");
        }
      } else {
        Alert.alert("Perfil atualizado", "Seus dados foram salvos.", [
          {
            text: "OK",
            onPress: () => {
              if (isEditing) {
                router.replace("/(tabs)/vet/profile");
              } else {
                router.replace("/(tabs)/vet");
              }
            },
          },
        ]);
      }
    } catch {
      Alert.alert(
        "Erro",
        "Não foi possível salvar. Verifique a data (dd/mm/aaaa) e o json-server.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === "android") {
      setShowDatePicker(false);
    }

    if (selectedDate && event.type !== "dismissed") {
      setDateObj(selectedDate);
      const dia = String(selectedDate.getDate()).padStart(2, "0");
      const mes = String(selectedDate.getMonth() + 1).padStart(2, "0");
      const ano = selectedDate.getFullYear();
      setBirthDateBr(`${dia}/${mes}/${ano}`);
    } else {
      if (Platform.OS === "ios" && event.type === "dismissed") {
        setShowDatePicker(false);
      }
    }
  };

  const handlePhoneInput = (text: string) => {
    const cleaned = text.replace(/\D/g, "").slice(0, 11);
    let formatted = cleaned;

    if (cleaned.length > 2) {
      formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
    }

    if (cleaned.length > 6) {
      if (cleaned.length < 11) {
        formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6, 10)}`;
      } else {
        formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7, 11)}`;
      }
    }
    setTelefone(formatted);
  };

  const handleCNPJInput = (text: string) => {
    const cleaned = text.replace(/\D/g, "").slice(0, 14);
    let formatted = cleaned;

    if (cleaned.length > 2) {
      formatted = `${cleaned.slice(0, 2)}.${cleaned.slice(2)}`;
    }
    if (cleaned.length > 5) {
      formatted = `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5)}`;
    }
    if (cleaned.length > 8) {
      formatted = `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5, 8)}/${cleaned.slice(8)}`;
    }
    if (cleaned.length > 12) {
      formatted = `${cleaned.slice(0, 2)}.${cleaned.slice(2, 5)}.${cleaned.slice(5, 8)}/${cleaned.slice(8, 12)}-${cleaned.slice(12, 14)}`;
    }

    setCnpj(formatted);
  };

  const handleCRMVInput = (text: string) => {
    const cleaned = text.replace(/[^a-zA-Z0-9]/g, "");

    const letras = cleaned
      .replace(/[^a-zA-Z]/g, "")
      .slice(0, 2)
      .toUpperCase();
    const numeros = cleaned.replace(/[^0-9]/g, "").slice(0, 8);

    let formatted = letras;

    if (letras.length === 2 && numeros.length > 0) {
      formatted = `${letras}-${numeros}`;
    }

    setCrmv(formatted);
  };

  if (user?.perfil !== "veterinario") {
    return null;
  }

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.info} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.container}>
        <StatusBar style="dark" />
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <HomeHeader />
          <Text style={styles.headerTitle}>
            {isEditing ? "Editar Perfil" : "Complete seu Perfil"}
          </Text>
          <View style={styles.alertCard}>
            <Text style={styles.alertText}>
              {isEditing
                ? "Atualize suas informações profissionais."
                : "Complete seus dados obrigatórios para começar a usar o Pet Life"}
            </Text>
          </View>

          <View style={styles.photoContainer}>
            <TouchableOpacity style={styles.photoCircle} activeOpacity={0.85}>
              <Feather
                name="camera"
                size={IconSize.xl + 4}
                color={Colors.textLight}
              />
              <View style={styles.cameraBadge}>
                <Feather name="camera" size={14} color={Colors.textLight} />
              </View>
            </TouchableOpacity>
            <Text style={styles.photoLabel}>Foto (opcional)</Text>
          </View>

          <FormInput
            label="Nome Completo"
            placeholder="Ex: João da Silva"
            value={nome}
            onChangeText={setNome}
          />

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Data de Nascimento *</Text>
            <View style={styles.dateInput}>
              <TextInput
                style={styles.dateTextInput}
                placeholder="dd/mm/aaaa"
                placeholderTextColor={Colors.textLight}
                value={birthDateBr}
                onChangeText={setBirthDateBr}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />
              {Platform.OS !== "web" && (
                <TouchableOpacity onPress={() => setShowDatePicker(true)}>
                  <Feather
                    name="calendar"
                    size={IconSize.md}
                    color={Colors.textLight}
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Calendário atualizado para suportar o iOS corretamente */}
          {showDatePicker && Platform.OS !== "web" && (
            <View
              style={{
                backgroundColor: "white",
                borderRadius: 10,
                padding: 10,
                marginBottom: 20,
              }}
            >
              <DateTimePicker
                value={dateObj}
                mode="date"
                display={Platform.OS === "ios" ? "inline" : "default"}
                onChange={handleDateChange}
                maximumDate={new Date()}
                themeVariant="light"
                textColor="#000000"
              />

              {/* Botão de confirmar exclusivo para o iOS fechar o calendário */}
              {Platform.OS === "ios" && (
                <TouchableOpacity
                  onPress={() => setShowDatePicker(false)}
                  style={{
                    marginTop: 10,
                    alignItems: "center",
                    paddingVertical: 12,
                    backgroundColor: Colors.border,
                    borderRadius: Radius.md,
                  }}
                >
                  <Text
                    style={{
                      color: Colors.black,
                      fontWeight: "bold",
                      fontSize: Typography.md,
                    }}
                  >
                    Confirmar Data
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <FormInput
            label="CRMV"
            placeholder="SP-12345"
            value={crmv}
            onChangeText={handleCRMVInput}
            keyboardType="default"
          />

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Comprovação CRMV (opcional)</Text>
            <TouchableOpacity
              style={styles.uploadBox}
              activeOpacity={0.8}
              onPress={() =>
                Alert.alert(
                  "Em breve",
                  "O envio do comprovante do CRMV será disponibilizado em uma próxima versão.",
                )
              }
            >
              <Feather
                name="upload"
                size={IconSize.lg}
                color={Colors.textLight}
                style={styles.uploadIcon}
              />
              <Text style={styles.uploadText}>Fazer upload do documento</Text>
            </TouchableOpacity>
          </View>

          <FormInput
            label="CNPJ (opcional)"
            placeholder="00.000.000/0000-00"
            keyboardType="numeric"
            value={cnpj}
            onChangeText={handleCNPJInput}
          />

          <FormInput
            label="Telefone"
            placeholder="(00) 00000-0000"
            keyboardType="numeric"
            value={telefone}
            onChangeText={handlePhoneInput}
          />

          <FormInput
            label="Endereço de Trabalho"
            placeholder="Rua, número, bairro, cidade, estado"
            value={logradouro}
            onChangeText={setLogradouro}
          />

          <Button
            title={saving ? "Salvando…" : "Salvar"}
            variant="secondary"
            disabled={saving}
            onPress={() => void handleSave()}
          />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  container: { flex: 1, backgroundColor: Colors.white },
  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  headerTitle: {
    fontSize: Typography.xxl - 2,
    fontWeight: "bold",
    color: Colors.black,
    marginBottom: Spacing.lg,
  },
  scrollContent: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.sm,
    paddingBottom: 40,
  },
  alertCard: {
    backgroundColor: Colors.infoSoft,
    borderLeftWidth: 4,
    borderLeftColor: Colors.info,
    padding: Spacing.lg,
    borderRadius: Radius.sm,
    marginBottom: Spacing.xxl,
    marginTop: Spacing.md,
  },
  alertText: {
    color: Colors.info,
    fontSize: Typography.sm,
    lineHeight: 20,
    fontWeight: "600",
  },
  photoContainer: { alignItems: "center", marginBottom: Spacing.xxxl },
  photoCircle: {
    width: 120,
    height: 120,
    borderRadius: Radius.pill,
    backgroundColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    borderWidth: 1,
    borderColor: Colors.borderStrong,
  },
  cameraBadge: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: Colors.info,
    width: 32,
    height: 32,
    borderRadius: Radius.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.white,
  },
  photoLabel: {
    marginTop: Spacing.sm,
    color: Colors.textMuted,
    fontSize: Typography.xs,
  },
  inputGroup: { marginBottom: Spacing.lg },
  label: {
    fontSize: Typography.sm,
    fontWeight: "600",
    color: Colors.black,
    marginBottom: Spacing.xs,
  },
  dateInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: Colors.border,
    borderWidth: 1,
    borderColor: Colors.borderStrong,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.lg,
    minHeight: 48,
  },
  dateTextInput: {
    flex: 1,
    fontSize: Typography.md,
    color: Colors.black,
    paddingVertical: 12,
  },
  uploadBox: {
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.textLight,
    borderStyle: "dashed",
    borderRadius: Radius.md,
    paddingVertical: Spacing.xxl,
    alignItems: "center",
    justifyContent: "center",
  },
  uploadIcon: { marginBottom: Spacing.xs },
  uploadText: {
    color: Colors.textMuted,
    fontSize: Typography.sm,
    fontWeight: "500",
  },
});
