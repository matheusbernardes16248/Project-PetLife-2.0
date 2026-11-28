import { useEffect, useState } from "react";
import {
  Alert,
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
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
import { useAuth } from "@/contexts/authContext";
import { api } from "@/lib/api";
import type { AuthUser } from "@/lib/authStorage";

export default function ProfileTutorScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isEditing = params.isEditing === "true";
  const { user, updateUser } = useAuth();

  const userId = user?.id;
  const userRole = user?.role;

  const [nome, setNome] = useState(user?.name ?? "");
  const [cpf, setCpf] = useState(user?.cpf ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [telefone, setTelefone] = useState(user?.telefone ?? "");
  const [logradouro, setLogradouro] = useState(user?.endereço ?? "");

  const [saving, setSaving] = useState(false);

  const [remoteFotoUrl, setRemoteFotoUrl] = useState<string | null>(
    user?.imagem ?? null,
  );
  const [localPhotoUri, setLocalPhotoUri] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) {
      router.replace("/login");
      return;
    }
    if (userRole !== "Tutor") {
      router.replace(userRole === "Veterinário" ? "/vet" : "/choose-profile");
    }
  }, [userId, userRole, router]);

  const validate = (): string | null => {
    if (!nome.trim()) return "Informe o nome completo.";
    if (!cpf.trim()) return "Informe o CPF.";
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
    if (!user?.id || user.role !== "Tutor") return;

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append("Name", nome.trim());
      payload.append("Cpf", cpf.trim());
      payload.append("Crmv", user.crmv ?? "");
      payload.append("Telefone", telefone.trim());
      payload.append("Endereço", logradouro.trim());
      if (localPhotoUri) {
        payload.append(
          "Image",
          {
            uri: localPhotoUri,
            name: "profile.jpg",
            type: "image/jpeg",
          } as unknown as Blob,
        );
      }

      const response = await api.post<AuthUser>(
        "/api/users/changeprofile",
        payload,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      const updatedUser = { ...user, ...response.data };
      updateUser(updatedUser);
      setRemoteFotoUrl(updatedUser.imagem ?? null);
      setLocalPhotoUri(null);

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
    } catch (saveError) {
      console.error("Não foi possível atualizar o perfil do tutor.", saveError);
      Alert.alert(
        "Erro",
        "Não foi possível atualizar o perfil. Tente novamente.",
      );
    } finally {
      setSaving(false);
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

  if (user?.role !== "Tutor") {
    return null;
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

          <FormInput
            label="E-mail"
            placeholder="email@gmail.com"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            editable={false}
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
              title={saving ? "Salvando…" : "Salvar"}
              variant="secondary"
              disabled={saving}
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
    overflow: "visible",
    zIndex: 1,
  },
  photoPreview: {
    position: "absolute",
    top: 0,
    left: 0,
    width: 120,
    height: 120,
    borderRadius: Radius.pill,
    zIndex: 0,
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
    zIndex: 2,
    elevation: 4,
  },
  photoLabel: {
    marginTop: Spacing.sm,
    color: Colors.textMuted,
    fontSize: Typography.xs,
  },
  buttonWrapper: {
    marginTop: Spacing.md,
  },
});