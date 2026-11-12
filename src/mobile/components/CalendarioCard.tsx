import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  Pressable,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Calendar, Clock } from "@/lib/lucide";
import {
  Colors,
  Spacing,
  Typography,
  FontFamily,
} from "@/constants/theme";
import { PencilIcon, TrashIcon } from "@/components/icons";
import { getJsonServerBaseUrl } from '@/lib/jsonServerBaseUrl';

const BASE_URL = getJsonServerBaseUrl();

const getTipoMeta = (tipo: string) => {
  switch (tipo?.toLowerCase()) {
    case "mensal":
      return { accentColor: Colors.purpleMedium, iconBg: "#F3E8FF" };
    case "semanal":
      return { accentColor: Colors.blueMedium, iconBg: "#E0F2FE" };
    case "quinzenal":
      return { accentColor: '#0891B2', iconBg: '#CFFAFE' };
    case "diário":
    case "diario":
      return { accentColor: '#16A34A', iconBg: '#DCFCE7' };
    case "único":
    case "unico":
      return { accentColor: '#D97706', iconBg: '#FEF3C7' };
    default:
      return { accentColor: Colors.textMuted, iconBg: "#F3F4F6" };
  }
};

type Props = {
  eventoId: string;
  titulo: string;
  pet: string;
  data: string;
  hora: string;
  tipo: string;
  onDelete?: () => void;
};

const CalendarioCard = ({
  eventoId,
  titulo,
  pet,
  data,
  hora,
  tipo,
  onDelete,
}: Props) => {
  const router = useRouter();
  const { accentColor, iconBg } = getTipoMeta(tipo);
  const [petNome, setPetNome] = useState<string>('');

  useEffect(() => {
    if (!pet) return;
    fetch(`${BASE_URL}/pets/${pet}`)
      .then(r => r.json())
      .then(data => setPetNome(data?.nome ?? ''))
      .catch(() => setPetNome(''));
  }, [pet]);

  const handleEdit = () => {
    router.push(`/add-evento?eventoId=${eventoId}`);
  };

  const handleDelete = () => {
    Alert.alert("Excluir evento", "Tem certeza que deseja excluir?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          try {
            const response = await fetch(
              `${BASE_URL}/eventos_rotina/${eventoId}`,
              { method: "DELETE" }
            );
            if (!response.ok) throw new Error("Erro ao deletar");
            await onDelete?.();
          } catch (e) {
            Alert.alert("Erro", "Não foi possível excluir o evento.");
          }
        },
      },
    ]);
  };

  return (
    <View style={styles.card}>
      <View style={[styles.iconWrapper, { backgroundColor: iconBg }]}>
        <Calendar size={18} color={accentColor} />
      </View>

      <View style={styles.content}>
        <Text style={styles.titulo}>{titulo}</Text>
        {!!petNome && <Text style={styles.pet}>{petNome}</Text>}

        <View style={styles.dateTimeRow}>
          <Text style={styles.dateTime}>{data}</Text>
          <Clock size={12} color={Colors.textMuted} style={styles.clockIcon} />
          <Text style={styles.dateTime}>{hora}</Text>
        </View>

        <View style={[styles.badge, { backgroundColor: iconBg }]}>
          <Text style={[styles.badgeText, { color: accentColor }]}>
            {tipo}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Pressable onPress={handleEdit} style={styles.actionButton}>
          <PencilIcon size={18} color={Colors.info} />
        </Pressable>
        <Pressable onPress={handleDelete} style={styles.actionButton}>
          <TrashIcon size={18} color={Colors.danger} />
        </Pressable>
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
