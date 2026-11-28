import { ArrowLeft } from "@/lib/lucide";
import { LinearGradient } from "expo-linear-gradient";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Colors, FontFamily, Spacing, Typography } from "@/constants/theme";
import { Button } from "@/components/ui/button";
import { useContext } from "react";
import { useAuth } from "@/contexts/authContext";

type Props = {
  title: string;
  petName: string;
  icon: string;
  onBack: () => void;
  actionLabel?: string;
  onAction?: () => void;
};

export function PetHealthScreenHeader({
  title,
  petName,
  icon,
  onBack,
  actionLabel,
  onAction,
}: Props) {
  const { user } = useAuth();

const rawRole = (user as any)?.perfil ?? (user as any)?.role ?? (user as any)?.tipo ?? "";
const perfil = String(rawRole)
  .toLowerCase()
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "");

const isVet = perfil.includes("vet");

const gradientColors: [string, string, ...string[]] = isVet
  ? ["#00B8A9", "#149CE3", "#2563EB"]
  : [Colors.orangeMedium, Colors.pinkMedium, Colors.blueMedium];

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.header}
    >
      <View style={styles.topRow}>
        <Pressable
          onPress={onBack}
          hitSlop={12}
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          style={styles.backButton}
        >
          <ArrowLeft size={20} color={Colors.white} />
        </Pressable>
        {actionLabel && onAction ? (
          <Button
            title={actionLabel}
            onPress={onAction}
            variant="whiteOutline"
            size="sm"
            fullWidth={false}
          />
        ) : null}
      </View>
      <Text style={styles.title}>
        {icon} {title}
      </Text>
      <Text style={styles.subtitle}>{petName || "Carregando pet..."}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: Spacing.lg,
  },
  backButton: {
    minWidth: 40,
    minHeight: 40,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  title: {
    color: Colors.white,
    fontFamily: FontFamily.primary,
    fontSize: Typography.xxl,
  },
  subtitle: {
    color: Colors.white,
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    marginTop: Spacing.xs,
    opacity: 0.9,
  },
});
