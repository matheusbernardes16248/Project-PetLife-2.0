import React, { useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { HashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Colors,
  Radius,
  Shadows,
  Spacing,
  Typography,
} from "@/constants/theme";
import { FontFamily } from "@/constants/theme";
import { api } from "@/lib/api";
import type { ShareCodeRecord } from "@/lib/sharingApi";

type ShareCardProps = {
  petId: string;
  petName?: string;
};

export function ShareCard({ petId, petName }: ShareCardProps) {
  const [shareCode, setShareCode] = useState<ShareCodeRecord | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function handleGenerateQrCode() {
    if (generating) return;

    try {
      setGenerating(true);
      setErrorMessage(null);

      const response = await api.post<ShareCodeRecord>(
        "/api/shares/createsharecode",
        {
          pet_id: petId,
        },
      );

      setShareCode(response.data);
      setModalVisible(true);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Erro inesperado ao gerar código.";

      setErrorMessage(message);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <>
      <Card style={styles.card}>
        <View style={styles.content}>
          <HashIcon />

          <Text style={styles.cardTitle}>Código de compartilhamento</Text>

          <Text style={styles.cardDescription}>
            Clique no botão abaixo para gerar o código que dará acesso ao perfil
            {petName ? " de " : " do seu pet"}
            {petName ? (
              <Text style={styles.cardDescriptionEmphasis}> {petName}</Text>
            ) : null}
          </Text>

          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}

          <Button
            title={generating ? "Gerando..." : "Gerar"}
            onPress={handleGenerateQrCode}
            disabled={generating}
            variant="info"
            size="default"
          />

          {generating ? (
            <ActivityIndicator color={Colors.info} style={styles.loading} />
          ) : null}
        </View>
      </Card>

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Compartilhamento gerado</Text>

            <Text style={styles.modalDescription}>
              {/* O veterinário pode escanear o QR Code ou digitar o código abaixo. */}
              O veterinário pode digitar o código abaixo para acessar o perfil do seu pet.
            </Text>

            {shareCode ? (
              <>
                {/* <View style={styles.qrCodeBox}>
                  <QRCode value={shareCode.code} size={220} />
                </View> */}

                <Text style={styles.codeLabel}>Código digitável</Text>

                <Text style={styles.codeText}>{shareCode.code}</Text>

                <Text style={styles.expirationText}>
                  Expira em:{" "}
                  {new Date(shareCode.expiresAt).toLocaleString("pt-BR")}
                </Text>
              </>
            ) : null}

            <Pressable
              style={styles.closeButton}
              onPress={() => setModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>Fechar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.lg,
    borderRadius: Radius.xl,
    ...Shadows.md,
  },
  content: {
    padding: Spacing.xl,
    alignItems: "center",
  },
  cardTitle: {
    fontFamily: FontFamily.primary,
    marginTop: Spacing.md - 2,
    fontSize: Typography.lg,
    color: Colors.light.text,
  },
  cardDescription: {
    fontFamily: FontFamily.secondary,
    marginTop: Spacing.lg - 2,
    fontSize: Typography.sm + 1,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: Spacing.sm - 2,
    marginBottom: Spacing.lg,
  },
  cardDescriptionEmphasis: {
    fontFamily: FontFamily.primary,
    color: Colors.light.text,
  },
  errorText: {
    fontFamily: FontFamily.secondary,
    color: Colors.danger,
    fontSize: Typography.sm,
    textAlign: "center",
    marginBottom: Spacing.md,
  },
  loading: {
    marginTop: Spacing.md,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.black,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
  },
  modalContent: {
    width: "100%",
    backgroundColor: Colors.white,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: "center",
  },
  modalTitle: {
    fontFamily: FontFamily.primary,
    fontSize: Typography.lg,
    color: Colors.light.text,
    textAlign: "center",
  },
  modalDescription: {
    fontFamily: FontFamily.secondary,
    marginTop: Spacing.sm,
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: "center",
    lineHeight: 20,
  },
  qrCodeBox: {
    marginTop: Spacing.xl,
    padding: Spacing.md,
    borderRadius: Radius.lg,
    backgroundColor: Colors.white,
  },
  codeLabel: {
    fontFamily: FontFamily.secondary,
    marginTop: Spacing.lg,
    fontSize: Typography.sm,
    color: Colors.textMuted,
  },
  codeText: {
    fontFamily: FontFamily.primary,
    marginTop: Spacing.xs,
    fontSize: Typography.xl + 8,
    color: Colors.info,
    letterSpacing: 2,
  },
  expirationText: {
    fontFamily: FontFamily.secondary,
    marginTop: Spacing.md,
    fontSize: Typography.sm,
    color: Colors.textMuted,
    textAlign: "center",
  },
  closeButton: {
    marginTop: Spacing.xl,
    backgroundColor: Colors.info,
    borderRadius: Radius.sm,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    alignItems: "center",
    justifyContent: "center",
    width: "100%",
  },
  closeButtonText: {
    fontFamily: FontFamily.primary,
    color: Colors.white,
    fontSize: Typography.md,
  },
});
