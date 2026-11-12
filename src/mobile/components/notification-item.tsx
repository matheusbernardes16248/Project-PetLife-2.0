import {
  Colors,
  FontFamily,
  Radius,
  Shadows,
  Spacing,
  Typography,
} from "@/constants/theme";
import { NotificationsContext } from "@/contexts/notificationsContext";
import { getJsonServerBaseUrl } from "@/lib/jsonServerBaseUrl";
import { Background } from "@react-navigation/elements";
import { PawPrint, Settings, Stethoscope, Trash2 } from "lucide-react-native";
import { useContext, useState } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Button,
  Pressable,
} from "react-native";

interface NotificationItemProps {
  id: string;
  lida: boolean;
  titulo: string;
  descricao: string;
  timestamp: number;
  tipo: "pet" | "config" | "veterinario";
}

const ICONS_TYPES = {
  pet: { icon: PawPrint, color: Colors.pinkMedium, bg: "#FFF0F8" },
  config: { icon: Settings, color: Colors.orangeMedium, bg: "#FFF4EC" },
  veterinario: { icon: Stethoscope, color: Colors.greenMedium, bg: "#F0FDF9" },
};

const NotificationItem = ({
  id,
  lida,
  titulo,
  descricao,
  timestamp,
  tipo,
}: NotificationItemProps) => {
  const [isRead, setIsRead] = useState(lida);
  const [showDelete, setShowDelete] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const { setNotifications } = useContext(NotificationsContext);

  const formatarData = (data: number) => {
    return new Date(data * 1000).toLocaleDateString("pt-BR");
  };
  const base = getJsonServerBaseUrl();

  const config = ICONS_TYPES[tipo];
  const Icone = config.icon;

  const handleClick = () => {
    if (lida === true) return;
    fetch(`${base}/notificacoes/${id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        lida: true,
      }),
    })
      .then((res) => {
        if (res.ok) {
          setIsRead(true);
          setNotifications((prevState) => prevState - 1);
        }
        if (!res.ok) {
          throw new Error(
            `notificationItem >>>>> handleClick >>>>> HTTP: ${res.status}`,
          );
        }
      })
      .catch((error) =>
        console.error("notificationItem >>>>> handleClick >>>>> ", error),
      );
  };

  const handleLongClick = () => {
    setShowDelete((prevState) => !prevState);
  };

  const handleDelete = () => {
    fetch(`${base}/notificacoes/${id}`, {
      method: "DELETE",
    })
      .then((res) => {
        if (res.ok) {
          setDeleted(true);
          setNotifications((prevState) => prevState - 1);
        }
        if (!res.ok) {
          throw new Error(
            `notificationItem >>>>> handleDelete >>>>> HTTP: ${res.status}`,
          );
        }
      })
      .catch((error) =>
        console.error("notificationItem >>>>> handleDelete >>>>> ", error),
      );
  };

  if (deleted) return null;

  return (
    <TouchableOpacity
      onLongPress={handleLongClick}
      onPress={handleClick}
      key={id}
      style={[styles.card, !isRead && styles.cardNaoLida]}
      activeOpacity={0.8}
    >
      {/* borda laranja lateral para não lidas */}
      {!isRead && <View style={styles.bordaLateral} />}

      {/* ícone */}
      <View style={[styles.iconBox, { backgroundColor: config.bg }]}>
        <Icone size={20} color={config.color} />
      </View>

      {/* conteúdo */}
      <View style={styles.cardContent}>
        <Text style={styles.cardTitulo}>{titulo}</Text>
        <Text style={styles.cardDescricao}>{descricao}</Text>
        <Text style={styles.cardData}>{formatarData(timestamp)}</Text>
      </View>

      {/* bolinha laranja para não lidas */}
      {!isRead && !showDelete && <View style={styles.bolinha} />}
      {showDelete && (
        <Pressable style={styles.lixeira} onPress={handleDelete}>
          <Trash2 size={22} color={Colors.white} />
        </Pressable>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: Radius.lg,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: "hidden",
    ...Shadows.md,
  },
  cardNaoLida: {
    backgroundColor: "#FFF8F5",
  },
  bordaLateral: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
    backgroundColor: Colors.orangeMedium,
    borderTopLeftRadius: Radius.lg,
    borderBottomLeftRadius: Radius.lg,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  cardContent: {
    flex: 1,
  },
  cardTitulo: {
    fontSize: Typography.sm,
    fontFamily: FontFamily.primary,
    fontWeight: "bold",
    color: Colors.light.text,
    marginBottom: Spacing.xxs,
  },
  cardDescricao: {
    fontSize: Typography.sm,
    fontFamily: FontFamily.body,
    color: Colors.textMuted,
    marginBottom: Spacing.xxs,
  },
  cardData: {
    fontSize: Typography.xs,
    fontFamily: FontFamily.body,
    color: Colors.textLight,
  },
  bolinha: {
    width: 10,
    height: 10,
    borderRadius: Radius.pill,
    backgroundColor: Colors.orangeMedium,
    marginLeft: Spacing.sm,
  },
  lixeira: {
    borderColor: Colors.borderStrong,
    borderWidth: 1,
    width: 35,
    height: 35,
    borderRadius: Radius.md,
    backgroundColor: Colors.danger,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default NotificationItem;
