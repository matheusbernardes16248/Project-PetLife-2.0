import { HomeHeader } from '@/components/home-header';
import { PetInfoCard } from '@/components/pet-profile/pet-info-card';
import { PetNotFoundView } from '@/components/pet-profile/pet-not-found-view';
import { PetProfileQuickActions } from '@/components/pet-profile/pet-profile-quick-actions';
import { PetProfileHero } from '@/components/pet-profile/pet-profile-hero';
import { PetSegmentTabs } from '@/components/pet-profile/pet-segment-tabs';
import { LoadingFullscreen } from '@/components/state/loading-fullscreen';
import { Colors, FontFamily } from '@/constants/theme';
import { useAuth } from '@/contexts/authContext';
import { type PetProfile } from "@/data/pets";
import { fetchPetProfileDetail } from '@/lib/tutorHomeData';
import { isWebPlatform } from '@/lib/isWebPlatform';
import { deletePet, getPetApiErrorMessage, isForbiddenError } from '@/lib/petApi';
import { useLocalSearchParams, useRouter, Stack, useFocusEffect } from 'expo-router';
import { Share2, SquarePen, Trash2 } from '@/lib/lucide';
import { useCallback, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type TutorSegment = "overview" | "health" | "routine";

export default function TutorPetProfileScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const resolvedPetId = Array.isArray(petId) ? petId[0] : petId;

  const [pet, setPet] = useState<PetProfile | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [segment, setSegment] = useState<TutorSegment>("overview");

  const goBack = () => router.back();

  const load = useCallback(async () => {
    if (!resolvedPetId) {
      setPet(undefined);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      if (user?.id) {
        const remote = await fetchPetProfileDetail(resolvedPetId, user.id);
        setPet(remote ?? undefined);
        return;
      }
      setPet(undefined);
    } finally {
      setLoading(false);
    }
  }, [resolvedPetId, user?.id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  const runDeletePet = useCallback(async () => {
    if (!resolvedPetId || !user?.id) {
      if (isWebPlatform()) {
        window.alert("Não foi possível identificar o pet para exclusão.");
      } else {
        Alert.alert("Erro", "Não foi possível identificar o pet para exclusão.");
      }
      return;
    }
    setDeleting(true);
    try {
      await deletePet(resolvedPetId);
      if (isWebPlatform()) {
        window.alert("O cadastro do pet foi removido.");
        router.back();
      } else {
        Alert.alert(
          "Pet excluído",
          "O cadastro do pet foi removido.",
          [{ text: "OK", onPress: () => router.back() }],
        );
      }
    } catch (error) {
      const message = isForbiddenError(error)
        ? "Você não tem permissão para excluir este pet."
        : getPetApiErrorMessage(
            error,
            "Não foi possível excluir o pet agora. Tente novamente.",
          );
      if (isWebPlatform()) {
        window.alert(message);
      } else {
        Alert.alert("Erro ao excluir", message);
      }
    } finally {
      setDeleting(false);
    }
  }, [resolvedPetId, router, user?.id]);

  const handleDeletePet = useCallback(() => {
    if (deleting) return;
    if (isWebPlatform()) {
      if (window.confirm("Tem certeza? Esta ação não pode ser desfeita.")) {
        void runDeletePet();
      }
      return;
    }
    Alert.alert(
      "Excluir pet",
      "Tem certeza? Esta ação não pode ser desfeita.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Excluir",
          style: "destructive",
          onPress: () => {
            void runDeletePet();
          },
        },
      ],
    );
  }, [deleting, runDeletePet]);

  if (loading) {
    return (
      <LoadingFullscreen color={Colors.orangeMedium} background="#fff" />
    );
  }

  if (!pet) {
    return <PetNotFoundView onBack={goBack} background="#fff" />;
  }

  const petIdParam = String(pet.id);

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <HomeHeader />

          <PetProfileHero
            petImage={pet.image}
            petName={pet.name}
            petBreedAge={pet.breedAge}
            petWeight={pet.weightLabel}
            microchip={pet.microchip}
            onBack={goBack}
            rightActions={[
              {
                id: "edit",
                icon: <SquarePen size={22} color="#fff" strokeWidth={2} />,
                onPress: () =>
                  router.push({
                    pathname: "/tutor/pets/[petId]/edit",
                    params: { petId: petIdParam },
                  }),
                accessibilityLabel: "Editar pet",
              },
              {
                id: "delete",
                icon: <Trash2 size={22} color="#fff" strokeWidth={2} />,
                onPress: handleDeletePet,
                accessibilityLabel: "Excluir pet",
              },
            ]}
          />

        <PetProfileQuickActions petId={petIdParam} variant="tutor" />

          <PetSegmentTabs<TutorSegment>
            activeKey={segment}
            onChange={setSegment}
            items={[
              { key: "overview", label: "Visão Geral" },
              { key: "health", label: "Saúde" },
              { key: "routine", label: "Rotina" },
            ]}
          />

          {segment === "overview" ? (
            <>
              <PetInfoCard
                title="Informações Gerais"
                rows={[
                  { label: "Espécie", value: pet.species },
                  { label: "Raça", value: pet.breed },
                  { label: "Idade", value: pet.ageLabel },
                  {
                    label: "Peso Atual",
                    value: pet.weightLabel.replace(/^Peso:\s*/i, ""),
                  },
                  { label: "Microchip", value: pet.microchip, mono: true },
                ]}
              />
              <PetInfoCard title="Veterinário Responsável">
                <Text style={styles.vetName}>{pet.vetName}</Text>
              </PetInfoCard>
              <Pressable
                style={styles.shareProfileButton}
                onPress={() =>
                  router.push({
                    pathname: "/tutor/pets/[petId]/share-profile",
                    params: { petId: petIdParam },
                  })
                }
                accessibilityRole="button"
                accessibilityLabel="Compartilhar perfil do pet"
              >
                <Share2 size={22} color="#fff" strokeWidth={2} />
                <Text style={styles.shareProfileButtonText}>
                  Compartilhar Perfil
                </Text>
              </Pressable>
            </>
          ) : null}

          {segment === "health" ? (
            <PetInfoCard title="Saúde">
              <Text style={styles.placeholderText}>{pet.healthNote}</Text>
            </PetInfoCard>
          ) : null}

          {segment === "routine" ? (
            <PetInfoCard title="Rotina">
              <Text style={styles.placeholderText}>{pet.routineNote}</Text>
            </PetInfoCard>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#fff" },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 32 },
  vetName: {
    fontFamily: FontFamily.secondary,
    fontSize: 16,
    fontWeight: "600",
    color: "#111",
  },
  shareProfileButton: {
    marginTop: 6,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: Colors.blueMedium,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  shareProfileButtonText: {
    fontFamily: FontFamily.secondary,
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  placeholderText: {
    fontFamily: FontFamily.body,
    fontSize: 14,
    color: "#374151",
    lineHeight: 22,
  },
});
