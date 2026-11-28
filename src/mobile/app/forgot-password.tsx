import GradientButton from "@/components/gradient-button";
import GoBackButton from "@/components/go-back-button";
import {
  Colors,
  FontFamily,
  Radius,
  Spacing,
  Typography,
} from "@/constants/theme";
import { FormInput } from "@/components/ui/input";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { isAxiosError } from "axios";
import { api } from "@/lib/api";

const ForgotPasswordScreen = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const handleSubmit = async () => {
    setError(null);
    setSuccess(false);

    const normalizedEmail = email.trim();
    if (!normalizedEmail) {
      setError("Informe seu e-mail.");
      return;
    }

    setLoading(true);
    try {
      await api.post("/api/users/forgotpassword", {
        Email: normalizedEmail,
      });
      setSuccess(true);
    } catch (requestError: unknown) {
      setError(
        isAxiosError(requestError)
          ? "Não foi possível solicitar a recuperação de senha. Tente novamente."
          : "Não foi possível iniciar a recuperação de senha.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.forgotPassword}>
      <GoBackButton style={styles.backButton} />
      <Text style={styles.title}>Esqueceu sua senha?</Text>
      <Text style={styles.subtitle}>
        Informe o e-mail cadastrado para receber o link de redefinição de senha
      </Text>
      {error && <Text style={styles.error}>{error}</Text>}
      {success && (
        <Text style={styles.subtitleDone}>
          Link enviado com sucesso! Verifique sua caixa de entrada.
        </Text>
      )}
      <FormInput
        inputMode="email"
        keyboardType="email-address"
        textContentType="emailAddress"
        placeholder="seu@email.com"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
      />
      <View style={styles.submitButtonWrapper}>
        <GradientButton
          text={loading ? "Enviando..." : "Enviar link"}
          handlePress={handleSubmit}
        />
      </View>
      <Text style={styles.loginText}>
        Lembrou sua senha?{" "}
        <Text style={styles.loginLink} onPress={() => router.replace("/login")}>
          Faça Login
        </Text>
      </Text>
    </View>
  );
};

export default ForgotPasswordScreen;

const styles = StyleSheet.create({
  forgotPassword: {
    backgroundColor: Colors.white,
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: Spacing.xxl,
  },

  backButton: {
    position: "absolute",
    top: "5%",
    left: Spacing.xxl,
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

  title: {
    fontSize: Typography.xxl,
    fontFamily: FontFamily.primary,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },

  subtitle: {
    fontFamily: FontFamily.body,
    textAlign: "center",
    marginBottom: Spacing.xxl,
  },

  subtitleDone: {
    textAlign: "center",
    marginBottom: Spacing.xxl,
    color: Colors.success,
  },

  error: {
    color: Colors.danger,
    textAlign: "center",
    marginBottom: Spacing.md,
  },

  submitButtonWrapper: {
    marginTop: Spacing.xl,
  },

  loginText: {
    textAlign: "center",
    marginTop: Spacing.lg,
    fontFamily: FontFamily.body,
  },

  loginLink: {
    color: Colors.blueDark,
    fontFamily: FontFamily.primary,
  },
});
