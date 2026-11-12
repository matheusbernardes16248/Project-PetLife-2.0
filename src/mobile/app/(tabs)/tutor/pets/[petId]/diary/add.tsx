import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function PatientDiaryScreen() {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
        <SafeAreaView style={styles.safe} edges={['top']}>
          <ThemedView style={styles.container}>
            <View style={styles.content}>
              <ThemedText type="title">Diário do pet</ThemedText>
              <ThemedText style={styles.subtitle} type="default">
              Formulário em desenvolvimento
              </ThemedText>
            </View>
          </ThemedView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#eef2f7' },
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
  },
  subtitle: {
    marginTop: 12,
    opacity: 0.75,
  },
});