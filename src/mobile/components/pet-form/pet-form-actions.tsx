import { Colors } from '@/constants/theme';
import { LinearGradient } from 'expo-linear-gradient';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

type PetFormActionsProps = Readonly<{
  onCancel: () => void;
  onSubmit: () => void;
  submitLabel: string;
  busyLabel: string;
  uploading: boolean;
  busy: boolean;
  disabled: boolean;
  submitAccessibilityLabel?: string;
}>;

export function PetFormActions({
  onCancel,
  onSubmit,
  submitLabel,
  busyLabel,
  uploading,
  busy,
  disabled,
  submitAccessibilityLabel,
}: PetFormActionsProps) {
  return (
    <View style={styles.actionsRow}>
      <Pressable
        style={({ pressed }) => [
          styles.cancelBtn,
          pressed && styles.cancelBtnPressed,
        ]}
        onPress={onCancel}
        accessibilityRole="button"
        accessibilityLabel="Cancelar"
      >
        <Text style={styles.cancelBtnText}>Cancelar</Text>
      </Pressable>
      <LinearGradient
        colors={[Colors.orangeMedium, Colors.pinkMedium]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[styles.submitGradient, disabled && styles.submitDisabled]}
      >
        <Pressable
          style={styles.submitBtn}
          onPress={onSubmit}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={submitAccessibilityLabel ?? submitLabel}
        >
          {busy ? (
            <View style={styles.busyRow}>
              <ActivityIndicator color="#fff" />
              <Text style={styles.submitBtnText}>
                {uploading ? 'Enviando foto…' : busyLabel}
              </Text>
            </View>
          ) : (
            <Text style={styles.submitBtnText}>{submitLabel}</Text>
          )}
        </Pressable>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#d1d5db',
    backgroundColor: '#fff',
  },
  cancelBtnPressed: {
    opacity: 0.85,
  },
  cancelBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111',
  },
  submitGradient: {
    flex: 1,
    borderRadius: 14,
    overflow: 'hidden',
  },
  submitBtn: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  busyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  submitDisabled: {
    opacity: 0.55,
  },
});
