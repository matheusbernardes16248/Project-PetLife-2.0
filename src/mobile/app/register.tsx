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

interface RegisterResponse {
  token: string;
  user: Omit<AuthUser, "role"> & Partial<Pick<AuthUser, "role">>;
}

export default function RegisterScreen() {
  const router = useRouter();
  const { signIn } = useAuth();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const canSubmit =
    nome.trim().length > 0 &&
    email.trim().length > 0 &&
    senha.length >= MIN_PASSWORD_LEN;

  const handleRegister = async () => {
    setError(null);
    if (!nome.trim()) {
      setError("Informe seu nome.");
      return;
    }
    if (!email.trim()) {
      setError("Informe seu e-mail.");
      return;
    }
    if (senha.length < MIN_PASSWORD_LEN) {
      setError(`A senha deve ter pelo menos ${MIN_PASSWORD_LEN} caracteres.`);
      return;
    }

    setLoading(true);
    try {
      const response = await api.post<RegisterResponse>(
        "/api/users/register",
        {
          name: nome.trim(),
          email: email.trim(),
          password: senha,
          confirmPassword: senha,
        },
      );
      const user: AuthUser = {
        ...response.data.user,
        role: "Tutor",
        hasSelectedRole: false,
      };
      await signIn(response.data.token, user);
      router.replace("/choose-profile");
    } catch (requestError: unknown) {
      const status = isAxiosError(requestError)
        ? requestError.response?.status
        : undefined;
      setError(
        status === 400 || status === 409
          ? "Não foi possível criar a conta. Verifique os dados informados."
          : "Não foi possível conectar ao servidor. Tente novamente.",
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.view, styles.centered]}>
        <GoBackButton />
        <ActivityIndicator size="large" color="#f97316" />
        <Text style={styles.loadingText}>Criando conta…</Text>
      </View>
    );
  }

  return (
    <View style={styles.view}>
      <GoBackButton />
      <GradientBanner
        title="Criar conta"
        subtitle="Preencha seus dados para começar"
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Nome completo</Text>
        <FormInput
          onChangeText={setNome}
          value={nome}
          placeholder="Digite seu nome"
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>E-mail</Text>
        <FormInput
          onChangeText={setEmail}
          value={email}
          placeholder="seu@email"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Senha</Text>
        <FormInput
          secureTextEntry
          onChangeText={setSenha}
          value={senha}
          placeholder={`Mínimo ${MIN_PASSWORD_LEN} caracteres`}
        />
      </View>
      <View style={styles.inputContainer}>
        <GradientButton
          text="Criar conta"
          disabled={!canSubmit}
          handlePress={() => void handleRegister()}
        />
      </View>
      <View>
        <Text
          style={styles.linkedText}
          onPress={() => router.navigate("/login")}
        >
          Já tem conta? Entrar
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
  centered: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
    color: "#333",
  },
  errorText: {
    color: Colors.danger,
    marginHorizontal: 20,
    marginBottom: 10,
    fontSize: Typography.md,
  },
  inputContainer: {
    marginBottom: 20,
    marginLeft: 20,
    marginRight: 20,
  },
  label: {
    fontFamily: FontFamily.body,
    fontSize: Typography.md,
    marginBottom: 5,
  },
  linkedText: {
    fontFamily: FontFamily.body,
    color: Colors.blueDark,
    textAlign: "center",
    marginTop: 20,
  },
});
