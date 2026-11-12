import { StyleSheet, View, Text, } from "react-native";
import GradientButton from "@/components/gradient-button";
import { LinearGradient } from "expo-linear-gradient";
import { FormInput } from "@/components/ui/input";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { AsteriskIcon } from "@/components/icons";
import { Colors, FontFamily, Spacing, Typography, Radius } from "@/constants/theme";

const base = getJsonServerBaseUrl();

const MIN_PASSWORD_LEN = 5;

type User = {
  id: string;
  email: string;
  password: string;
  recoveryToken?: string | null;
  recoveryTokenExpiresAt?: string | null;
};

const PublicChangePasswordScreen = () => {
  const router = useRouter();
  const { hash } = useLocalSearchParams<{ hash: string }>();

  const [newPassword, setNewPassword] = useState("");
  const [newPasswordConfirmation, setNewPasswordConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const findUserByRecoveryToken = async () => {
    const response = await fetch(
      `${base}/users?recoveryToken=${encodeURIComponent(hash)}`,
    );

    if (!response.ok) {
      throw new Error(`Erro ao validar token. HTTP ${response.status}`);
    }

    const users: User[] = await response.json();

    return users[0] ?? null;
  };

  const handleSubmit = async () => {
    try {
      setError(null);
      setLoading(true);

      if (!hash) {
        setError("Link inválido.");
        return;
      }

      if (newPassword.length < MIN_PASSWORD_LEN) {
        setError(`A senha deve ter pelo menos ${MIN_PASSWORD_LEN} caracteres.`);
        return;
      }

      if (newPassword !== newPasswordConfirmation) {
        setError("As senhas não conferem.");
        return;
      }

      const user = await findUserByRecoveryToken();

      if (!user) {
        setError("Link inválido ou expirado.");
        return;
      }

      if (!user.recoveryTokenExpiresAt) {
        setError("Link inválido ou expirado.");
        return;
      }

      const tokenExpired =
        new Date(user.recoveryTokenExpiresAt).getTime() < Date.now();

      if (tokenExpired) {
        setError("Este link expirou. Solicite uma nova recuperação de senha.");
        return;
      }

      const updateResponse = await fetch(`${base}/users/${user.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          password: newPassword,
          recoveryToken: null,
          recoveryTokenExpiresAt: null,
        }),
      });

      if (!updateResponse.ok) {
        throw new Error(`Erro ao alterar senha. HTTP ${updateResponse.status}`);
      }

      setDone(true);
    } catch (err) {
      console.log(err);

      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível redefinir a senha.",
      );
    } finally {
      setLoading(false);
    }
  };

   if (loading) {
    return <Text style={styles.loading}>...</Text>;
  }

  return (
    <View style={styles.changePassword}>

       <LinearGradient
        style={styles.gradientIcon}
        colors={[Colors.orangeMedium, Colors.pinkMedium]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1.5, y: 2 }}
        locations={[0.01, 0.5]}
      >
         <AsteriskIcon />

      </LinearGradient>

      <Text style={styles.title}>Redefinição de senha</Text>

      <Text style={done ? styles.subtitleDone : styles.subtitle}>
        {done
          ? "Senha redefinida com sucesso!"
          : "Preencha os campos abaixo com sua nova senha"}
      </Text>

      {error && <Text style={styles.error}>{error}</Text>}

      {!done && (
        <>
          <FormInput
            placeholder="******"
            label="Nova senha"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />

          <FormInput
            placeholder="******"
            label="Confirmação"
            value={newPasswordConfirmation}
            onChangeText={setNewPasswordConfirmation}
            secureTextEntry
          />
        </>
      )}

      <View style={styles.submitButtonWrapper}>
        <GradientButton
          text={done ? "Voltar para o login" : "Redefinir"}
          handlePress={done ? () => router.replace("/login") : handleSubmit}
        />
      </View>

      {!done && (
        <Text style={styles.loginText}>
          Lembrou sua senha?{" "}
          <Text style={styles.loginLink} onPress={() => router.replace("/login")}>
            Faça Login
          </Text>
        </Text>
      )}
    </View>
  );
};

export default PublicChangePasswordScreen;

const styles = StyleSheet.create({
  loading: {
    position: "absolute",
    top: "50%",
    left: "50%",
  },
  changePassword: {
    margin: Spacing.xxl,
    flex: 1,
    justifyContent: "center",
  },
  title: {
    fontSize: Typography.xxl,
    fontFamily: FontFamily.primary,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  subtitle: {
    textAlign: "center",
    marginBottom: Spacing.xxl,
  },
  subtitleDone: {
    textAlign: "center",
    marginBottom: Spacing.xxl,
    color: Colors.success,
  },
  submitButtonWrapper: {
    marginTop: Spacing.xl,
  },
  error: {
    color: Colors.danger,
    textAlign: "center",
    marginBottom: Spacing.md,
  },
  gradientIcon: {
  width: 65,
  height: 65,
  borderRadius: Radius.lg,
  marginBottom: Spacing.md,
  alignSelf: "center",
  alignItems: "center",
  justifyContent: "center",
},
  loginText: {
    textAlign: "center",
    marginTop: Spacing.lg,
  },
  loginLink: {
    color: Colors.blueDark,
    fontFamily: FontFamily.primary,
  },
});
