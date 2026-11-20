import { useEffect, useState } from "react";
import {
  Alert,
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  Colors,
  Radius,
  Spacing,
  Typography,
  IconSize,
} from "@/constants/theme";
import { HomeHeader } from "@/components/home-header";
import { Card, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FormInput } from "@/components/form-input";
import { ConfirmationModal } from "@/components/ui/confirmationModal";
import { KeyRound, LogOut, SquarePen, Stethoscope, Trash2, User } from "@/lib/lucide";
import type { LucideIcon } from "lucide-react-native";
import { deleteUser } from "@/lib/deleteUserApi";
import { useAuth } from "@/contexts/authContext";
import { api, persistUserFromResponse } from "@/lib/api";
import type { AuthUser } from "@/lib/authStorage";
import { isTutor, isVeterinario, profilePathForRole } from "@/lib/userRole";

type ProfileForm = {
  name: string;
  crmv: string;
  phone: string;
  address: string;
};

export default function ProfileVetScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, updateUser, signIn, signOut } = useAuth();

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showSwitchAccountModal, setShowSwitchAccountModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [localPhotoUri, setLocalPhotoUri] = useState<string | null>(null);
  const [form, setForm] = useState<ProfileForm>({
    name: "",
    crmv: "",
    phone: "",
    address: "",
  });

  useEffect(() => {
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!isVeterinario(user.role)) {
      router.replace(
        isTutor(user.role) ? profilePathForRole("Tutor") : "/choose-profile",
      );
    }
  }, [user, router]);

  const startEditing = () => {
    setLocalPhotoUri(null);
    setForm({
      name: user?.name ?? "",
      crmv: user?.crmv ?? "",
      phone: user?.telefone ?? "",
      address: user?.endereço ?? "",
    });
    setIsEditing(true);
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

  const handleSaveProfile = async () => {
    if (!user) {
      Alert.alert("Erro", "Usuário não autenticado.");
      return;
    }

    const name = form.name.trim();
    const crmv = form.crmv.trim();
    const phone = form.phone.trim();
    const address = form.address.trim();
    if (!name || !crmv || !phone || !address) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha nome, CRMV, telefone e endereço.",
      );
      return;
    }
    if (crmv.replace(/[^0-9]/g, "").length < 4) {
      Alert.alert(
        "Campos obrigatórios",
        "O CRMV deve ter pelo menos 4 dígitos numéricos (Ex: MG-0001).",
      );
      return;
    }

    const payload = new FormData();
    payload.append("Name", name);
    payload.append("Cpf", user.cpf ?? "");
    payload.append("Crmv", crmv);
    payload.append("Telefone", phone);
    payload.append("Endereço", address);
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

    setSaving(true);
    try {
      const response = await api.post<AuthUser>(
        "/api/users/changeprofile",
        payload,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      await persistUserFromResponse(user, response, updateUser, signIn);
      setLocalPhotoUri(null);
      setIsEditing(false);
      Alert.alert("Perfil atualizado", "Seus dados foram salvos.");
    } catch (error) {
      console.error("Não foi possível atualizar o perfil veterinário.", error);
      Alert.alert(
        "Erro",
        "Não foi possível atualizar o perfil. Tente novamente.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    signOut();
    router.replace("/");
  };

  return (
    <>
      <StatusBar style="dark" />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.homeHeaderWrapper}>
          <HomeHeader />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <LinearGradient
            colors={["#0CBBA0", "#1D64F2"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.userCard}
          >
            <TouchableOpacity
              style={styles.userIconCircle}
              onPress={openPhotoChooser}
              disabled={!isEditing || saving}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel="Alterar foto de perfil"
            >
              {localPhotoUri || user?.imagem ? (
                <Image
                  source={{ uri: localPhotoUri ?? user?.imagem ?? undefined }}
                  style={styles.userAvatarImage}
                  contentFit="cover"
                />
              ) : (
                <Stethoscope size={IconSize.xl * 1.2} color={Colors.info} />
              )}
              {isEditing && (
                <View style={styles.photoEditBadge}>
                  <Feather
                    name="camera"
                    size={IconSize.xs}
                    color={Colors.white}
                  />
                </View>
              )}
            </TouchableOpacity>
            <Text style={styles.userName} numberOfLines={2}>
              {user?.name || "—"}
            </Text>
          </LinearGradient>

          <Card style={styles.infoCard}>
            <CardTitle style={{ marginBottom: Spacing.lg }}>
              {isEditing ? "Editar Informações" : "Informações Profissionais"}
            </CardTitle>
            <CardContent style={{ gap: Spacing.md, paddingHorizontal: 0 }}>
              {isEditing ? (
                <>
                  <FormInput
                    label="Nome Completo"
                    placeholder="Seu nome completo"
                    value={form.name}
                    onChangeText={(name) =>
                      setForm((current) => ({ ...current, name }))
                    }
                    editable={!saving}
                  />
                  <FormInput
                    label="CRMV"
                    placeholder="CRMV-SP 00000"
                    value={form.crmv}
                    onChangeText={(crmv) =>
                      setForm((current) => ({ ...current, crmv }))
                    }
                    editable={!saving}
                  />
                  <FormInput
                    label="Telefone"
                    placeholder="(00) 00000-0000"
                    value={form.phone}
                    onChangeText={(phone) =>
                      setForm((current) => ({ ...current, phone }))
                    }
                    keyboardType="phone-pad"
                    editable={!saving}
                  />
                  <FormInput
                    label="Endereço de Trabalho"
                    placeholder="Rua, número, bairro, cidade, estado"
                    value={form.address}
                    onChangeText={(address) =>
                      setForm((current) => ({ ...current, address }))
                    }
                    editable={!saving}
                  />
                  <InfoRow label="E-mail" value={user?.email || ""} />
                  <Button
                    title={saving ? "Salvando..." : "Salvar alterações"}
                    variant="secondary"
                    disabled={saving}
                    onPress={() => void handleSaveProfile()}
                  />
                  <Button
                    title="Cancelar"
                    variant="outline"
                    disabled={saving}
                    onPress={() => {
                      setLocalPhotoUri(null);
                      setIsEditing(false);
                    }}
                  />
                </>
              ) : (
                <>
                  <InfoRow label="Nome Completo" value={user?.name || ""} />
                  <InfoRow label="CRMV" value={user?.crmv || ""} />
                  <InfoRow label="E-mail" value={user?.email || ""} />
                  <InfoRow label="Telefone" value={user?.telefone || ""} />
                  <InfoRow
                    label="Endereço de Trabalho"
                    value={user?.endereço || ""}
                  />
                </>
              )}
            </CardContent>
          </Card>

          <View style={styles.actionGroup}>
            {!isEditing ? (
              <GradientButton
                title="Editar Perfil"
                icon={SquarePen}
                colors={["#0CBBA0", "#1D64F2"]}
                onPress={startEditing}
              />
            ) : null}
            <ActionButton
              title="Trocar tipo de conta"
              icon={User}
              variant="outline"
              onPress={() => setShowSwitchAccountModal(true)}
            />
            <ActionButton
              title="Alterar senha"
              icon={KeyRound}
              variant="outline"
              iconColor={Colors.danger}
              onPress={() =>
                router.navigate("/shared/account/change-password")
              }
            />
            <ActionButton
              title="Sair"
              icon={LogOut}
              variant="info"
              onPress={() => setShowLogoutModal(true)}
            />
          </View>
        </ScrollView>
      </View>

      <ConfirmationModal
        visible={showLogoutModal}
        title="Sair do App"
        description="Deseja realmente encerrar sua sessão no Pet Life?"
        confirmLabel="Sair"
        confirmVariant="default"
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={() => {
          handleLogout();
        }}
      />
      <ConfirmationModal
        visible={showSwitchAccountModal}
        title="Trocar tipo de conta"
        description="Você vai escolher entre tutor e veterinário. Isso altera o modo de uso do app."
        confirmLabel="Continuar"
        confirmVariant="default"
        onCancel={() => setShowSwitchAccountModal(false)}
        onConfirm={() => {
          setShowSwitchAccountModal(false);
          router.push("/choose-profile");
        }}
      />
    </>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value || "—"}</Text>
    </View>
  );
}

function ActionButton({
  title,
  icon: Icon,
  variant,
  iconColor,
  onPress,
}: {
  title: string;
  icon: LucideIcon;
  variant?: "outline" | "default" | "destructive" | "info";
  iconColor?: string;
  onPress?: () => void;
}) {
  const defaultIconColor =
    variant === "outline" ? Colors.default : Colors.white;
  return (
    <Button
      title={title}
      variant={variant || "default"}
      size="lg"
      onPress={onPress}
      leftIcon={
        <Icon size={IconSize.md} color={iconColor || defaultIconColor} />
      }
    />
  );
}

function GradientButton({
  title,
  icon: Icon,
  colors,
  onPress,
}: {
  title: string;
  icon: LucideIcon;
  colors: readonly [string, string, ...string[]];
  onPress?: () => void;
}) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <LinearGradient
        colors={colors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradientButton}
      >
        <View style={styles.buttonContent}>
          <Icon size={IconSize.md} color={Colors.white} />
          <Text style={styles.gradientButtonText}>{title}</Text>
        </View>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.white },
  homeHeaderWrapper: {
    paddingHorizontal: Spacing.xl,
  },
  scrollContent: { padding: Spacing.xl, gap: Spacing.xxl },
  userCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: Spacing.xl,
    borderRadius: Radius.lg,
    gap: Spacing.lg,
  },
  userIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    position: "relative",
  },
  userAvatarImage: {
    width: 64,
    height: 64,
    borderRadius: 32,
  },
  photoEditBadge: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: 24,
    height: 24,
    borderRadius: Radius.pill,
    backgroundColor: Colors.info,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.white,
  },
  userName: {
    flex: 1,
    fontSize: Typography.lg,
    fontWeight: "700",
    color: Colors.white,
  },
  infoCard: {
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    padding: Spacing.lg,
  },
  infoRow: { gap: Spacing.xxs },
  infoLabel: { fontSize: Typography.xs, color: Colors.textMuted },
  infoValue: {
    fontSize: Typography.sm,
    color: Colors.black,
    fontWeight: "500",
  },
  actionGroup: { gap: Spacing.md },
  gradientButton: {
    minHeight: 52,
    borderRadius: Radius.sm,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  gradientButtonText: {
    color: Colors.white,
    fontSize: Typography.sm,
    fontWeight: "600",
  },
});
