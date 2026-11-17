import GoBackButton from "@/components/go-back-button";
import GradientBanner from "@/components/gradient-banner";
import GradientButton from "@/components/gradient-button";
import { FormInput } from "@/components/ui/input";
import { Colors, FontFamily, Typography } from "@/constants/theme";
import { useAuth } from "@/contexts/authContext";
import { api } from "@/lib/api";
import type { AuthUser } from "@/lib/authStorage";
import { isAxiosError } from "axios";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ActivityIndicator, StyleSheet, View, Text } from "react-native";

const MIN_PASSWORD_LEN = 5;

export default function LoginScreen() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isLoginDisabled = !email.length || password.length < MIN_PASSWORD_LEN;

  if (loading)
    return (
      <View>
        <Text>...</Text>
      </View>
    );

  const handleLogin = async () => {
    setError(null);

    if (!email.trim()) {
      setError("O email é obrigatório.");
      return;
    }
    if (!password) {
      setError("A senha é obrigatória.");
      return;
    }
    if (password.length < MIN_PASSWORD_LEN) {
      setError(`A senha deve ter pelo menos ${MIN_PASSWORD_LEN} caracteres.`);
      return;
    }

    setLoading(true);
    try {
      const response = await api.post<{
        token: string;
        user: AuthUser;
      }>("/api/users/login", {
        email: email.trim(),
        password,
      });
      await signIn(response.data.token, response.data.user);
      router.replace(response.data.user.role === "Tutor" ? "/tutor" : "/vet");
    } catch (requestError: unknown) {
      const status = isAxiosError(requestError)
        ? requestError.response?.status
        : undefined;

      setError(
        status === 400 || status === 401
          ? "As informações de login que você inseriu estão incorretas."
          : "Não foi possível conectar ao servidor. Tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.view}>
      <GoBackButton />
      <GradientBanner
        title="Bem-vindo"
        subtitle="Entre para cuidar do seu pet"
      />

      <View style={styles.inputContainer}>
        {error && <Text style={styles.error}>{error}</Text>}
        <Text style={styles.label}>E-mail</Text>
        <FormInput
          onChangeText={setEmail}
          value={email}
          placeholder="seu@email"
          autoCapitalize="none"
          keyboardType="email-address"
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Senha</Text>
        <FormInput
          showPasswordToggle
          secureTextEntry
          onChangeText={setPassword}
          value={password}
          placeholder="Digite sua senha"
        />
      </View>
      <View style={styles.inputContainer}>
        {loading ? (
          <ActivityIndicator
            size="large"
            color={Colors.orangeMedium}
            style={{ marginVertical: 10 }}
          />
        ) : (
          <GradientButton
            disabled={loading}
            text="Entrar"
            handlePress={handleLogin}
          />
        )}
      </View>
      <View>
        <Text
          style={styles.linkedText}
          onPress={() => router.navigate("/register")}
        >
          Não tem conta? Criar agora
        </Text>
      </View>
      <View>
        <Text
          style={styles.linkedText}
          onPress={() => router.navigate("/forgot-password")}
        >
          Esqueceu a senha?
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  view: {
    height: "100%",
    backgroundColor: Colors.white,
  },
  inputContainer: {
    marginBottom: 20,
    marginLeft: 20,
    marginRight: 20,
  },
  label: {
    fontSize: Typography.md,
    fontFamily: FontFamily.body,
    marginBottom: 5,
  },
  error: {
    fontSize: Typography.md,
    marginBottom: 10,
    color: Colors.danger,
  },
  linkedText: {
    fontFamily: FontFamily.body,
    fontSize: Typography.md,
    color: Colors.blueDark,
    textAlign: "center",
    marginTop: 20,
  },
});
