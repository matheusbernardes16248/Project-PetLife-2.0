import {
  ActivityIndicator,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type LoadingFullscreenProps = Readonly<{
  color?: string;
  background?: string;
  style?: StyleProp<ViewStyle>;
}>;

export function LoadingFullscreen({
  color = '#ff6900',
  background = '#fff',
  style,
}: LoadingFullscreenProps) {
  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: background }, style]}
      edges={['top']}
    >
      <View style={styles.wrap}>
        <ActivityIndicator size="large" color={color} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  wrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
});
