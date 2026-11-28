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
import * as DocumentPicker from "expo-document-picker";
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
import { useAuth } from "@/contexts/authContext";
import { api } from "@/lib/api";
import type { AuthUser } from "@/lib/authStorage";

export default function ProfileVetScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const isEditing = params.isEditing === "true";
  const { user, updateUser } = useAuth();

  const userId = user?.id;
  const userRole = user?.role;

  const [nome, setNome] = useState(user?.name ?? "");
  const [crmv, setCrmv] = useState(user?.crmv ?? "");
  const [logradouro, setLogradouro] = useState(user?.endereço ?? "");
  const [telefone, setTelefone] = useState(user?.telefone ?? "");

  const [saving, setSaving] = useState(false);
  const [remoteFotoUrl, setRemoteFotoUrl] = useState<string | null>(
    user?.imagem ?? null,
  );
  const [localPhotoUri, setLocalPhotoUri] = useState<string | null>(null);
  const [crmvDocumentUri, setCrmvDocumentUri] = useState<string | null>(null);
  const [crmvDocumentName, setCrmvDocumentName] = useState<string | null>(null);
  const [crmvDocumentType, setCrmvDocumentType] = useState<string>("application/pdf");

  useEffect(() => {
    if (!userId) {
      router.replace("/login");
      return;
    }
    if (userRole !== "Veterinário") {
      router.replace(userRole === "Tutor" ? "/tutor" : "/choose-profile");
    }
  }, [userId, userRole, router]);

  const pickFromLibrary = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert(
        "Permissão",
        "Permita o acesso às fotos nas configurações do dispositivo.",
      );
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled) {
      setLocalPhotoUri(result.assets[0].uri);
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
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled) {
      setLocalPhotoUri(result.assets[0].uri);
    }
  };

  const openPhotoChooser = () => {
    Alert.alert("Foto de perfil", undefined, [
      { text: "Tirar foto", onPress: () => void takePhoto() },
      { text: "Escolher da galeria", onPress: () => void pickFromLibrary() },
      { text: "Cancelar", style: "cancel" },
    ]);
  };

  const pickCrmvDocument = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/jpeg", "image/png"],
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset) return;
    setCrmvDocumentUri(asset.uri);
    setCrmvDocumentName(asset.name);
    setCrmvDocumentType(asset.mimeType ?? "application/pdf");
  };

  const validate = (): string | null => {
    if (!nome.trim()) return "Informe o nome completo.";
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
    if (!user?.id || user.role !== "Veterinário") return;

    setSaving(true);
    try {
      const payload = new FormData();
      payload.append("Name", nome.trim());
      payload.append("Cpf", user.cpf ?? "");
      payload.append("Crmv", crmv.trim());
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
      if (crmvDocumentUri) {
        payload.append(
          "CrmvDocument",
          {
            uri: crmvDocumentUri,
            name: crmvDocumentName ?? "comprovante-crmv.pdf",
            type: crmvDocumentType,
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
      setCrmvDocumentUri(null);
      setCrmvDocumentName(null);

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
    } catch (saveError) {
      console.error(
        "Não foi possível atualizar o perfil do veterinário.",
        saveError,
      );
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
        formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 6)}-${cleaned.slice(6, 10)}`;
      } else {
        formatted = `(${cleaned.slice(0, 2)}) ${cleaned.slice(2, 7)}-${cleaned.slice(7, 11)}`;
      }
    }
    setTelefone(formatted);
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

  if (user?.role !== "Veterinário") {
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
                ? "Atualize suas informações profissionais."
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
                  source={{ uri: localPhotoUri ?? remoteFotoUrl ?? undefined }}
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
                <Feather name="camera" size={IconSize.sm} color={Colors.white} />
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
              onPress={() => void pickCrmvDocument()}
            >
              <Feather
                name="upload"
                size={IconSize.lg}
                color={Colors.textLight}
                style={styles.uploadIcon}
              />
              <Text style={styles.uploadText}>
                {crmvDocumentName ?? "Fazer upload do documento"}
              </Text>
            </TouchableOpacity>
          </View>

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
    backgroundColor: Colors.info,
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
  inputGroup: { marginBottom: Spacing.lg },
  label: {
    fontSize: Typography.sm,
    fontWeight: "600",
    color: Colors.black,
    marginBottom: Spacing.xs,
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
