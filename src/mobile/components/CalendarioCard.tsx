import React from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Alert,
} from "react-native";
import { useNavegacaoAgenda } from '@/hooks/useNavegacaoAgenda';
import { Calendar, Clock, Stethoscope, Syringe } from "@/lib/lucide";
import {
  Colors,
  Spacing,
  Typography,
  FontFamily,
  Radius,
  Shadows,
  IconSize,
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

// Ícone por origem, como na web: consulta, vacina ou rotina.
const ICONES = {
  consulta: Stethoscope,
  vacina: Syringe,
  rotina: Calendar,
} as const;

const CalendarioCard = ({ item, userId, onDelete }: Props) => {
  const navegar = useNavegacaoAgenda();
  const { cor: accentColor, fundo: iconBg } = corDoTipo(item.tipo);
  const nome = NOMES_ORIGEM[item.origem];
  const Icone = ICONES[item.origem];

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
      {/* Barra com a cor do tipo (mesma legenda da web). */}
      <View style={[styles.barra, { backgroundColor: accentColor }]} />

      <View style={[styles.iconWrapper, { backgroundColor: iconBg }]}>
        <Icone size={IconSize.sm} color={accentColor} />
      </View>

      <View style={styles.content}>
        <Text
          style={[styles.titulo, item.cancelado && styles.tituloCancelado]}
          numberOfLines={2}
        >
          {item.titulo}
        </Text>
        {!!item.petNome && <Text style={styles.pet}>{item.petNome}</Text>}

        <View style={styles.dateTimeRow}>
          <Text style={styles.dateTime}>{data}</Text>
          {!!hora && (
            <>
              <Clock size={IconSize.xs} color={Colors.textMuted} />
              <Text style={styles.dateTime}>{hora}</Text>
            </>
          )}
        </View>

        <View style={[styles.badge, { backgroundColor: iconBg }]}>
          <Text style={[styles.badgeText, { color: accentColor }]}>{item.selo}</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable
          onPress={handleEdit}
          style={styles.actionButton}
          hitSlop={8}
          accessibilityLabel={`Abrir ${nome}`}
        >
          <PencilIcon size={18} color={Colors.info} />
        </Pressable>
        {item.podeApagar && (
          <Pressable
            onPress={handleDelete}
            style={styles.actionButton}
            hitSlop={8}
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
    borderRadius: Radius.md,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: Spacing.md,
    paddingVertical: Spacing.md,
    paddingRight: Spacing.md,
    overflow: "hidden",
    ...Shadows.sm,
  },
  // Agendamento cancelado / vacina expirada fica apagado e riscado (igual à web).
  cardCancelado: {
    opacity: 0.55,
  },
  tituloCancelado: {
    textDecorationLine: "line-through",
  },
  barra: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: Spacing.xs,
  },
  iconWrapper: {
    width: 36,
    height: 36,
    borderRadius: Radius.pill,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: Spacing.lg,
    marginRight: Spacing.md,
  },
  content: {
    flex: 1,
    gap: Spacing.xxs,
  },
  titulo: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.md,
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
    gap: Spacing.xs,
  },
  dateTime: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xxs,
    borderRadius: Radius.pill,
    marginTop: Spacing.xs,
  },
  badgeText: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.xs,
  },
  actions: {
    gap: Spacing.lg,
    alignItems: "center",
    marginLeft: Spacing.sm,
  },
  actionButton: {
    padding: Spacing.xxs,
  },
});

export default CalendarioCard;
