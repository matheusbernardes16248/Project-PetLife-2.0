import React, { useMemo, useState, useCallback, useContext } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  ImageSourcePropType,
  Image,
  Alert,
  Modal,
} from 'react-native';
import { Search } from '@/lib/lucide';
import { HomeHeader } from '@/components/home-header';
import { SafeAreaView } from 'react-native-safe-area-context';
import { VetCard } from '@/components/cards/VetCard';
import { Button } from '@/components/ui/button';
import { Colors, Radius, Spacing, Typography } from '@/constants/theme';
import { FontFamily } from '@/constants/theme'
import { useFocusEffect } from '@react-navigation/native';
import { UserContext } from '@/contexts/userContext';
import {
  createSharing,
  deleteSharing,
  getPetsByTutor,
  getSharingByPetAndVet,
  getSharingsByTutor,
  getVeterinarians,
  type PetRecord,
  type SharingRecord,
} from "@/lib/sharingApi";
import { NotificationsContext } from "@/contexts/notificationsContext";
import { LinearGradient } from 'expo-linear-gradient';

type Veterinarian = {
  id: string;
  name: string;
  clinic: string;
  photo?: ImageSourcePropType;
  hasAccess: boolean;
  sharedPetsCount: number;
  crmv?: string;
  email?: string;
  phone?: string;
};

export default function SearchScreen() {
  const { user } = useContext(UserContext);
  const { setNotifications } = useContext(NotificationsContext);

  const [searchQuery, setSearchQuery] = useState("");
  const [veterinarians, setVeterinarians] = useState<Veterinarian[]>([]);
  const [pets, setPets] = useState<PetRecord[]>([]);
  const [sharings, setSharings] = useState<SharingRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedVet, setSelectedVet] = useState<Veterinarian | null>(null);
  const [petModalVisible, setPetModalVisible] = useState(false);
  const [selectedVetDetails, setSelectedVetDetails] = useState<Veterinarian | null>(null);
  const [busyPetId, setBusyPetId] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (!user?.id) return;

    try {
      const [vetsData, petsData, sharingsData] = await Promise.all([
        getVeterinarians(),
        getPetsByTutor(String(user.id)),
        getSharingsByTutor(String(user.id)),
      ]);

      setPets(petsData);
      setSharings(sharingsData);

       const mapped = (Array.isArray(vetsData) ? vetsData : [])
      .map((vet) => {

    const sharingsWithVet = (Array.isArray(sharingsData) ? sharingsData : []).filter(
            (sharing) => String(sharing.veterinario_id) === String(vet.id),
          );

          const crmv = vet.crmv ? String(vet.crmv) : undefined;

          return {
            id: String(vet.id),
            name: String(vet.nome ?? vet.name ?? 'Veterinário'),
            clinic: crmv ? `CRMV: ${crmv}` : 'CRMV não informado',
            hasAccess: sharingsWithVet.length > 0,
            sharedPetsCount: sharingsWithVet.length,
            crmv,
            email: vet.email ? String(vet.email) : undefined,
            phone: vet.telefone ? String(vet.telefone) : undefined,
          };
        })

    setVeterinarians(mapped);

  } catch (error) {
    console.error('Erro ao carregar veterinários:', error);
    Alert.alert('Erro', 'Não foi possível carregar os veterinários.');
  }  finally {
      setLoading(false);
    }
  }, [user?.id]);

  useFocusEffect(
    useCallback(() => {
      void loadData();
    }, [loadData]),
  );

  const filteredVets = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    if (!query) return veterinarians;

    return veterinarians.filter(
      (vet) =>
        vet.name.toLowerCase().includes(query) ||
        vet.crmv?.toLowerCase().includes(query) ||
        vet.email?.toLowerCase().includes(query)
    );
  }, [searchQuery, veterinarians]);

  const openPetSelectionModal = (vet: Veterinarian) => {
    setSelectedVet(vet);
    setPetModalVisible(true);
  };

  const closePetSelectionModal = () => {
    setSelectedVet(null);
    setPetModalVisible(false);
    setBusyPetId(null);
  };

  const handleSelectPetForSharing = async (pet: PetRecord) => {
    if (!selectedVet || !user?.id) return;

    try {
      setBusyPetId(String(pet.id));

      const existingSharing = await getSharingByPetAndVet(
        String(pet.id),
        String(selectedVet.id),
      );

      if (existingSharing) {
        await deleteSharing(
          String(existingSharing.id),
          selectedVet.name,
          selectedVet.id,
          pet.nome,
          user.id,
        ).then(() => {
          setNotifications((prev) => prev + 1);
        });

        Alert.alert(
          "Sucesso",
          `Compartilhamento de ${pet.nome} com ${selectedVet.name} foi revogado.`,
        );
      } else {
        await createSharing({
          vet_name: selectedVet.name,
          pet_name: pet.nome,
          pet_id: String(pet.id),
          tutor_id: String(user.id),
          veterinario_id: String(selectedVet.id),
        }).then(() => {
          setNotifications((prev) => prev + 1);
        });

        Alert.alert(
          "Sucesso",
          `Perfil de ${pet.nome} compartilhado com ${selectedVet.name}.`,
        );
      }

      await loadData();
      closePetSelectionModal();
    } catch (error) {
      console.error("Erro ao alterar compartilhamento do pet:", error);
      Alert.alert("Erro", "Não foi possível alterar o compartilhamento.");
    } finally {
      setBusyPetId(null);
    }
  };

  const getPetSharingState = (petId: string, vetId: string) => {
    return sharings.find(
      (sharing) =>
        String(sharing.pet_id) === String(petId) &&
        String(sharing.veterinario_id) === String(vetId),
    );
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.homeHeaderWrapper}>
          <HomeHeader />
        </View>

        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Buscar Veterinários</Text>
            <Text style={styles.subtitle}>
              Encontre veterinários próximos e compartilhe o perfil dos seus
              pets
            </Text>
          </View>

          <View style={styles.searchWrapper}>
            <Search size={20} color="#9CA3AF" style={styles.searchIcon} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Buscar por nome, CRMV ou e-mail..."
              placeholderTextColor="#9CA3AF"
              style={styles.searchInput}
            />
          </View>

          <View>
            <Text style={styles.resultsTitle}>
              {filteredVets.length} veterinários encontrados
            </Text>
            {loading && <Text>...</Text>}
            {filteredVets.length > 0 ? (
              <View>
                {filteredVets.map((vet) => (
                  <VetCard
                    key={vet.id}
                    name={vet.name}
                    clinic={vet.clinic}
                    avatar={vet.photo ?? require('../../assets/images/profile-photo.jpg')}
                    hasAccess={vet.hasAccess}
                    statusText={vet.hasAccess ? 'Ativo' : 'Selecionar pet'}
                    permissionText={`${vet.sharedPetsCount} pet${vet.sharedPetsCount === 1 ? '' : 's'} compartilhado${vet.sharedPetsCount === 1 ? '' : 's'}`}
                    actionText="Gerenciar pets"
                    onCardPress={() => setSelectedVetDetails(vet)}
                    onActionPress={() => openPetSelectionModal(vet)}
                  />
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <Search size={56} color="#D1D5DB" />
                <Text style={styles.emptyTitle}>
                  Nenhum veterinário encontrado
                </Text>
                <Text style={styles.emptySubtitle}>
                  Tente buscar com outros termos
                </Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
<Modal
  visible={!!selectedVetDetails}
  transparent
  animationType="fade"
  onRequestClose={() => setSelectedVetDetails(null)}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalCard}>
      {selectedVetDetails && (
        <>
          <View style={styles.vetDetailsHeader}>
            <Image
              source={selectedVetDetails.photo ?? require('../../assets/images/profile-photo.jpg')}
              style={styles.vetDetailsAvatar}
            />

            <View style={styles.vetDetailsHeaderText}>
              <Text style={styles.vetDetailsName}>
                {selectedVetDetails.name}
              </Text>

              <Text style={styles.vetDetailsCrmv}>
                {selectedVetDetails.crmv
                  ? `CRMV: ${selectedVetDetails.crmv}`
                  : 'CRMV não informado'}
              </Text>
            </View>
          </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>Status</Text>
            <Text style={styles.detailValue}>
              {selectedVetDetails.hasAccess
                ? `${selectedVetDetails.sharedPetsCount} pet${selectedVetDetails.sharedPetsCount === 1 ? '' : 's'} compartilhado${selectedVetDetails.sharedPetsCount === 1 ? '' : 's'}`
                : 'Nenhum pet compartilhado'}
            </Text>
          </View>

            <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>E-mail</Text>
            <Text style={styles.detailValue}>
              {selectedVetDetails.email ?? 'E-mail não informado'}
            </Text>
            </View>

          <View style={styles.detailSection}>
            <Text style={styles.detailLabel}>Telefone</Text>
            <Text style={styles.detailValue}>
              {selectedVetDetails.phone ?? 'Telefone não informado'}
            </Text>
          </View>

          <View style={styles.modalFooter}>
            <Button
              title="Fechar"
              onPress={() => setSelectedVetDetails(null)}
              variant="outline"
              size="sm"
            />

            <Button
              title="Gerenciar pets"
              onPress={() => {
                const vet = selectedVetDetails;
                setSelectedVetDetails(null);
                openPetSelectionModal(vet);
              }}
              variant="info"
              size="sm"
            />
          </View>
        </>
      )}
    </View>
  </View>
</Modal>

      <Modal
        visible={petModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closePetSelectionModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              {selectedVet
                ? `Selecionar pet para ${selectedVet.name}`
                : "Selecionar pet"}
            </Text>

            {pets.length > 0 ? (
              pets.map((pet) => {
                const existingSharing =
                  selectedVet &&
                  getPetSharingState(String(pet.id), String(selectedVet.id));

                const isBusy = busyPetId === String(pet.id);

                return (
                  <View key={String(pet.id)} style={styles.petOption}>
                    <View style={styles.petOptionInfo}>
                      <Text style={styles.petOptionName}>{pet.nome}</Text>
                      <Text style={styles.petOptionStatus}>
                        {existingSharing
                          ? "Já compartilhado"
                          : "Disponível para compartilhar"}
                      </Text>
                    </View>

                    <Button
                      title={
                        isBusy
                          ? "Aguarde..."
                          : existingSharing
                            ? "Revogar"
                            : "Compartilhar"
                      }
                      onPress={() => handleSelectPetForSharing(pet)}
                      variant={existingSharing ? "outline" : "info"}
                      size="sm"
                      fullWidth={false}
                    />
                  </View>
                );
              })
            ) : (
              <Text style={styles.emptyModalText}>
                Você ainda não possui pets cadastrados.
              </Text>
            )}

            <View style={styles.modalFooter}>
              <Button
                title="Fechar"
                onPress={closePetSelectionModal}
                variant="outline"
                size="sm"
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  scrollContent: {
    paddingBottom: Spacing.xxl,
  },
  homeHeaderWrapper: {
    marginHorizontal: Spacing.lg,
  },
  container: {
    paddingTop: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.xxl,
    marginHorizontal: Spacing.xl,
  },
  title: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.xxl,
    color: Colors.light.text,
  },
  subtitle: {
    fontFamily: FontFamily.secondary,
    marginTop: Spacing.xs + 2,
    fontSize: Typography.sm,
    lineHeight: 20,
    color: Colors.textMuted,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
    marginBottom: 14,
  },
  searchWrapper: {
    position: "relative",
    justifyContent: "center",
    marginBottom: Spacing.xxl,
    marginHorizontal: Spacing.xl,
  },
  searchIcon: {
    position: "absolute",
    left: 14,
    zIndex: 1,
  },
  searchInput: {
    fontFamily: FontFamily.secondary,
    height: 52,
    backgroundColor: Colors.white,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.xl,
    paddingLeft: 44,
    paddingRight: 14,
    fontSize: 15,
    color: Colors.light.text,
  },
  resultsTitle: {
    fontFamily: FontFamily.primary,
    marginBottom: Spacing.md,
    marginHorizontal: Spacing.xl,
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    marginHorizontal: Spacing.xl,
  },
  emptyTitle: {
    fontFamily: FontFamily.secondary,
    marginTop: Spacing.md,
    fontSize: 15,
    color: Colors.textMuted,
  },

emptySubtitle: {
  marginTop: Spacing.xs,
  fontSize: 13,
  color: Colors.textLight,
},

vetDetailsHeader: {
  flexDirection: 'row',
  alignItems: 'center',
  marginBottom: Spacing.lg,
},

vetDetailsAvatar: {
  width: 56,
  height: 56,
  borderRadius: Radius.pill,
  marginRight: Spacing.md,
},

vetDetailsHeaderText: {
  flex: 1,
},

vetDetailsName: {
  fontFamily: FontFamily.primary,
  fontSize: Typography.md,
  color: Colors.light.text,
},

vetDetailsCrmv: {
  fontFamily: FontFamily.secondary,
  fontSize: Typography.sm,
  color: Colors.textMuted,
  marginTop: Spacing.xs,
},

detailSection: {
  marginTop: Spacing.md,
},

detailLabel: {
  fontFamily: FontFamily.primary,
  fontSize: Typography.xs + 1,
  color: Colors.textMuted,
},

detailValue: {
  fontFamily: FontFamily.secondary,
  fontSize: Typography.sm,
  color: Colors.light.text,
  marginTop: Spacing.xs,
},

modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.35)',
  justifyContent: 'center',
  padding: Spacing.lg,
},

modalCard: {
  backgroundColor: Colors.white,
  borderRadius: Radius.xl,
  padding: Spacing.xl,
},

modalTitle: {
  fontFamily: FontFamily.primary,
  fontSize: Typography.lg,
  color: Colors.light.text,
  marginBottom: Spacing.lg,
},

petOption: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: Spacing.md,
  paddingVertical: Spacing.md,
  borderBottomWidth: 1,
  borderBottomColor: Colors.border,
},

petOptionInfo: {
  flex: 1,
},
  
petOptionName: {
  fontFamily: FontFamily.primary,
  fontSize: Typography.sm,
  color: Colors.light.text,
},
  
petOptionStatus: {
  fontFamily: FontFamily.secondary,
  fontSize: Typography.xs + 1,
  color: Colors.textMuted,
  marginTop: 2,
},

emptyModalText: {
  fontFamily: FontFamily.secondary,
  fontSize: Typography.sm,
  color: Colors.textMuted,
},

modalFooter: {
  flexDirection: 'column',
  gap: Spacing.md,
  marginTop: Spacing.xl,
},
});
