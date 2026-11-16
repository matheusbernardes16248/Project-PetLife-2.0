import GoBackButton from "@/components/go-back-button";
import GradientBanner from "@/components/gradient-banner";
import GradientButton from "@/components/gradient-button";
import { FormInput } from "@/components/ui/input";
import { Colors, FontFamily, Typography } from "@/constants/theme";
import { User, UserContext } from "@/contexts/userContext";
import api, { getApiBaseUrl } from "@/lib/api";
import { saveToken, saveUser } from "@/lib/authStorage";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { useRouter } from "expo-router";
import { useContext, useState } from "react";
import { ActivityIndicator, Alert, StyleSheet, View, Text } from "react-native";

const MIN_PASSWORD_LEN = 5;

export default function LoginScreen() {
  const router = useRouter();
  const { setUser } = useContext(UserContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const goAfterLogin = (url: string) => {
    Alert.alert("Login realizado", "Você entrou com sucesso.", [
      { text: "OK", onPress: () => router.replace(url) },
    ]);
  };

  const handleLogin = async () => {
    setError(null);

    const emailTrim = email.trim();
    if (!emailTrim) {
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
      // 1. Tenta autenticar na API principal .NET (PetLife.Api)
      const response = await api.post("/api/users/login", {
        email: emailTrim,
        password: password,
      });

      if (response.data?.token && response.data?.user) {
        const { token, user: userDto } = response.data;
        await saveToken(token);
        await saveUser(userDto);

        const roleLower = String(userDto.role || "").toLowerCase();
        const perfil: "tutor" | "veterinario" = roleLower.includes("vet")
          ? "veterinario"
          : "tutor";

        const userContextObj: User = {
          id: String(userDto.id),
          name: userDto.name,
          email: userDto.email || emailTrim,
          isLoggedIn: true,
          perfil,
          password: "",
        };

        setUser(userContextObj);

        if (userDto.hasSelectedRole === false) {
          goAfterLogin("/choose-profile");
        } else {
          goAfterLogin(perfil === "tutor" ? "/tutor" : "/vet");
        }
        return;
      }

      setError("Não foi possível entrar. Tente novamente.");
    } catch (err: any) {
      // Se a API retornou credenciais inválidas (400 ou 401)
      if (err.response?.status === 400 || err.response?.status === 401) {
        const message =
          err.response?.data?.message ||
          err.response?.data?.Message ||
          "E-mail ou senha incorretos.";
        setError(message);
        return;
      }

      // Se falhou por erro de conexão (ex.: backend .NET offline), tenta fallback para o json-server legado
      try {
        const base = getJsonServerBaseUrl();
        const q = encodeURIComponent(emailTrim);
        const res = await fetch(`${base}/users?email=${q}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data) && data.length > 0) {
            const foundUser = data[0];
            if (foundUser.password === password) {
              await fetch(`${base}/users/${foundUser.id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isLoggedIn: true }),
              }).catch(() => {});

              await saveUser({
                id: String(foundUser.id),
                name: foundUser.name || foundUser.nome,
                email: foundUser.email,
                role: foundUser.perfil === "veterinario" ? "Veterinário" : "Tutor",
              });

              setUser(foundUser);
              goAfterLogin(foundUser.perfil === "tutor" ? "/tutor" : "/vet");
              return;
            }

            setError("As informações de login que você inseriu estão incorretas.");
            return;
          }
        }
      } catch {
        // Ignora erro do fallback
      }

      setError(
        `Não foi possível conectar ao servidor. Verifique se o backend está em execução. Tentativa em ${getApiBaseUrl()}.`,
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
