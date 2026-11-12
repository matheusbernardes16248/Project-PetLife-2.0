import GoBackButton from "@/components/go-back-button";
import GradientBanner from "@/components/gradient-banner";
import GradientButton from "@/components/gradient-button";
import { FormInput } from "@/components/ui/input";
import { Colors, FontFamily, Typography } from "@/constants/theme";
import { User, UserContext } from "@/contexts/userContext";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { useRouter } from "expo-router";
import { useContext, useState } from "react";
import { StyleSheet, View, Text } from "react-native";

const MIN_PASSWORD_LEN = 5;

export default function LoginScreen() {
  const router = useRouter();
  const { setUser } = useContext(UserContext);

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

  const login = (data: User) => {
    if (password !== data.password) {
      setError("As informações de login que você inseriu estão incorretas.");
      setLoading(false);
      return;
    }
    const base = getJsonServerBaseUrl();
    fetch(`${base}/users/${data.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        isLoggedIn: true,
      }),
    })
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        setUser(data);
        const homeUrl = data.perfil === "tutor" ? "/tutor" : "/vet";
        router.navigate(homeUrl);
      })
      .catch(() => {
        setError(
          "Não foi possível conectar ao servidor. Verifique se o json-server está rodando.",
        );
        setLoading(false);
      });
  };

  const handleLogin = () => {
    setError(null);

    if (!email) {
      setError("O email é obrigatório.");
      return;
    }
    if (!password) {
      setError("A senha é obrigatória.");
      return;
    }

    setLoading(true);
    const base = getJsonServerBaseUrl();
    const q = encodeURIComponent(email);
    fetch(`${base}/users?email=${q}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        if (data.length > 0) {
          login(data[0]);
        } else {
          setLoading(false);
          setError(
            "As informações de login que você inseriu estão incorretas.",
          );
        }
      })
      .catch(() => {
        setError(
          "Não foi possível conectar ao servidor. Verifique se o json-server está rodando.",
        );
        setLoading(false);
      });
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
        />
      </View>
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Senha</Text>
        <FormInput
          secureTextEntry={true}
          onChangeText={setPassword}
          value={password}
          placeholder="Digite sua senha"
        />
      </View>
      <View style={styles.inputContainer}>
        <GradientButton
          disabled={isLoginDisabled}
          text="Entrar"
          handlePress={handleLogin}
        />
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
