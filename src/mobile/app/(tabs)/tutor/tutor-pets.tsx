import { PatientCard } from '@/components/patient-card';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/contexts/authContext';
import { useFocusedReload } from '@/hooks/use-focused-reload';
import { fetchTutorPetsList, type TutorPetListRow } from '@/lib/tutorHomeData';
import { Plus, Heart } from "@/lib/lucide";
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function TutorPets() {
  const router = useRouter();
  const { user } = useAuth();

  const [pets, setPets] = useState<TutorPetListRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(
    async (options?: { showSpinner?: boolean }) => {
      if (!user?.id) {
        setPets([]);
        setLoading(false);
        setError(null);
        return;
      }
      const showSpinner = options?.showSpinner ?? true;
      if (showSpinner) setLoading(true);
      setError(null);
      try {
        const data = await fetchTutorPetsList(user.id);
        setPets(data);
      } catch {
        setPets([]);
        setError('Não foi possível carregar os pets. Verifique sua conexão e tente novamente.');
      } finally {
        if (showSpinner) setLoading(false);
      }
    },
    [user?.id],
  );

  useFocusedReload(load, user?.id);

  const tutorName = user?.name ?? 'Tutor';

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={Colors.orangeMedium} />
        </View>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centered}>
          <Text style={styles.errorText}>{error}</Text>
          <Pressable onPress={() => load({ showSpinner: true })} style={styles.retryBtn}>
            <Text style={styles.retryText}>Tentar novamente</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (pets.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <LinearGradient
            colors={['#fed7aa', '#fecaca']}
            style={styles.iconContainer}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Heart size={48} color="#ea580c" />
          </LinearGradient>
          <View style={styles.emptyTextContainer}>
            <Text style={styles.emptyTitle}>Nenhum pet cadastrado</Text>
            <Text style={styles.emptySubtitle}>Adicione seu primeiro pet para começar</Text>
          </View>
          <Pressable
            onPress={() => router.push('/tutor/pets/add-pet')}
            style={styles.addButton}
            accessibilityRole="button"
            accessibilityLabel="Adicionar Pet"
          >
            <LinearGradient
              colors={[Colors.orangeMedium, Colors.pinkMedium]}
              style={styles.addButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Plus size={20} color="white" />
              <Text style={styles.addButtonText}>Adicionar Pet</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Meus Pets</Text>
          <Pressable
            onPress={() => router.push('/tutor/pets/add-pet')}
            style={styles.newButton}
            accessibilityRole="button"
            accessibilityLabel="Novo"
          >
            <LinearGradient
              colors={[Colors.orangeMedium, Colors.pinkMedium]}
              style={styles.newButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
            >
              <Plus size={16} color="white" />
              <Text style={styles.newButtonText}>Novo</Text>
            </LinearGradient>
          </Pressable>
        </View>

        <View style={styles.petsContainer}>
          {pets.map((pet) => (
            <PatientCard
              key={pet.id}
              name={pet.name}
              species={pet.species}
              breed={pet.breed}
              age={pet.age}
              weight={pet.weight}
              tutor={tutorName}
              image={pet.photo}
              onPress={() =>
                router.push({
                  pathname: '/tutor/pets/[petId]',
                  params: { petId: pet.id },
                })
              }
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  errorText: {
    color: "#b91c1c",
    textAlign: "center",
    marginBottom: 16,
  },
  retryBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: Colors.orangeMedium,
    borderRadius: 10,
  },
  retryText: {
    color: "#fff",
    fontWeight: "600",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  emptyTextContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#111",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: "#6b7280",
  },
  addButton: {
    borderRadius: 12,
    overflow: "hidden",
  },
  addButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 32,
  },
  addButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#111",
  },
  newButton: {
    overflow: "hidden",
  },
  newButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  newButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 4,
  },
  petsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
});
