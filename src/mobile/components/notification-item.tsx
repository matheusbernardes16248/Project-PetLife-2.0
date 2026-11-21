import {
  Colors,
  FontFamily,
  Radius,
  Shadows,
  Spacing,
  Typography,
} from "@/constants/theme";
import { NotificationsContext } from "@/contexts/notificationsContext";
import {
  apagarNotificacao,
  formatarDataNotificacao,
  marcarComoLida,
} from "@/lib/notificacoesApi";
import {
  Bell,
  FileText,
  Pill,
  Stethoscope,
  Syringe,
  Trash2,
} from "@/lib/lucide";
import { useContext, useState } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Pressable,
} from "react-native";

interface NotificationItemProps {
  id: string;
  lida: boolean;
  titulo: string;
  mensagem: string;
  dataHora: string;
  tipo: string;
}

// Ícone e cor a partir do tipo que o backend grava
// (mesma regra da página de notificações da web).
function getVisual(tipo?: string) {
  const t = (tipo ?? "").toLowerCase();
  if (t.includes("vacina")) {
    return { icon: Syringe, color: Colors.greenMedium, bg: "#F0FDF9" };
  }
  if (t.includes("consulta")) {
    return { icon: Stethoscope, color: Colors.blueMedium, bg: "#E0F2FE" };
  }
  if (t.includes("document") || t.includes("laudo") || t.includes("exame")) {
    return { icon: FileText, color: Colors.purpleMedium, bg: "#F3E8FF" };
  }
  if (
    t.includes("vermifugo") ||
    t.includes("antipulgas") ||
    t.includes("tratamento") ||
    t.includes("medica")
  ) {
    return { icon: Pill, color: Colors.orangeMedium, bg: "#FFF4EC" };
  }
  return { icon: Bell, color: Colors.pinkMedium, bg: "#FFF0F8" };
}

const NotificationItem = ({
  id,
  lida,
  titulo,
  mensagem,
  dataHora,
  tipo,
}: NotificationItemProps) => {
  const [isRead, setIsRead] = useState(lida);
  const [showDelete, setShowDelete] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const { setNotifications } = useContext(NotificationsContext);

  const config = getVisual(tipo);
  const Icone = config.icon;

  const handleClick = () => {
    if (isRead) return;
    marcarComoLida(id)
      .then(() => {
        setIsRead(true);
        setNotifications((prevState) => Math.max(0, prevState - 1));
      })
      .catch((error) =>
        console.error("notificationItem >>>>> handleClick >>>>> ", error),
      );
  };

  const handleLongClick = () => {
    setShowDelete((prevState) => !prevState);
  };

  const handleDelete = () => {
    apagarNotificacao(id)
      .then(() => {
        setDeleted(true);
        // Só diminui o sininho se ela ainda não tinha sido lida.
        if (!isRead) {
          setNotifications((prevState) => Math.max(0, prevState - 1));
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
        <Text style={styles.cardDescricao}>{mensagem}</Text>
        <Text style={styles.cardData}>{formatarDataNotificacao(dataHora)}</Text>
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
