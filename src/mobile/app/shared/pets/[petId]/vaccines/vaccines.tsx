import { ThemedText } from "@/components/themed-text";
import React, { useState, useCallback, useContext } from "react";
import NewVaccineButton from "@/components/new-vaccine-button";
import VaccineCard from "@/components/vaccine-card";
import { Ionicons } from "@expo/vector-icons";
import { useRouter, Stack, useLocalSearchParams } from "expo-router";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  Alert,
  ActivityIndicator,
  Platform,
  Text,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { HomeHeader } from "@/components/home-header";
import {
  Colors,
  Spacing,
  Radius,
  Typography,
  FontFamily,
} from "@/constants/theme";
import { ShieldIcon } from "@/components/icons";
import { deleteVaccine, getVaccinesByPet } from "@/lib/VaccineApi";
import { useFocusEffect } from "@react-navigation/native";
import { LinearGradient } from "expo-linear-gradient";
import { UserContext } from "@/contexts/userContext";

export default function VaccinesScreen() {
  const router = useRouter();
  const { petId } = useLocalSearchParams<{ petId: string }>();
  const { user } = useContext(UserContext);
  const [vaccines, setVaccines] = useState<any[]>([]);
  const [petName, setPetName] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      async function loadData() {
        if (!petId) return;
        setLoading(true);

        try {
          const petResponse = await fetch(
            `${process.env.EXPO_PUBLIC_JSON_SERVER_URL}/pets/${petId}`,
          );
          if (petResponse.ok) {
            const petData = await petResponse.json();
            setPetName(petData.nome);
          }

          const data = await getVaccinesByPet(String(petId));

          // Guarda o resultado na gaveta de vacinas
          setVaccines(data || []);
        } catch (error) {
          console.error("Erro ao carregar vacinas:", error);
          Alert.alert("Erro", "Não foi possível carregar as vacinas.");
        } finally {
          setLoading(false);
        }
      }

      loadData();
    }, [petId]),
  );

  const handleDelete = (id: string) => {
    const confirmarExclusao = async () => {
      try {
        await deleteVaccine(id);
        setVaccines((prev) => prev.filter((item) => item.id !== id));

        if (Platform.OS === "web") {
          window.alert("Vacina excluída com sucesso.");
        } else {
          Alert.alert("Sucesso", "Vacina excluída com sucesso.");
        }
      } catch (error) {
        console.error("Erro ao excluir vacina:", error);
        if (Platform.OS === "web") {
          window.alert("Não foi possível excluir a vacina.");
        } else {
          Alert.alert("Erro", "Não foi possível excluir a vacina.");
        }
      }
    };

    // Confirmação de exclusão
    if (Platform.OS === "web") {
      const confirmou = window.confirm(
        "Deseja realmente excluir este registro de vacina?",
      );
      if (confirmou) {
        confirmarExclusao();
      }
    } else {
      Alert.alert(
        "Excluir Vacina",
        "Deseja realmente excluir este registro de vacina?",
        [
          { text: "Cancelar", style: "cancel" },
          { text: "Excluir", style: "destructive", onPress: confirmarExclusao },
        ],
      );
    }
  };

  return (
    <>
      <Stack.Screen options={{ headerShown: false }} />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.homeHeaderWrapper}>
          <HomeHeader />
        </View>

        <View style={styles.containerPrincipal}>
          <LinearGradient
            colors={[Colors.orangeMedium, Colors.pinkMedium, Colors.blueMedium]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.cabecalhoAzul]}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Pressable onPress={() => router.back()} hitSlop={12}>
                <Ionicons name="arrow-back" size={20} color="white" />
              </Pressable>

              <NewVaccineButton petId={petId || ""} petName={petName} />
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 10,
                gap: 10,
              }}
            >
              <ShieldIcon size={28} color="#FFFFFF" />

              <Text style={styles.title}>Vacinas</Text>
            </View>

            <ThemedText
              style={{
                color: "#FFFFFF",
                fontSize: 16,
                marginTop: 5,
                marginLeft: 38,
              }}
            >
              {petName ? petName : "Carregando..."}
            </ThemedText>
          </LinearGradient>

          <ScrollView style={{ padding: 20 }}>
            {loading ? (
              <ActivityIndicator
                size="large"
                color="#4A8AE6"
                style={{ marginTop: 40 }}
              />
            ) : vaccines.length === 0 ? (
              <ThemedText
                style={{ textAlign: "center", color: "#A0AEC0", marginTop: 40 }}
              >
                Nenhuma vacina registrada ainda.
              </ThemedText>
            ) : (
              vaccines.map((item) => (
                <VaccineCard
                  key={item.id}
                  data={item}
                  currentUserId={user?.id || ""}
                  currentUserProfile={user?.perfil || ""}
                  onView={() => {
                    console.log("Clicou no botão VER da vacina", item.id);
                  }}
                  onDelete={() => handleDelete(item.id)}
                  onEdit={() => {
                    router.push({
                      pathname: "/shared/pets/[petId]/vaccines/add-vaccines",
                      params: {
                        petId: petId,
                        petName: petName,
                        vaccineId: item.id,
                        initialData: JSON.stringify(item),
                      },
                    });
                  }}
                />
              ))
            )}
          </ScrollView>
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  containerPrincipal: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  homeHeaderWrapper: {
    marginHorizontal: Spacing.lg,
  },
  title: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.xxl,
    color: Colors.white,
  },
  cabecalhoAzul: {
    padding: 10,
  },
  whiteHeader: {
    backgroundColor: Colors.white,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.xl,
    paddingBottom: Spacing.xl,
    paddingTop: Spacing.xl,
  },
  logoRow: { flexDirection: "row", alignItems: "center", gap: Spacing.sm },
  logoCircle: {
    width: 44,
    height: 44,
    borderRadius: Radius.pill,
    backgroundColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  logoTextRow: { flexDirection: "row", alignItems: "baseline" },
  logoPet: {
    fontSize: Typography.xxl - 2,
    fontWeight: "700",
    color: Colors.orangeMedium,
  },
  logoLife: {
    fontSize: Typography.xxl - 2,
    fontWeight: "700",
    color: Colors.pinkMedium,
  },
  bellWrap: { position: "relative", padding: Spacing.xs },
  badge: {
    position: "absolute",
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    borderRadius: Radius.pill,
    backgroundColor: Colors.pinkMedium,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: Spacing.xs,
  },
  badgeText: { color: Colors.white, fontSize: 11, fontWeight: "700" },
});
