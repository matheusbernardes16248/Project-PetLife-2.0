import { useAuth } from "@/contexts/authContext";
import { api, readAccessToken } from "@/lib/api";
import { getToken, type AuthUser } from "@/lib/authStorage";
import {
  homePathForRole,
  isPublicAuthPath,
  isTutor,
  isTutorAreaPath,
  isVeterinario,
  isVetAreaPath,
} from "@/lib/userRole";
import { isAxiosError } from "axios";
import { usePathname, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { View, StyleSheet } from "react-native";
import Logo from "./ui/logo";

interface AuthHandlerProps {
  children: React.ReactNode;
}

const AuthHandler = ({ children }: AuthHandlerProps) => {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;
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
        await signIn(readAccessToken(response.headers) ?? token, user);
        if (!active) {
          return;
        }

        const currentPath = pathnameRef.current || "/";
        if (user.hasSelectedRole === false || (!isTutor(user.role) && !isVeterinario(user.role))) {
          const stayingOnVetOnboarding =
            currentPath === "/onboarding/vet/complete-profile";
          if (currentPath !== "/choose-profile" && !stayingOnVetOnboarding) {
            router.replace("/choose-profile");
          }
          return;
        }

        const home = homePathForRole(user.role);
        if (isPublicAuthPath(currentPath)) {
          router.replace(home);
          return;
        }

        if (isVeterinario(user.role) && isTutorAreaPath(currentPath)) {
          router.replace("/vet");
          return;
        }

        if (isTutor(user.role) && isVetAreaPath(currentPath)) {
          router.replace("/tutor");
        }
      } catch (error) {
        console.error("Não foi possível restaurar a sessão do usuário.", error);
        if (active) {
          const status = isAxiosError(error) ? error.response?.status : undefined;
          router.replace(status === 401 ? "/login" : "/");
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
