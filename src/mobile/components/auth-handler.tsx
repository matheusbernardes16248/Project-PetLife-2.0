import { User, UserContext } from "@/contexts/userContext";
import { getToken, getUser } from "@/lib/authStorage";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { useRouter } from "expo-router";
import { useContext, useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import Logo from "./ui/logo";

interface AuthHandlerProps {
  children: React.ReactNode;
}

const AuthHandler = ({ children }: AuthHandlerProps) => {
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const { setUser } = useContext(UserContext);

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        // 1. Verifica se há sessão salva persistida (token e usuário)
        const [savedUser, savedToken] = await Promise.all([
          getUser(),
          getToken(),
        ]);

        if (active && savedUser && savedToken) {
          const roleLower = String(savedUser.role || "").toLowerCase();
          const perfil: "tutor" | "veterinario" = roleLower.includes("vet")
            ? "veterinario"
            : "tutor";

          const userObj: User = {
            id: String(savedUser.id),
            name: savedUser.name,
            email: savedUser.email,
            isLoggedIn: true,
            perfil,
            password: "",
          };

          setUser(userObj);

          if (savedUser.hasSelectedRole === false) {
            router.replace("/choose-profile");
          } else {
            const homeUrl = perfil === "tutor" ? "/tutor" : "/vet";
            router.replace(homeUrl);
          }
          return;
        }

        // 2. Fallback: verifica se há sessão ativa no json-server legado
        const base = getJsonServerBaseUrl();
        const res = await fetch(`${base}/users`);
        if (active && res.ok) {
          const data = await res.json();
          const loggedUser = Array.isArray(data)
            ? data.find((u: User) => u.isLoggedIn === true)
            : null;

          if (loggedUser) {
            setUser(loggedUser);
            const homeUrl = loggedUser.perfil === "tutor" ? "/tutor" : "/vet";
            router.replace(homeUrl);
            return;
          }
        }
      } catch {
        // Em caso de falha de conexão, continua para a tela pública
      } finally {
        if (active) {
          setLoading(false);
        }
      }

      if (active) {
        router.navigate("/");
      }
    };

    checkSession();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <View style={styles.authHandler}>
        <Logo />
      </View>
    );
  }

  return children;
};

const styles = StyleSheet.create({
  authHandler: {
    position: "absolute",
    top: "40%",
    left: "50%",
    transform: [{ translateX: "-50%" }],
  },
});

export default AuthHandler;
