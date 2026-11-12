import { User, UserContext } from "@/contexts/userContext";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { useRouter } from "expo-router";
import { useContext, useEffect, useState } from "react";
import { View, StyleSheet } from "react-native";
import Logo from "./ui/logo";

interface AuthHandler {
  children: React.ReactNode;
}

const AuthHandler = ({ children }: AuthHandler) => {
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const { setUser } = useContext(UserContext);

  useEffect(() => {
    const base = getJsonServerBaseUrl();
    fetch(`${base}/users`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        const loggedUser = data.find((user: User) => user.isLoggedIn === true);
        if (loggedUser) {
          setUser(loggedUser);
          const homeUrl = loggedUser.perfil === "tutor" ? "/tutor" : "/vet";
          router.navigate(homeUrl);
        } else {
          router.navigate("/");
        }
      })
      .catch(() => {
        router.navigate("/");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  if (loading)
    return (
      <View style={styles.authHandler}>
        <Logo />
      </View>
    );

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
