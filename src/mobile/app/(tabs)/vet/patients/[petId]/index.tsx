import { HomeHeader } from '@/components/home-header';
import { PetInfoCard } from '@/components/pet-profile/pet-info-card';
import { PetNotFoundView } from '@/components/pet-profile/pet-not-found-view';
import { PetProfileQuickActions } from '@/components/pet-profile/pet-profile-quick-actions';
import { PetProfileHero } from '@/components/pet-profile/pet-profile-hero';
import { PetSegmentTabs } from '@/components/pet-profile/pet-segment-tabs';
import { LoadingFullscreen } from '@/components/state/loading-fullscreen';
import { Colors } from '@/constants/theme';
import { UserContext } from '@/contexts/userContext';
import { type PetProfile } from '@/data/pets';
import {
  fetchPetProfileDetailForVet,
} from '@/lib/tutorHomeData';
import { useFocusEffect } from '@react-navigation/native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useCallback, useContext, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type VetSegment = "overview" | "history";

type VaccineRow = {
  name: string;
  date: string;
  nextDose?: string;
};

export default function VetPetProfileScreen() {
  const router = useRouter();
  const goToVetHome = () => router.replace("/vet");
  const { user } = useContext(UserContext);
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const resolvedPetId = Array.isArray(petId) ? petId[0] : petId;

  const [pet, setPet] = useState<PetProfile | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [segment, setSegment] = useState<VetSegment>("overview");

  const load = useCallback(async () => {
    if (!resolvedPetId) {
      setPet(undefined);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      if (user?.id) {
        const remote = await fetchPetProfileDetailForVet(
          resolvedPetId,
          user.id,
        );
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

  if (loading) {
    return (
      <LoadingFullscreen
        color={Colors.blueMedium}
        background="#eef2f7"
      />
    );
  }

  if (!pet) {
    return (
      <PetNotFoundView onBack={goToVetHome} background="#eef2f7" />
    );
  }

  const petIdParam = String(pet.id);
  const headerAlerts =
    pet.vaccineReminderCount != null && pet.vaccineReminderCount > 0
      ? pet.vaccineReminderCount
      : 0;

  const staticVaccineRows: VaccineRow[] =
    pet.id === "1"
      ? [
          { name: "V10", date: "2025-01-15" },
          { name: "Antirrábica", date: "2025-02-10" },
        ]
      : [{ name: "V4", date: "2025-03-01" }];

  const vaccineRows: VaccineRow[] =
    pet.vaccineList != null ? [...pet.vaccineList] : staticVaccineRows;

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
            onBack={goToVetHome}
          />

          <PetProfileQuickActions petId={petIdParam} variant="vet" />

          <PetSegmentTabs<VetSegment>
            activeKey={segment}
            onChange={setSegment}
            items={[
              { key: "overview", label: "Visão Geral" },
              { key: "history", label: "Histórico" },
            ]}
          />

          {segment === "overview" ? (
            <>
              <PetInfoCard
                title="Informações do Paciente"
                rows={[
                  { label: "Espécie:", value: pet.species },
                  { label: "Raça:", value: pet.breed },
                  { label: "Idade:", value: pet.ageLabel },
                  {
                    label: "Peso:",
                    value: pet.weightLabel.replace(/^Peso:\s*/i, ""),
                  },
                  { label: "Microchip:", value: pet.microchip, mono: true },
                ]}
              />
              <PetInfoCard title="Vacinas">
                <View style={styles.counterBadge}>
                  <Text style={styles.counterBadgeText}>
                    {pet.vaccineCount}
                  </Text>
                </View>
                {vaccineRows.map((vaccine, idx) => (
                  <View
                    key={`${vaccine.name}-${vaccine.date}-${idx}`}
                    style={styles.vaccineRow}
                  >
                    <View>
                      <Text style={styles.vaccineName}>{vaccine.name}</Text>
                      <Text style={styles.vaccineDate}>
                        {vaccine.nextDose != null
                          ? `Aplicação: ${vaccine.date}`
                          : vaccine.date}
                      </Text>
                      {vaccine.nextDose != null ? (
                        <Text style={styles.vaccineNext}>
                          Próxima dose: {vaccine.nextDose}
                        </Text>
                      ) : null}
                    </View>
                    {vaccine.nextDose != null ? (
                      <View style={styles.nextDoseTag}>
                        <Text style={styles.nextDoseTagText}>Próxima dose</Text>
                      </View>
                    ) : null}
                  </View>
                ))}
              </PetInfoCard>
              <PetInfoCard title="Medicamentos Ativos">
                <View style={[styles.counterBadge, styles.counterBadgePink]}>
                  <Text
                    style={[
                      styles.counterBadgeText,
                      styles.counterBadgeTextPink,
                    ]}
                  >
                    {pet.medicineCount}
                  </Text>
                </View>
                <Text style={styles.placeholderText}>
                  {pet.medicineCount > 0
                    ? pet.medicationLine
                    : "Nenhum medicamento ativo"}
                </Text>
              </PetInfoCard>
            </>
          ) : (
            <PetInfoCard title="Histórico Clínico">
              <Text style={styles.placeholderText}>{pet.healthNote}</Text>
            </PetInfoCard>
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#eef2f7" },
  scroll: { flex: 1 },
  scrollContent: { paddingHorizontal: 20, paddingBottom: 32 },
  placeholderText: { fontSize: 14, color: '#374151', lineHeight: 22 },
  counterBadge: {
    position: "absolute",
    right: 14,
    top: 14,
    minWidth: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(81, 162, 255, 0.18)",
  },
  counterBadgePink: {
    backgroundColor: "rgba(236, 72, 153, 0.16)",
  },
  counterBadgeText: {
    color: Colors.blueMedium,
    fontSize: 16,
    fontWeight: "700",
  },
  counterBadgeTextPink: {
    color: Colors.pinkMedium,
  },
  vaccineRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: "#f3f4f6",
  },
  vaccineName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#111827",
  },
  vaccineDate: {
    fontSize: 11,
    color: "#6b7280",
  },
  vaccineNext: {
    fontSize: 11,
    color: "#374151",
    marginTop: 2,
    fontWeight: "600",
  },
  nextDoseTag: {
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
    backgroundColor: "#fafafa",
  },
  nextDoseTagText: {
    fontSize: 12,
    color: "#111827",
    fontWeight: "500",
  },
});
