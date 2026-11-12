import { useLocalSearchParams, useRouter, Stack } from "expo-router";
import { ArrowLeft, Plus, BookOpen, Tag } from "@/lib/lucide";
import { View, Text, ScrollView, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from 'expo-linear-gradient';

export default function PetDiary() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  // Temporary hardcoded data
  const pets = [{ id: '1', name: 'Luna' }];
  const diaryEntries = [
    {
      id: '1',
      petId: '1',
      date: '2026-03-30',
      tags: ['vacina'],
      description: 'Aplicada vacina V10',
      suspicion: null
    }
  ];

  const pet = pets.find((p) => p.id === id);
  const petDiary = diaryEntries.filter((d) => d.petId === id);

  return (
    <>
    <Stack.Screen options={{ headerShown: false }} />
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <LinearGradient colors={['#9333ea', '#7c3aed']} style={styles.header}>
          <View style={styles.headerContent}>
            <Pressable onPress={() => router.back()} style={styles.backButton}>
              <ArrowLeft size={20} color="white" />
            </Pressable>
            <Pressable onPress={() => router.push('/tutor/pets/[petId]/diary/add')} style={styles.newButtonPressable}>
              <Plus size={16} color="#9333ea" />
              <Text style={styles.newButtonText}>Novo Registro</Text>
            </Pressable>
          </View>
          <View style={styles.titleContainer}>
            <BookOpen size={20} color="white" />
            <Text style={styles.title}>Diário do Pet</Text>
          </View>
          <Text style={styles.petName}>{pet?.name}</Text>
        </LinearGradient>
        <View style={styles.content}>
          {petDiary.map((entry) => (
            <View key={entry.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.date}>{entry.date}</Text>
                <View style={styles.tagsContainer}>
                  {entry.tags.map((tag) => (
                    <View key={tag} style={styles.badge}>
                      <Tag size={12} color="#7c3aed" />
                      <Text style={styles.badgeText}>{tag}</Text>
                    </View>
                  ))}
                </View>
              </View>
              <Text style={styles.description}>{entry.description}</Text>
              {entry.suspicion && (
                <View style={styles.suspicionContainer}>
                  <Text style={styles.suspicionLabel}>Suspeita/Observação:</Text>
                  <Text style={styles.suspicionText}>{entry.suspicion}</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fef3c7',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    padding: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  newButtonPressable: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  newButtonText: {
    color: '#9333ea',
    marginLeft: 4,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 8,
  },
  petName: {
    color: '#e9d5ff',
    fontSize: 14,
  },
  content: {
    padding: 16,
  },
  card: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    marginBottom: 12,
  },
  date: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e9d5ff',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    color: '#7c3aed',
    fontSize: 12,
    marginLeft: 4,
  },
  description: {
    color: '#1f2937',
    marginBottom: 8,
  },
  suspicionContainer: {
    padding: 12,
    backgroundColor: '#fff7ed',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#fed7aa',
  },
  suspicionLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
  },
  suspicionText: {
    fontSize: 14,
    color: '#c2410c',
  },
});
