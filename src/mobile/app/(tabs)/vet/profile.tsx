import React, { useCallback, useContext, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useFocusedReload } from "@/hooks/use-focused-reload";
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
import { ConfirmationModal } from "@/components/ui/confirmationModal";
import { KeyRound, LogOut, SquarePen, Stethoscope, Trash2 } from "@/lib/lucide";
import type { LucideIcon } from "lucide-react-native";
import { UserContext } from "@/contexts/userContext";
import {
  fetchVetProfileScreenData,
  type VetProfileScreenData,
} from "@/lib/vetHomeData";
import { logout } from "@/lib/logoutUserApi";
import { deleteUser } from "@/lib/deleteUserApi";

const EMPTY_PROFILE: VetProfileScreenData = {
  displayName: "—",
  birthDate: "—",
  crmv: "—",
  cnpj: "—",
  workAddress: "—",
  email: "—",
  phone: "—",
  notificationCount: 0,
};

export default function ProfileVetScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user, setUser } = useContext(UserContext);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [profile, setProfile] = useState<VetProfileScreenData>(EMPTY_PROFILE);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(
    async (options?: { showSpinner?: boolean }) => {
      if (!user?.id) {
        setProfile(EMPTY_PROFILE);
        setLoadError(null);
        setLoading(false);
        return;
      }
      const showSpinner = options?.showSpinner ?? true;
      if (showSpinner) setLoading(true);
      setLoadError(null);
      try {
        const data = await fetchVetProfileScreenData(user.id);
        setProfile(data);
      } catch {
        setLoadError(
          "Não foi possível carregar o perfil. Verifique o json-server.",
        );
        setProfile({
          ...EMPTY_PROFILE,
          displayName: user.name?.trim() ? user.name : "—",
          email: user.email?.trim() ? user.email : "—",
        });
      } finally {
        if (showSpinner) setLoading(false);
      }
    },
    [user?.id, user?.name, user?.email],
  );

  const handleLogout = () => {
    setUser(null);
    setShowLogoutModal(false);
    router.replace("/login");
  };

  useFocusedReload(load, user?.id);

  return (
    <>
      <StatusBar style="dark" />
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.homeHeaderWrapper}>
          <HomeHeader />
        </View>

        {loading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={Colors.blueMedium} />
          </View>
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            {loadError ? (
              <View style={styles.errorBanner}>
                <Text style={styles.errorText}>{loadError}</Text>
                <Pressable
                  onPress={() => void load({ showSpinner: true })}
                  style={styles.retryBtn}
                >
                  <Text style={styles.retryText}>Tentar novamente</Text>
                </Pressable>
              </View>
            ) : null}

            <LinearGradient
              colors={["#0CBBA0", "#1D64F2"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.userCard}
            >
              <View style={styles.userIconCircle}>
                <Stethoscope size={IconSize.xl * 1.2} color={Colors.info} />
              </View>
              <Text style={styles.userName} numberOfLines={2}>
                {profile.displayName}
              </Text>
            </LinearGradient>

            <Card style={styles.infoCard}>
              <CardTitle style={{ marginBottom: Spacing.lg }}>
                Informações Profissionais
              </CardTitle>
              <CardContent style={{ gap: Spacing.md, paddingHorizontal: 0 }}>
                <InfoRow label="Nome Completo" value={profile.displayName} />
                <InfoRow label="Data de Nascimento" value={profile.birthDate} />
                <InfoRow label="CRMV" value={profile.crmv} />
                <InfoRow label="CNPJ" value={profile.cnpj} />
                <InfoRow
                  label="Endereço de Trabalho"
                  value={profile.workAddress}
                />
                <InfoRow label="E-mail" value={profile.email} />
                <InfoRow label="Telefone" value={profile.phone} />
              </CardContent>
            </Card>

            <View style={styles.actionGroup}>
              <GradientButton
                title="Editar Perfil"
                icon={SquarePen}
                colors={["#0CBBA0", "#1D64F2"]}
                onPress={() =>
                  router.push({
                    pathname: "/onboarding/vet/complete-profile",
                    params: { isEditing: "true" },
                  })
                }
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
                title="Excluir Conta"
                icon={Trash2}
                variant="destructive"
                iconColor={Colors.white}
                onPress={() => setShowDeleteModal(true)}
              />

              <ActionButton
                title="Sair"
                icon={LogOut}
                variant="info"
                onPress={() => setShowLogoutModal(true)}
              />
            </View>
          </ScrollView>
        )}
      </View>

      <ConfirmationModal
        visible={showDeleteModal}
        title="Excluir Conta"
        description="Tem certeza que deseja excluir sua conta de Veterinário? Esta ação é permanente e você perderá todos os seus dados."
        confirmLabel="Excluir"
        confirmVariant="destructive"
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={() => {
          deleteUser(handleLogout, user?.id);
        }}
      />

      <ConfirmationModal
        visible={showLogoutModal}
        title="Sair do App"
        description="Deseja realmente encerrar sua sessão no Pet Life?"
        confirmLabel="Sair"
        confirmVariant="default"
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={() => {
          logout(handleLogout, user?.id);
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
  loadingWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  errorBanner: {
    padding: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: "#fef2f2",
    borderWidth: 1,
    borderColor: "#fecaca",
    gap: Spacing.sm,
  },
  errorText: {
    fontSize: Typography.sm,
    color: "#b91c1c",
  },
  retryBtn: {
    alignSelf: "flex-start",
    paddingVertical: Spacing.xs,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.blueMedium,
    borderRadius: Radius.md,
  },
  retryText: {
    color: Colors.white,
    fontWeight: "700",
    fontSize: Typography.xs,
  },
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
