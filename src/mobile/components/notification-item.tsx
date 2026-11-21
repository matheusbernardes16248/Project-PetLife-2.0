import {
  Colors,
  FontFamily,
  Radius,
  Shadows,
  Spacing,
  Typography,
} from "@/constants/theme";
import { formatarDataNotificacao } from "@/lib/notificacoesApi";
import {
  Bell,
  FileText,
  Pill,
  Stethoscope,
  Syringe,
  Trash2,
} from "@/lib/lucide";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
  TouchableOpacity,
  View,
  Text,
  Pressable,
} from "react-native";

// O cartão só mostra a notificação; quem chama a API é a tela de Notificações.
interface NotificationItemProps {
  id: string;
  lida: boolean;
  titulo: string;
  mensagem: string;
  dataHora: string;
  tipo: string;
  aoTocar: (id: string) => void;
  aoApagar: (id: string) => void;
  /** Cor da marcação de "não lida" (laranja no tutor, azul no vet). */
  corDestaque?: string;
  /** Fundo do cartão não lido. */
  fundoNaoLida?: string;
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
    t.includes("dose") ||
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
  aoTocar,
  aoApagar,
  corDestaque = Colors.orangeMedium,
  fundoNaoLida = "#FFF8F5",
}: NotificationItemProps) => {
  const isRead = lida;
  const [showDelete, setShowDelete] = useState(false);

  const config = getVisual(tipo);
  const Icone = config.icon;

  const handleClick = () => {
    if (showDelete) {
      setShowDelete(false);
      return;
    }
    aoTocar(id);
  };

  const handleLongClick = () => {
    setShowDelete((prevState) => !prevState);
  };

  // Pergunta antes de apagar, porque não dá para desfazer.
  const handleDelete = () => {
    Alert.alert("Apagar notificação?", "Ela sai da sua lista e não volta.", [
      { text: "Cancelar", style: "cancel" },
      { text: "Apagar", style: "destructive", onPress: () => aoApagar(id) },
    ]);
  };

  return (
    <TouchableOpacity
      onLongPress={handleLongClick}
      onPress={handleClick}
      key={id}
      style={[styles.card, !isRead && { backgroundColor: fundoNaoLida }]}
      activeOpacity={0.8}
    >
      {/* borda lateral colorida para não lidas */}
      {!isRead && <View style={[styles.bordaLateral, { backgroundColor: corDestaque }]} />}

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

      {/* bolinha colorida para não lidas */}
      {!isRead && !showDelete && <View style={[styles.bolinha, { backgroundColor: corDestaque }]} />}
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
