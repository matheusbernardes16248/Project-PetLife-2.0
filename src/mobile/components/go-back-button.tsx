import { useRouter, type Href } from "expo-router";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { ArrowLeftButton } from "./icons";

interface GoBackButton {
  style?: StyleProp<ViewStyle>;
  fallbackHref?: Href;
}

const GoBackButton = ({ style, fallbackHref }: GoBackButton) => {
  const router = useRouter();

  const handlePress = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    if (fallbackHref) {
      router.replace(fallbackHref);
    }
  };

  return (
    <View style={style ? style : styles.goBackButton}>
      <ArrowLeftButton onPress={handlePress} color="black" />
    </View>
  );
};

const styles = StyleSheet.create({
  goBackButton: {
    position: "absolute",
    top: "4%",
    left: "3%",
  },
});

export default GoBackButton;
