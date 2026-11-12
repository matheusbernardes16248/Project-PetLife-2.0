import { Colors, FontFamily } from '@/constants/theme';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type PetNotFoundViewProps = Readonly<{
  onBack: () => void;
  background?: string;
}>;

export function PetNotFoundView({
  onBack,
  background = '#fff',
}: PetNotFoundViewProps) {
  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: background }]}
      edges={['top']}
    >
      <View style={styles.wrap}>
        <Text style={styles.title}>Pet não encontrado</Text>
        <Pressable style={styles.button} onPress={onBack}>
          <Text style={styles.buttonText}>Voltar</Text>
        </Pressable>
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
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontFamily: FontFamily.secondary,
    fontSize: 18,
    fontWeight: '600',
    color: '#111',
    marginBottom: 16,
  },
  button: {
    backgroundColor: Colors.blueMedium,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
  },
  buttonText: {
    fontFamily: FontFamily.secondary,
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
