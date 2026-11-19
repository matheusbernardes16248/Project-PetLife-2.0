import GoBackButton from "@/components/go-back-button";
import ProfileCard from "@/components/profile-card";
import { Colors, FontFamily, Typography } from "@/constants/theme";
import { useAuth } from "@/contexts/authContext";
import { api } from "@/lib/api";
import type { AuthUser } from "@/lib/authStorage";
import { isAxiosError } from "axios";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert, StyleSheet, View, Text } from "react-native";

interface RegisterRoleResponse {
  token: string;
  user: AuthUser;
}

const ChooseProfileScreen = () => {
  const router = useRouter();
  const { user, signIn } = useAuth();
  const [busy, setBusy] = useState(false);

  const applyPerfilAndNavigate = async (perfil: "tutor" | "veterinario") => {
    if (!user) {
      Alert.alert("Sessão expirada", "Entre novamente para continuar.");
      router.replace("/login");
      return;
    }

    setBusy(true);
    try {
      const role = perfil === "tutor" ? "Tutor" : "Veterinário";
      const response = await api.post<RegisterRoleResponse>(
        "/api/users/registerrole",
        JSON.stringify(role),
      );
      await signIn(response.data.token, response.data.user);

      router.push(
        perfil === "tutor"
          ? ("/onboarding/tutor/complete-profile" as never)
          : ("/onboarding/vet/complete-profile" as never),
      );
    } catch (requestError: unknown) {
      console.error("Não foi possível salvar o perfil selecionado.", requestError);
      Alert.alert(
        "Erro",
        isAxiosError(requestError) && requestError.response?.status === 401
          ? "Sua sessão expirou. Entre novamente."
          : "Não foi possível salvar o perfil. Tente novamente.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.chooseProfile}>
      <GoBackButton />
      <Text style={styles.chooseProfileTitle}>Qual é o seu perfil?</Text>
      <Text style={styles.chooseProfileSubtitle}>
        Selecione como você vai usar o Pet Life
      </Text>
      <ProfileCard
        type="tutor"
        handlePress={() => {
          if (!busy) void applyPerfilAndNavigate("tutor");
        }}
      />
      <ProfileCard
        type="vet"
        handlePress={() => {
          if (!busy) void applyPerfilAndNavigate("veterinario");
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  chooseProfile: {
    backgroundColor: Colors.white,
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },
  chooseProfileTitle: {
    marginBottom: 13,
    fontFamily: FontFamily.primary,
    fontSize: Typography.xxxl,
  },
  chooseProfileSubtitle: {
    fontFamily: FontFamily.body,
    fontSize: Typography.md,
    marginBottom: 35,
  },
});

export default ChooseProfileScreen;
