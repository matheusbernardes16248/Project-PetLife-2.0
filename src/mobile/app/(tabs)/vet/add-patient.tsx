import React, { useContext, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { InfoIcon, ArrowLeftButton } from "@/components/icons";
import { HomeHeader } from "@/components/home-header";
import {
  Colors,
  Radius,
  Shadows,
  Spacing,
  Typography,
} from "@/constants/theme";
import { FontFamily } from "@/constants/theme";
import { UserContext } from "@/contexts/userContext";
import { redeemShareCode } from "@/lib/sharingApi";
import { AddPatientCard } from "@/components/cards/AddPatientCard";
import { NotificationsContext } from "@/contexts/notificationsContext";

export default function VetAddPatientScreen() {
  const router = useRouter();
  const { user } = useContext(UserContext);
  const { setNotifications } = useContext(NotificationsContext);
  const [permission, requestPermission] = useCameraPermissions();

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [scannerVisible, setScannerVisible] = useState(false);
  const [scanned, setScanned] = useState(false);

  async function handleRedeem(rawCode?: string) {
    const codeToRedeem = (rawCode ?? code).trim().toUpperCase();

    if (!user?.id) {
      Alert.alert("Erro", "Veterinário não identificado.");
      return;
    }

    if (!codeToRedeem) {
      Alert.alert("Código obrigatório", "Digite ou escaneie um código.");
      return;
    }

    try {
      setLoading(true);

      const result = await redeemShareCode({
        code: codeToRedeem,
        veterinario_id: String(user.id),
        vet_name: user.name,
      });

      if (result.status === "already_shared") {
        Alert.alert(
          "Perfil já vinculado",
          "Esse pet já estava compartilhado com você.",
        );
      } else {
        setNotifications((prev) => prev + 1);
        Alert.alert(
          "Perfil vinculado",
          "O perfil do pet foi vinculado ao seu acesso com sucesso.",
        );
      }

      setCode("");
      setScannerVisible(false);
      setScanned(false);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Não foi possível validar o código.";

      Alert.alert("Erro", message);
      setScanned(false);
    } finally {
      setLoading(false);
    }
  }

  async function handleOpenScanner() {
    if (!permission?.granted) {
      const result = await requestPermission();

      if (!result.granted) {
        Alert.alert(
          "Permissão necessária",
          "Você precisa permitir o uso da câmera para ler o QR Code.",
        );
        return;
      }
    }

    setScanned(false);
    setScannerVisible(true);
  }

  function handleCloseScanner() {
    setScannerVisible(false);
    setScanned(false);
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top"]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.homeHeaderWrapper}>
          <HomeHeader />
        </View>

        <View style={styles.header}>
          <View style={styles.backButtonWrap}>
            <ArrowLeftButton onPress={() => router.replace("/vet")} />
          </View>

          <View style={styles.headerTitles}>
            <Text style={styles.headerTitle}>Adicionar paciente</Text>
            <Text style={styles.headerSubtitle}>
              Digite ou leia o código QR gerado pelo tutor.
            </Text>
          </View>
        </View>

        <AddPatientCard
          code={code}
          loading={loading}
          onChangeCode={setCode}
          onValidateCode={() => handleRedeem()}
          onOpenScanner={handleOpenScanner}
        />

        <View style={styles.warningBox}>
          <InfoIcon />

          <Text style={styles.warningText}>
            O código é temporário e só pode ser usado se ainda estiver ativo.
            Peça ao tutor para gerar um novo código caso ele tenha expirado.
          </Text>
        </View>

        {scannerVisible ? (
          <View style={styles.scannerCard}>
            <Text style={styles.sectionTitle}>Leitura do QR Code</Text>

            <Text style={styles.scannerDescription}>
              Aponte a câmera para o QR Code exibido no perfil do tutor.
            </Text>

            <View style={styles.cameraWrapper}>
              <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{
                  barcodeTypes: ["qr"],
                }}
                onBarcodeScanned={
                  scanned
                    ? undefined
                    : ({ data }) => {
                        setScanned(true);
                        setCode(data);
                        void handleRedeem(data);
                      }
                }
              />
            </View>

            <Text style={styles.scannerHint}>
              A validação será feita automaticamente após a leitura.
            </Text>

            <Pressable style={styles.cancelButton} onPress={handleCloseScanner}>
              <Text style={styles.cancelButtonText}>Cancelar leitura</Text>
            </Pressable>
          </View>
        ) : null}
      </ScrollView>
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
    backgroundColor: Colors.info,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.lg,
    paddingBottom: 28,
    flexDirection: "row",
    alignItems: "center",
  },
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
    lineHeight: 20,
  },
  warningBox: {
    marginTop: Spacing.md,
    marginHorizontal: Spacing.lg,
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#F5D0A9",
    borderRadius: Radius.lg,
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: Spacing.sm,
  },
  warningText: {
    flex: 1,
    color: "#B45309",
    fontSize: Typography.sm,
    lineHeight: 20,
    fontFamily: FontFamily.secondary,
  },
  scannerCard: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    borderRadius: Radius.xl,
    backgroundColor: Colors.white,
    padding: Spacing.lg,
    ...Shadows.md,
  },
  sectionTitle: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.md,
    color: Colors.light.text,
    textAlign: "center",
  },
  scannerDescription: {
    fontFamily: FontFamily.secondary,
    marginTop: Spacing.sm,
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
  },
  cameraWrapper: {
    height: 320,
    marginTop: Spacing.lg,
    borderRadius: Radius.xl,
    overflow: "hidden",
    backgroundColor: "#111827",
  },
  camera: {
    flex: 1,
  },
  scannerHint: {
    fontFamily: FontFamily.secondary,
    marginTop: Spacing.md,
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
  },
  cancelButton: {
    height: 48,
    marginTop: Spacing.md,
    borderRadius: Radius.pill,
    backgroundColor: "#111827",
    alignItems: "center",
    justifyContent: "center",
  },
  cancelButtonText: {
    fontFamily: FontFamily.primary,
    color: Colors.white,
    fontSize: Typography.md,
  },
});
