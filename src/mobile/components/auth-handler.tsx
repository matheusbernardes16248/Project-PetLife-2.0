import { useAuth } from "@/contexts/authContext";
import { api } from "@/lib/api";
import { getToken, type AuthUser } from "@/lib/authStorage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import Logo from "./ui/logo";

interface AuthHandlerProps {
  children: React.ReactNode;
}

const AuthHandler = ({ children }: AuthHandlerProps) => {
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const { signIn } = useAuth();

  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const token = await getToken();
        if (!token) {
          return;
        }

        const response = await api.get<AuthUser>("/api/users/me");
        if (!active) {
          return;
        }

        const user = response.data;
        await signIn(token, user);
        if (!active) {
          return;
        }

        if (user.hasSelectedRole === false) {
          router.replace("/choose-profile");
        } else if (user.role === "Tutor") {
          router.replace("/tutor");
        } else if (user.role === "Veterinário") {
          router.replace("/vet");
        }
      } catch (error) {
        console.error("Não foi possível restaurar a sessão do usuário.", error);
        if (active) {
          router.replace("/");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void restoreSession();
    return () => {
      active = false;
    };
  }, [router, signIn]);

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
