import { Colors, FontFamily } from "@/constants/theme";
import { Bell } from "@/lib/lucide"; //removi Heart
import { Pressable, StyleSheet, Text, View } from "react-native";
import Logo from "@/components/ui/logo"; //  Importei o componente de logo
import { useRouter } from "expo-router";
import { useContext, useEffect } from "react";
import { UserContext } from "@/contexts/userContext";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { NotificationsContext } from "@/contexts/notificationsContext";

export function HomeHeader() {
  const { notifications, setNotifications } = useContext(NotificationsContext);

  const router = useRouter();
  const { user } = useContext(UserContext);
  const userId = String(user?.id);

  const getNotificationsNumber = () => {
    const base = getJsonServerBaseUrl();
    fetch(`${base}/notificacoes?usuario_id=${userId}`)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`HomeHeader >>>>> HTTP: ${res.status}`);
        }
        return res.json();
      })
      .then((data) => {
        const unreadNotificationsNumber = data.filter(
          (item: { lida: boolean }) => item.lida === false,
        ).length;
        setNotifications(unreadNotificationsNumber);
      });
  };

  useEffect(() => {
    getNotificationsNumber();
  }, []);

  return (
    <View style={styles.header}>
      <View style={styles.logoRow}>
        <View style={styles.logoCircle}>
          <Logo size={35} />
        </View>
        <View style={styles.logoTextRow}>
          <Text style={styles.logoPet}>Pet </Text>
          <Text style={styles.logoLife}>Life</Text>
        </View>
      </View>
      <Pressable
        style={styles.bellWrap}
        hitSlop={12}
        onPress={() => router.push("/notifications")}
        accessibilityRole="button"
        accessibilityLabel="Notificações"
      >
        <Bell size={26} color="#374151" strokeWidth={2} />
        {notifications > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{notifications}</Text>
          </View>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
    paddingTop: 4,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  logoTextRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  logoPet: {
    fontFamily: FontFamily.secondary,
    fontSize: 22,
    fontWeight: "600",
    color: Colors.orangeMedium,
  },
  logoLife: {
    fontFamily: FontFamily.secondary,
    fontSize: 22,
    fontWeight: "600",
    color: Colors.pinkMedium,
  },
  bellWrap: {
    position: "relative",
    padding: 4,
  },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.pinkMedium,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  badgeText: {
    fontFamily: FontFamily.secondary,
    color: "#fff",
    fontSize: 11,
    fontWeight: "600",
  },
});
