import { useRouter } from "expo-router";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { ArrowLeftButton } from "./icons";

interface GoBackButton {
  style?: StyleProp<ViewStyle>;
}

const GoBackButton = ({ style }: GoBackButton) => {
  const router = useRouter();

  const handlePress = () => {
    router.back();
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
