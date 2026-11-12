import { ActivityIcon, BellIcon, CalendarIcon } from "@/components/icons";
import { ThemedText } from "@/components/themed-text";
import { Colors, FontFamily, Typography } from "@/constants/theme";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Pressable, StyleSheet, View, Text } from "react-native";
import Logo from "@/components/ui/logo"; //  Importa o componente de logo

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={styles.pageContainer}>
      <LinearGradient
        colors={[
          Colors.orangeTransparent,
          Colors.pinkTransparent,
          Colors.blueTransparent,
        ]}
        start={{ x: 0, y: 0.1 }}
        end={{ x: 1, y: 1 }}
        locations={[0.01, 0.2, 1]}
        style={styles.background}
      />
      <View style={styles.titleContainer}>
        <View style={styles.heartIconContainer}>
          <Logo size={100} />
        </View>

        <Text style={styles.title}>Pet Life</Text>
        <Text style={styles.subtitle}>Cuide da saúde e rotina do seu pet</Text>
        <View style={styles.card}>
          <View style={styles.descriptionItemContainer}>
            <View style={styles.descriptionIconContainer}>
              <CalendarIcon />
            </View>
            <Text style={styles.text}>Gerencie vacinas e medicamentos</Text>
          </View>
          <View style={styles.descriptionItemContainer}>
            <View style={styles.descriptionIconContainer}>
              <ActivityIcon />
            </View>
            <Text style={styles.text}>Acompanhe histórico clínico</Text>
          </View>
          <View style={styles.descriptionItemContainer}>
            <View style={styles.descriptionIconContainer}>
              <BellIcon />
            </View>
            <Text style={styles.text}>Receba lembretes importantes</Text>
          </View>
        </View>

        <Pressable
          onPressIn={() => router.navigate("/login")}
          style={styles.startButton}
        >
          <Text style={styles.startButtonText}>Começar agora</Text>
        </Pressable>
        <Text style={styles.text}>Grátis para tutores e veterinários</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: FontFamily.primary,
    color: Colors.white,
    fontSize: Typography.xxxl,
    marginBottom: 10,
    lineHeight: 36,
  },
  subtitle: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.lg,
    color: Colors.white,
  },
  pageContainer: {
    height: "100%",
    backgroundColor: "white",
  },
  background: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: "100%",
  },
  titleContainer: {
    marginTop: "40%",
    flexDirection: "column",
    alignItems: "center",
    gap: 8,
  },
  heartIconContainer: {
    display: "flex",
    marginBottom: 10,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
    height: 95,
    width: 95,
    paddingTop: 6,
    paddingRight: 2,
    borderRadius: "50%",
  },
  card: {
    marginTop: 25,
    width: "90%",
    height: 220,
    padding: 20,
    borderColor: Colors.transparentWhiteBorder,
    borderStyle: "solid",
    borderWidth: 1,
    borderRadius: 20,
    backgroundColor: Colors.transparentWhiteBg,
  },
  descriptionItemContainer: {
    flex: 1,
    flexDirection: "row",
    gap: 15,
    alignItems: "center",
  },
  descriptionIconContainer: {
    backgroundColor: Colors.transparentWhiteBg,
    borderRadius: 50,
    padding: 10,
  },
  text: {
    fontFamily: FontFamily.body,
    color: Colors.white,
  },
  startButton: {
    backgroundColor: "white",
    borderRadius: 11,
    width: "90%",
    paddingVertical: 10,
    marginTop: 20,
    alignItems: "center",
  },
  startButtonText: {
    fontFamily: FontFamily.body,
    color: Colors.orangeMedium,
  },
});
