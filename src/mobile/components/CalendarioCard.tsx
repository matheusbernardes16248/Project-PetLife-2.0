import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Alert,
} from "react-native";
import { useNavegacaoAgenda } from '@/hooks/useNavegacaoAgenda';
import { Calendar, Clock } from "@/lib/lucide";
import {
  Colors,
  Spacing,
  Typography,
  FontFamily,
} from "@/constants/theme";
import { PencilIcon, TrashIcon } from "@/components/icons";
import { apagarEvento } from '@/lib/agendaApi';
import { apagarItem, corDoTipo, type ItemAgenda } from '@/lib/agendaSaudeApi';

// Card de um item da Agenda: rotina, consulta ou vacina (mesmas cores da web).
type Props = {
  item: ItemAgenda;
  /** Id do tutor logado (a API pede quem está apagando a consulta). */
  userId: string | null;
  onDelete?: () => void;
};

const NOMES_ORIGEM = {
  rotina: "evento",
  consulta: "consulta",
  vacina: "vacina",
} as const;

const CalendarioCard = ({ item, userId, onDelete }: Props) => {
  const navegar = useNavegacaoAgenda();
  const { cor: accentColor, fundo: iconBg } = corDoTipo(item.tipo);
  const nome = NOMES_ORIGEM[item.origem];

  const data = item.quando.toLocaleDateString("pt-BR");
  const hora = item.temHora
    ? `${String(item.quando.getHours()).padStart(2, "0")}:${String(item.quando.getMinutes()).padStart(2, "0")}`
    : "";

  const handleEdit = () => {
    navegar.abrirFormulario(item.parametros);
  };

  const handleDelete = () => {
    Alert.alert(`Excluir ${nome}`, "Tem certeza que deseja excluir?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            await apagarItem(item, userId, apagarEvento);
            await onDelete?.();
          } catch {
            Alert.alert("Erro", "Não foi possível excluir. Tente novamente.");
          }
        },
      },
    ]);
  };

  return (
    <View style={[styles.card, item.cancelado && styles.cardCancelado]}>
      <View style={[styles.iconWrapper, { backgroundColor: iconBg }]}>
        <Calendar size={18} color={accentColor} />
      </View>

      <View style={styles.content}>
        <Text style={[styles.titulo, item.cancelado && styles.tituloCancelado]}>{item.titulo}</Text>
        {!!item.petNome && <Text style={styles.pet}>{item.petNome}</Text>}

        <View style={styles.dateTimeRow}>
          <Text style={styles.dateTime}>{data}</Text>
          {!!hora && (
            <>
              <Clock size={12} color={Colors.textMuted} style={styles.clockIcon} />
              <Text style={styles.dateTime}>{hora}</Text>
            </>
          )}
        </View>

        <View style={[styles.badge, { backgroundColor: iconBg }]}>
          <Text style={[styles.badgeText, { color: accentColor }]}>
            {item.selo}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={handleEdit}
          style={styles.actionButton}
          accessibilityLabel={`Abrir ${nome}`}
        >
          <PencilIcon size={18} color={Colors.info} />
        </Pressable>
        {item.podeApagar && (
          <Pressable
            onPress={handleDelete}
            style={styles.actionButton}
            accessibilityLabel={`Excluir ${nome}`}
          >
            <TrashIcon size={18} color={Colors.danger} />
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.white,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    marginBottom: Spacing.md,
    padding: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
    position: "relative",
  },
  // Agendamento cancelado / vacina expirada fica apagado e riscado (igual à web).
  cardCancelado: {
    opacity: 0.55,
  },
  tituloCancelado: {
    textDecorationLine: "line-through",
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
    marginTop: Spacing.lg,
  },
  content: {
    flex: 1,
    gap: 3,
    justifyContent: 'space-between',
  },
  titulo: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.md,
    fontWeight: "600",
    color: Colors.light.text,
  },
  pet: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  dateTimeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  clockIcon: {
    marginHorizontal: 2,
  },
  dateTime: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    marginTop: 4,
  },
  badgeText: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
    fontWeight: "500",
  },
  actions: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: Spacing.lg,
    justifyContent: 'flex-end',
    marginTop: 80,
  },
  actionButton: {
  },
});

export default CalendarioCard;
