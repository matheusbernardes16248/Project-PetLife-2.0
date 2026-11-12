import { Colors, FontFamily } from '@/constants/theme';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type ErrorRetryProps = Readonly<{
  message: string;
  onRetry: () => void;
  variant?: 'inline' | 'fullscreen';
}>;

export function ErrorRetry({
  message,
  onRetry,
  variant = 'inline',
}: ErrorRetryProps) {
  if (variant === 'fullscreen') {
    return (
      <View style={styles.fullscreen}>
        <Text style={styles.fullscreenText}>{message}</Text>
        <Pressable onPress={onRetry} style={styles.fullscreenBtn}>
          <Text style={styles.fullscreenBtnText}>Tentar novamente</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.inlineBox}>
      <Text style={styles.inlineText}>{message}</Text>
      <Pressable onPress={onRetry} style={styles.inlineBtn}>
        <Text style={styles.inlineBtnText}>Tentar novamente</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  inlineBox: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#fef2f2',
    borderRadius: 12,
  },
  inlineText: {
    fontFamily: FontFamily.body,
    color: '#b91c1c',
    marginBottom: 8,
  },
  inlineBtn: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: Colors.orangeMedium,
    borderRadius: 8,
  },
  inlineBtnText: {
    fontFamily: FontFamily.secondary,
    color: '#fff',
    fontWeight: '600',
  },
  fullscreen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    gap: 16,
  },
  fullscreenText: {
    fontFamily: FontFamily.body,
    fontSize: 15,
    color: '#b91c1c',
    textAlign: 'center',
  },
  fullscreenBtn: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: Colors.blueMedium,
    borderRadius: 12,
  },
  fullscreenBtnText: {
    fontFamily: FontFamily.secondary,
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
});
