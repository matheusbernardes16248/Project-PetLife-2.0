import { Colors, FontFamily, Typography } from "@/constants/theme";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View, Text } from "react-native";
import GradientHeart from "./gradient-heart";
import { StethoscopeIcon } from "./icons";

interface ProfileCardProps {
  type: "tutor" | "vet";
  handlePress: () => void;
}

const ProfileCard = ({ type, handlePress }: ProfileCardProps) => {
  const router = useRouter();

  const isOwner = type === "tutor";
  const title = isOwner ? "Sou tutor" : "Sou veterinário";
  const subtitle = isOwner
    ? "Gerencie a saúde e rotina dos seus pets"
    : "Acompanhe e cuide dos seus pacientes";

  const tutorIcon = (
    <View style={styles.tutorIconContainer}>
      <LinearGradient
        colors={[Colors.blueMedium, Colors.blueDark]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 2 }}
        locations={[0.1, 0.5]}
        style={styles.background}
      />
      <StethoscopeIcon size={40} color="white" />
    </View>
  );

  return (
    <Pressable
      style={styles.profileCardContainer}
      onPress={() => {
        if (handlePress) {
          handlePress();
        } else {
          // Navega direto usando a lógica no argumento
          router.push(
            (isOwner
              ? "/(onboarding)/profile-tutor"
              : "/(onboarding)/profile-vet") as any,
          );
        }
      }}
    >
      <View style={styles.profileCard}>
        {isOwner && <GradientHeart />}
        {!isOwner && tutorIcon}
        <Text style={styles.profileCardTitle}>{title}</Text>
        <Text style={styles.profileCardSubtitle}>{subtitle}</Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  profileCardContainer: {
    width: "85%",
  },
  profileCard: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    padding: 30,
    paddingTop: 50,
    borderRadius: 20,
    marginBottom: 15,
    elevation: 3,
  },
  profileCardTitle: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.xl,
  },
  profileCardSubtitle: {
    fontFamily: FontFamily.body,
    fontSize: Typography.sm,
  },
  tutorIconContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 90,
    marginBottom: 30,
  },
  background: {
    padding: 35,
    paddingBottom: 50,
    borderRadius: 20,
    position: "absolute",
    left: 0,
    right: 0,
    top: -20,
    height: "100%",
  },
});

export default ProfileCard;
