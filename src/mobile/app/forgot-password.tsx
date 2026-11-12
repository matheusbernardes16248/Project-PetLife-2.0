import GradientButton from "@/components/gradient-button";
import GoBackButton from "@/components/go-back-button";
import { AsteriskIcon } from "@/components/icons";
import {
  Colors,
  FontFamily,
  Radius,
  Spacing,
  Typography,
} from "@/constants/theme";
import { LinearGradient } from "expo-linear-gradient";
import { FormInput } from "@/components/ui/input";
import { useRouter } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { send, EmailJSResponseStatus } from "@emailjs/react-native";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import * as Crypto from "expo-crypto";

const base = getJsonServerBaseUrl();

type User = {
  id: string;
  email: string;
  recoveryToken?: string;
  recoveryTokenExpiresAt?: string | null;
};

const RECOVERY_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hora

const ForgotPasswordScreen = () => {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  const sendEmail = async (toEmail: string, resetLink: string) => {
    try {
      const response = await send(
        "service_exmnklb",
        "template_ispribz",
        {
          email: toEmail,
          reset_link: resetLink,
          message: `Acesse o link para redefinir sua senha: ${resetLink}`,
        },
        {
          publicKey: "T2NGOJu6_Sov4tVAE",
        },
      );

      if (response.status === 200) {
        console.log("email enviado com sucesso");
      }
    } catch (err) {
      if (err instanceof EmailJSResponseStatus) {
        console.log("EmailJS Request Failed...", err);
      }

      console.log("ERROR", err);
      throw new Error("Não foi possível enviar o e-mail.");
    }
  };

  const handleSubmit = async () => {
    try {
      setError(null);
      setSuccess(false);
      setLoading(true);

      const normalizedEmail = email.trim().toLowerCase();

      if (!normalizedEmail) {
        setError("Informe seu e-mail.");
        return;
      }

      const usersResponse = await fetch(
        `${base}/users?email=${encodeURIComponent(normalizedEmail)}`,
      );

      if (!usersResponse.ok) {
        throw new Error(`Erro ao buscar usuário. HTTP ${usersResponse.status}`);
      }

      const users: User[] = await usersResponse.json();

      if (!users.length) {
        setError("E-mail não cadastrado.");
        return;
      }

      const user = users[0];
      const recoveryToken = Crypto.randomUUID();
      const recoveryTokenExpiresAt = new Date(
        Date.now() + RECOVERY_TOKEN_TTL_MS,
      ).toISOString();

      const updateResponse = await fetch(`${base}/users/${user.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          recoveryToken,
          recoveryTokenExpiresAt,
        }),
      });

      if (!updateResponse.ok) {
        throw new Error(`Erro ao salvar token. HTTP ${updateResponse.status}`);
      }

      const resetLink = `https://cicamodica.github.io/petlife-reset-page/?token=${encodeURIComponent(
        recoveryToken,
      )}`;

      console.log("Link de recuperação:", resetLink);

      await sendEmail(normalizedEmail, resetLink);

      setSuccess(true);
    } catch (err) {
      console.log(err);
      setError(
        err instanceof Error
          ? err.message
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
