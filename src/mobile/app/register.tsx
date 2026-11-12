import GoBackButton from "@/components/go-back-button";
import GradientBanner from "@/components/gradient-banner";
import GradientButton from "@/components/gradient-button";
import { FormInput } from "@/components/ui/input";
import { Colors, FontFamily, Typography } from "@/constants/theme";
import { UserContext, type User } from "@/contexts/userContext";
import { registerNewUser } from "@/lib/registerUserApi";
import { useRouter } from "expo-router";
import { useContext, useState } from "react";
import { ActivityIndicator, StyleSheet, View, Text } from "react-native";

const MIN_PASSWORD_LEN = 5;

function mapCreatedToUser(created: Record<string, unknown>): User {
  return {
    id: String(created.id ?? ""),
    name: String(created.nome ?? created.name ?? ""),
    email: String(created.email ?? ""),
    password: String(created.password ?? ""),
    perfil: created.perfil === "veterinario" ? "veterinario" : "tutor",
    isLoggedIn: Boolean(created.isLoggedIn),
  };
}

export default function RegisterScreen() {
  const router = useRouter();
  const { setUser } = useContext(UserContext);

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
      const created = await registerNewUser({
        nome: nome.trim(),
        email: email.trim(),
        password: senha,
      });
      setUser(mapCreatedToUser(created));
      router.push("/choose-profile");
    } catch (e) {
      if (e instanceof Error && e.message === "EMAIL_TAKEN") {
        setError("Este e-mail já está cadastrado.");
      } else {
        setError(
          "Não foi possível criar a conta. Verifique o json-server e tente novamente.",
        );
      }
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
