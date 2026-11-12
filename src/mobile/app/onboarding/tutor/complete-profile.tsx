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
import DateTimePicker from "@react-native-community/datetimepicker";
import { Feather } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { uploadImageToCloudinary } from "@/lib/cloudinary";
import { FormInput } from "@/components/form-input";
import { useRouter, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  Colors,
  Spacing,
  Radius,
  Typography,
  IconSize,
} from "@/constants/theme";
import { Button } from "@/components/ui/button";
import { HomeHeader } from "@/components/home-header";
import { UserContext, type User } from "@/contexts/userContext";
import {
  loadTutorCompleteProfile,
  parseBirthBrToIso,
  saveTutorCompleteProfile,
} from "@/lib/tutorCompleteProfileApi";
import { fetchTutorProfileScreenData } from "@/lib/tutorHomeData";
import { NotificationsContext } from "@/contexts/notificationsContext";

export default function ProfileTutorScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isEditing = params.isEditing === "true";
  const { user, setUser } = useContext(UserContext);
  const { setNotifications } = useContext(NotificationsContext);

  const [nome, setNome] = useState("");
  const [cpf, setCpf] = useState("");
  const [birthDateBr, setBirthDateBr] = useState("");
  const [email, setEmail] = useState("");
  const [telefone, setTelefone] = useState("");
  const [logradouro, setLogradouro] = useState("");
  const [enderecoId, setEnderecoId] = useState<string | null>(null);

  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateObj, setDateObj] = useState(new Date());

  const [remoteFotoUrl, setRemoteFotoUrl] = useState<string | null>(null);
  const [localPhotoUri, setLocalPhotoUri] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  const load = useCallback(async () => {
    if (!user?.id || user.perfil !== "tutor") {
      setInitialLoading(false);
      return;
    }
    setInitialLoading(true);
    try {
      const [form] = await Promise.all([
        loadTutorCompleteProfile(user.id),
        fetchTutorProfileScreenData(user.id),
      ]);
      setNome(form.nome);
      setCpf(form.cpf);
      setBirthDateBr(form.birthDateBr);
      setEmail(form.email);
      setTelefone(form.telefone);
      setLogradouro(form.logradouro);
      setEnderecoId(form.enderecoId);
      setRemoteFotoUrl(form.foto_url);
      setLocalPhotoUri(null);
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
    if (user.perfil !== "tutor") {
      router.replace("/vet");
      return;
    }
    void load();
  }, [user, load, router]);

  const validate = (): string | null => {
    if (!nome.trim()) return "Informe o nome completo.";
    if (!cpf.trim()) return "Informe o CPF.";
    if (!birthDateBr.trim()) {
      return "Informe a data de nascimento (dd/mm/aaaa).";
    }
    if (parseBirthBrToIso(birthDateBr) == null) {
      return "Data inválida. Use o formato dd/mm/aaaa.";
    }
    if (!email.trim()) return "Informe o e-mail.";
    if (!telefone.trim()) return "Informe o telefone.";
    if (!logradouro.trim()) return "Informe o endereço.";
    return null;
  };

  const pickFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Permissão",
        "Permita o acesso às fotos nas configurações do dispositivo.",
      );
      return;
    }
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!r.canceled) {
      setLocalPhotoUri(r.assets[0].uri);
    }
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Permissão",
        "Permita o acesso à câmera nas configurações do dispositivo.",
      );
      return;
    }
    const r = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!r.canceled) {
      setLocalPhotoUri(r.assets[0].uri);
    }
  };

  const openPhotoChooser = () => {
    Alert.alert("Foto de perfil", undefined, [
      { text: "Tirar foto", onPress: () => void takePhoto() },
      { text: "Escolher da galeria", onPress: () => void pickFromLibrary() },
      { text: "Cancelar", style: "cancel" },
    ]);
  };

  const handleSave = async () => {
    const err = validate();
    if (err) {
      Alert.alert("Campos obrigatórios", err);
      return;
    }
    if (!user?.id) return;

    let fotoUrlPayload: string | null | undefined = undefined;
    if (localPhotoUri) {
      setUploadingPhoto(true);
      try {
        const { secureUrl } = await uploadImageToCloudinary(localPhotoUri, {
          folder: "petlife/tutor-profiles",
        });
        fotoUrlPayload = secureUrl;
      } catch {
        Alert.alert(
          "Foto",
          "Não foi possível enviar a foto. Verifique o Cloudinary no .env e tente novamente.",
        );
        setUploadingPhoto(false);
        return;
      }
      setUploadingPhoto(false);
    }

    setSaving(true);
    try {
      const { user: updated, enderecoId: nextEid } =
        await saveTutorCompleteProfile(
          user.id,
          {
            nome,
            cpf,
            birthDateBr,
            email,
            telefone,
            logradouro,
            ...(fotoUrlPayload !== undefined && { foto_url: fotoUrlPayload }),
          },
          enderecoId,
        ).then((data) => {
          setNotifications((prev) => prev + 1);
          return data;
        });
      setEnderecoId(nextEid);
      if (fotoUrlPayload !== undefined) {
        setRemoteFotoUrl(fotoUrlPayload);
        setLocalPhotoUri(null);
      }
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
        // Alerta simples que funciona na Web
        window.alert("Perfil atualizado! Seus dados foram salvos.");

        // Redirecionamento forçado com caminhos absolutos
        if (isEditing) {
          router.replace("/(tabs)/tutor/profile");
        } else {
          router.replace("/(tabs)/tutor");
        }
      } else {
        // Alerta que funciona no Celular
        Alert.alert("Perfil atualizado", "Seus dados foram salvos.", [
          {
            text: "OK",
            onPress: () => {
              if (isEditing) {
                router.replace("/(tabs)/tutor/profile");
              } else {
                router.replace("/(tabs)/tutor");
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
  const handleDateInput = (text: string) => {
    const cleaned = text.replace(/\D/g, "");

    let formatted = cleaned;
    if (cleaned.length > 2) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2)}`;
    }
    if (cleaned.length > 4) {
      formatted = `${cleaned.slice(0, 2)}/${cleaned.slice(2, 4)}/${cleaned.slice(4, 8)}`;
    }

    setBirthDateBr(formatted);
  };

  const handlePhoneInput = (text: string) => {
    const cleaned = text.replace(/\D/g, "").slice(0, 11);

    let formatted = cleaned;

    if (cleaned.length > 2) {
      formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2)}`;
    }

    if (cleaned.length > 6) {
      if (cleaned.length < 11) {
        // Formato para Fixo ou enquanto está digitando (XX) XXXX-XXXX
        formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6, 10)}`;
      } else {
        // Formato para Celular (XX) XXXXX-XXXX
        formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7, 11)}`;
      }
    }

    setTelefone(formatted);
  };

  const handleCPFInput = (text: string) => {
    const cleaned = text.replace(/\D/g, "").slice(0, 11);

    let formatted = cleaned;
    if (cleaned.length > 3) {
      formatted = `${cleaned.slice(0, 3)}.${cleaned.slice(3)}`;
    }
    if (cleaned.length > 6) {
      formatted = `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6)}`;
    }
    if (cleaned.length > 9) {
      formatted = `${cleaned.slice(0, 3)}.${cleaned.slice(3, 6)}.${cleaned.slice(6, 9)}-${cleaned.slice(9, 11)}`;
    }

    setCpf(formatted);
  };

  if (user?.perfil !== "tutor") {
    return null;
  }

  if (initialLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={Colors.orangeMedium} />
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
                ? "Atualize suas informações. E-mail e CPF não podem ser alterados por segurança."
                : "Complete seus dados obrigatórios para começar a usar o Pet Life"}
            </Text>
          </View>

          <View style={styles.photoContainer}>
            <TouchableOpacity
              style={styles.photoCircle}
              activeOpacity={0.85}
              onPress={openPhotoChooser}
              accessibilityRole="button"
              accessibilityLabel="Alterar foto de perfil"
            >
              {localPhotoUri || remoteFotoUrl ? (
                <Image
                  source={{
                    uri: localPhotoUri ?? remoteFotoUrl ?? undefined,
                  }}
                  style={styles.photoPreview}
                  contentFit="cover"
                />
              ) : (
                <Feather
                  name="camera"
                  size={IconSize.xl + 4}
                  color={Colors.textLight}
                />
              )}
              <View style={styles.cameraBadge}>
                <Feather
                  name="camera"
                  size={IconSize.sm}
                  color={Colors.white}
                />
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
          <FormInput
            label="CPF"
            placeholder="000.000.000-00"
            keyboardType="numeric"
            value={cpf}
            onChangeText={handleCPFInput}
            editable={!isEditing} // Bloqueia se estiver no modo edição
          />

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Data de Nascimento *</Text>
            <View style={styles.dateInput}>
              <TextInput
                style={styles.dateTextInput}
                placeholder="dd/mm/aaaa"
                placeholderTextColor={Colors.textLight}
                value={birthDateBr}
                onChangeText={handleDateInput}
                keyboardType="numeric"
              />

              <TouchableOpacity
                onPress={() => {
                  const parsed = parseBirthBrToIso(birthDateBr);
                  if (parsed) {
                    const [ano, mes, dia] = parsed.split("-");
                    setDateObj(
                      new Date(Number(ano), Number(mes) - 1, Number(dia)),
                    );
                  } else {
                    setDateObj(new Date());
                  }
                  setShowDatePicker(true);
                }}
              >
                <Feather
                  name="calendar"
                  size={IconSize.md}
                  color={Colors.black}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* O Calendário que aparece quando clica no ícone */}
          {showDatePicker && (
            <View
              style={{
                backgroundColor: Colors.white,
                marginTop: 10,
                borderRadius: Radius.md,
                padding: Spacing.sm,
              }}
            >
              <DateTimePicker
                value={dateObj}
                mode="date"
                display={Platform.OS === "ios" ? "inline" : "default"}
                onChange={handleDateChange}
                maximumDate={new Date()}
                themeVariant="light"
                textColor="black"
              />
              {/* Botão de fechar exclusivo para iOS, já que o 'inline' não fecha sozinho */}
              {Platform.OS === "ios" && (
                <TouchableOpacity
                  onPress={() => setShowDatePicker(false)}
                  style={{
                    backgroundColor: Colors.border,
                    padding: 12,
                    borderRadius: Radius.md,
                    alignItems: "center",
                    marginTop: 8,
                  }}
                >
                  <Text style={{ fontWeight: "bold", color: Colors.black }}>
                    Confirmar Data
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          <FormInput
            label="E-mail"
            placeholder="email@gmail.com"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            editable={!isEditing} //Bloqueia se estiver no modo edição
          />
          <FormInput
            label="Telefone"
            placeholder="(00) 00000-0000"
            keyboardType="numeric"
            value={telefone}
            onChangeText={handlePhoneInput}
          />
          <FormInput
            label="Endereço"
            placeholder="Rua, número, bairro, cidade, estado"
            value={logradouro}
            onChangeText={setLogradouro}
          />

          <View style={styles.buttonWrapper}>
            <Button
              title={
                uploadingPhoto
                  ? "Enviando foto…"
                  : saving
                    ? "Salvando…"
                    : "Salvar"
              }
              variant="secondary"
              disabled={saving || uploadingPhoto}
              onPress={() => void handleSave()}
            />
          </View>
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.white },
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
    backgroundColor: Colors.warningSoft,
    borderLeftWidth: 4,
    borderLeftColor: Colors.warning,
    padding: Spacing.lg,
    borderRadius: Radius.sm,
    marginBottom: Spacing.xxl,
    marginTop: Spacing.md,
  },
  alertText: {
    color: Colors.warning,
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
    overflow: "hidden",
  },
  photoPreview: {
    width: 120,
    height: 120,
    borderRadius: Radius.pill,
  },
  cameraBadge: {
    position: "absolute",
    bottom: 5,
    right: 5,
    backgroundColor: Colors.orangeMedium,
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
  buttonWrapper: {
    marginTop: Spacing.md,
  },
});
