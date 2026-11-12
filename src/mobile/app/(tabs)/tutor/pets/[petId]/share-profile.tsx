import React, { useCallback, useContext, useState } from "react";
import { ArrowLeftButton } from "@/components/icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  Alert,
  ActivityIndicator,
  Modal,
  Image,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { VetCard } from "@/components/cards/VetCard";
import { ShareCard } from "@/components/cards/ShareCard";
import { HomeHeader } from "@/components/home-header";
import { Colors, Radius, Spacing, Typography } from "@/constants/theme";
import { FontFamily } from "@/constants/theme";
import { UserContext } from "@/contexts/userContext";
import { useFocusEffect } from "@react-navigation/native";
import { getPetById } from "@/lib/clinicalHistoryApi";
import {
  createSharing,
  deleteSharing,
  getAddresses,
  getSharingsByPet,
  getVeterinarians,
} from "@/lib/sharingApi";
import { NotificationsContext } from "@/contexts/notificationsContext";

type ShareVetItem = {
  id: string;
  name: string;
  clinic: string;
  hasAccess: boolean;
  sharingId?: string;
  crmv?: string;
  email?: string;
  phone?: string;
};

export default function ShareProfileScreen() {
  const router = useRouter();
  const { petId } = useLocalSearchParams<{ petId?: string }>();
  const { setNotifications } = useContext(NotificationsContext);
  const { user } = useContext(UserContext);

  const petIdRaw = Array.isArray(petId) ? petId[0] : petId;

  const [petName, setPetName] = useState("Pet");
  const [vets, setVets] = useState<ShareVetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVet, setSelectedVet] = useState<ShareVetItem | null>(null);

  const loadData = useCallback(async () => {
    if (!petId) return;

    try {
      setLoading(true);

      const [petData, vetsData, sharingsData, addressesData] =
        await Promise.all([
          getPetById(String(petId)),
          getVeterinarians(),
          getSharingsByPet(String(petId)),
          getAddresses(),
        ]);

      setPetName(petData?.nome ?? "Pet");

      const mapped = (Array.isArray(vetsData) ? vetsData : []).map((vet) => {
        const matchingSharing = (
          Array.isArray(sharingsData) ? sharingsData : []
        ).find((sharing) => String(sharing.veterinario_id) === String(vet.id));

        const vetAddress = (
          Array.isArray(addressesData) ? addressesData : []
        ).find((address) => String(address.usuario_id) === String(vet.id));

        return {
          id: String(vet.id),
          name: String(vet.nome ?? vet.name ?? "Veterinário"),
          clinic:
            vetAddress?.clinica_nome ||
            (vet.crmv ? `CRMV: ${vet.crmv}` : "Clínica não informada"),
          hasAccess: !!matchingSharing,
          sharingId: matchingSharing ? String(matchingSharing.id) : undefined,
          crmv: vet.crmv ? String(vet.crmv) : undefined,
          email: vet.email ? String(vet.email) : undefined,
          phone: vet.telefone ? String(vet.telefone) : undefined,
        };
      });

      setVets(mapped);
    } catch (error) {
      console.error("Erro ao carregar compartilhamentos:", error);
      Alert.alert("Erro", "Não foi possível carregar os compartilhamentos.");
    } finally {
      setLoading(false);
    }
  }, [petId, user?.id]);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData]),
  );

  const handleToggleSharing = async (vet: ShareVetItem) => {
    if (!petId || !user?.id) {
      Alert.alert("Erro", "Usuário ou pet não identificado.");
      return;
    }

    try {
      if (vet.hasAccess && vet.sharingId) {
        await deleteSharing(
          vet.sharingId,
          vet.name,
          vet.id,
          petName,
          user.id,
        ).then(() => setNotifications((prev) => prev + 1));

        setVets((current) =>
          current.map((item) =>
            item.id === vet.id
              ? { ...item, hasAccess: false, sharingId: undefined }
              : item,
          ),
        );

        Alert.alert("Sucesso", "Compartilhamento revogado com sucesso.");
        return;
      }

      const created = await createSharing({
        vet_name: vet.name,
        pet_name: petName,
        pet_id: String(petId),
        tutor_id: String(user.id),
        veterinario_id: String(vet.id),
        origin: "direct",
      }).then((data) => {
        setNotifications((prev) => prev + 1);
        return data;
      });

      setVets((current) =>
        current.map((item) =>
          item.id === vet.id
            ? {
                ...item,
                hasAccess: true,
                sharingId: String(created.id),
              }
            : item,
        ),
      );

      Alert.alert("Sucesso", "Perfil compartilhado com sucesso.");
    } catch (error) {
      console.error("Erro ao alterar compartilhamento:", error);
      Alert.alert("Erro", "Não foi possível alterar o compartilhamento.");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.homeHeaderWrapper}>
          <HomeHeader />
        </View>

        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.backButtonWrap}>
              <ArrowLeftButton onPress={() => router.back()} />
            </View>

            <View style={styles.headerTitles}>
              <Text style={styles.headerTitle}>Compartilhamento</Text>

              {petIdRaw ? (
                <Text style={styles.headerSubtitle}>{petName}</Text>
              ) : null}
            </View>
          </View>
        </View>

        {petIdRaw && user?.id ? (
          <ShareCard
            petId={String(petIdRaw)}
            tutorId={String(user.id)}
            petName={petName}
          />
        ) : null}

        <Text style={styles.sectionTitle}>Veterinários Recomendados</Text>

        {loading ? (
          <ActivityIndicator
            size="large"
            color={Colors.info}
            style={{ marginTop: Spacing.xl }}
          />
        ) : vets.length > 0 ? (
          vets.map((vet) => (
            <VetCard
              key={vet.id}
              name={vet.name}
              clinic={vet.clinic}
              avatar={require("@/assets/images/profile-photo.jpg")}
              hasAccess={vet.hasAccess}
              onActionPress={() => handleToggleSharing(vet)}
              onCardPress={() => setSelectedVet(vet)}
            />
          ))
        ) : (
          <Text style={styles.emptyText}>Nenhum veterinário encontrado.</Text>
        )}
      </ScrollView>
      <Modal
        visible={!!selectedVet}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedVet(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            {selectedVet && (
              <>
                <View style={styles.modalHeader}>
                  <Image
                    source={require("@/assets/images/profile-photo.jpg")}
                    style={styles.modalAvatar}
                  />

                  <View style={styles.modalHeaderText}>
                    <Text style={styles.modalTitle}>{selectedVet.name}</Text>
                    <Text style={styles.modalSubtitle}>
                      {selectedVet.clinic}
                    </Text>
                  </View>
                </View>

                <View style={styles.modalSection}>
                  <Text style={styles.modalLabel}>Status</Text>
                  <Text style={styles.modalValue}>
                    {selectedVet.hasAccess
                      ? "Perfil compartilhado"
                      : "Sem acesso ao perfil"}
                  </Text>
                </View>

                {!!selectedVet.crmv && (
                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>CRMV</Text>
                    <Text style={styles.modalValue}>{selectedVet.crmv}</Text>
                  </View>
                )}

                {!!selectedVet.email && (
                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>E-mail</Text>
                    <Text style={styles.modalValue}>{selectedVet.email}</Text>
                  </View>
                )}

                {!!selectedVet.phone && (
                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Telefone</Text>
                    <Text style={styles.modalValue}>{selectedVet.phone}</Text>
                  </View>
                )}

                <View style={styles.modalActions}>
                  <Pressable
                    style={styles.closeButton}
                    onPress={() => setSelectedVet(null)}
                  >
                    <Text style={styles.closeButtonText}>Fechar</Text>
                  </Pressable>

                  <Pressable
                    style={[
                      styles.shareButton,
                      selectedVet.hasAccess && styles.revokeButton,
                    ]}
                    onPress={() => {
                      void handleToggleSharing(selectedVet);
                      setSelectedVet(null);
                    }}
                  >
                    <Text style={styles.shareButtonText}>
                      {selectedVet.hasAccess
                        ? "Revogar acesso"
                        : "Compartilhar"}
                    </Text>
                  </Pressable>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },
  homeHeaderWrapper: {
    marginHorizontal: Spacing.lg,
  },
  header: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: 28,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.blueDark,
  },
  container: {},

  backButtonWrap: {
    marginRight: Spacing.md,
  },
  headerTitles: {
    flex: 1,
  },
  headerTitle: {
    fontFamily: FontFamily.primary,
    color: Colors.white,
    fontSize: Typography.xl + 2,
  },
  headerSubtitle: {
    fontFamily: FontFamily.secondary,
    marginTop: Spacing.xs,
    color: Colors.white,
    fontSize: Typography.sm + 1,
    opacity: 0.88,
  },
  sectionTitle: {
    fontFamily: FontFamily.primary,
    marginTop: 26,
    marginHorizontal: Spacing.lg,
    fontSize: Typography.md,
    color: Colors.light.text,
  },
  emptyText: {
    marginTop: Spacing.lg,
    marginHorizontal: Spacing.lg,
    fontFamily: FontFamily.secondary,
    color: Colors.textMuted,
    fontSize: Typography.sm,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "center",
    padding: Spacing.xl,
  },
  modalCard: {
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.lg,
  },
  modalAvatar: {
    width: 64,
    height: 64,
    borderRadius: Radius.pill,
    marginRight: Spacing.md,
  },
  modalHeaderText: {
    flex: 1,
  },
  modalTitle: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.lg,
    color: Colors.light.text,
  },
  modalSubtitle: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.textMuted,
    marginTop: Spacing.xs,
  },
  modalSection: {
    marginTop: Spacing.sm,
  },
  modalLabel: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.xs + 1,
    color: Colors.textMuted,
  },
  modalValue: {
    fontFamily: FontFamily.secondary,
    fontSize: Typography.sm,
    color: Colors.light.text,
    marginTop: 2,
  },
  modalActions: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
  closeButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: Radius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  closeButtonText: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.sm,
    color: Colors.light.text,
  },
  shareButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: Radius.sm,
    backgroundColor: Colors.info,
    alignItems: "center",
    justifyContent: "center",
  },
  revokeButton: {
    backgroundColor: Colors.default,
  },
  shareButtonText: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.sm,
    color: Colors.white,
  },
});
