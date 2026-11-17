import { Colors, FontFamily, Typography } from "@/constants/theme";
import MaskedView from "@react-native-masked-view/masked-view";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View, Text } from "react-native";
import Logo from "./ui/logo";

interface GradientBanner {
  title: string;
  subtitle: string;
}

const MaskedViewComponent = MaskedView as unknown as React.ComponentType<any>;

const GradientBanner = ({ title, subtitle }: GradientBanner) => {
  return (
    <View style={styles.titleContainer}>
      <View style={styles.logoCircle}>
        <Logo />
      </View>
      <MaskedViewComponent
        style={styles.gradientText}
        maskElement={<Text style={styles.title}>{title}</Text>}
      >
        <LinearGradient
          colors={[
            Colors.orangeTransparent,
            Colors.blueTransparent,
            Colors.pinkTransparent,
          ]}
          start={{ x: 0, y: 0.6 }}
          end={{ x: 1, y: 0.6 }}
          locations={[0.1, 0.2, 1]}
          style={styles.gradientTextBackground}
        />
      </MaskedViewComponent>
      <Text style={styles.text}>{subtitle}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  logoCircle: {
    width: 95,
    height: 95,
    paddingTop: 5,
    borderRadius: "50%",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  titleContainer: {
    flex: 0,
    justifyContent: "center",
    alignItems: "center",
    marginTop: "40%",
    marginBottom: 30,
  },
  gradientText: {
    height: 35,
    color: "black",
    marginBottom: 10,
    marginTop: 10,
    textAlign: "center",
  },
  gradientTextBackground: {
    height: 150,
    width: 170,
  },
  title: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.xxxl,
  },
  text: {
    fontFamily: FontFamily.body,
    fontSize: Typography.md,
  },
});

export default GradientBanner;
