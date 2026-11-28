import { useState } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Feather } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as WebBrowser from "expo-web-browser";
import { Colors, IconSize, Radius, Spacing, Typography } from "@/constants/theme";

type CrmvDocumentButtonProps = {
  documentUrl?: string | null;
};

export function CrmvDocumentButton({
  documentUrl,
}: CrmvDocumentButtonProps) {
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);

  if (!documentUrl) return null;

  const openDocument = async () => {
    if (/\.(jpe?g|png|webp|gif)(?:[?#]|$)/i.test(documentUrl)) {
      setIsPreviewVisible(true);
      return;
    }

    try {
      await WebBrowser.openBrowserAsync(documentUrl);
    } catch (error) {
      console.error("Não foi possível abrir o comprovante CRMV.", error);
      Alert.alert("Erro", "Não foi possível abrir o comprovante CRMV.");
    }
  };

  return (
    <>
      <TouchableOpacity
        style={styles.button}
        onPress={() => void openDocument()}
        accessibilityRole="button"
        accessibilityLabel="Visualizar comprovante CRMV"
      >
        <Feather name="file-text" size={IconSize.md} color={Colors.info} />
        <Text style={styles.buttonText}>Visualizar comprovante CRMV</Text>
        <Feather
          name="external-link"
          size={IconSize.sm}
          color={Colors.info}
        />
      </TouchableOpacity>
      <Modal
        visible={isPreviewVisible}
        animationType="fade"
        onRequestClose={() => setIsPreviewVisible(false)}
      >
        <View style={styles.preview}>
          <TouchableOpacity
            style={styles.closeButton}
            onPress={() => setIsPreviewVisible(false)}
            accessibilityRole="button"
            accessibilityLabel="Fechar visualização do comprovante CRMV"
          >
            <Feather name="x" size={IconSize.lg} color={Colors.white} />
          </TouchableOpacity>
          <Image
            source={{ uri: documentUrl }}
            style={styles.previewImage}
            contentFit="contain"
          />
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.sm,
  },
  buttonText: {
    flex: 1,
    color: Colors.info,
    fontSize: Typography.sm,
    fontWeight: "600",
  },
  preview: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#111827",
  },
  closeButton: {
    position: "absolute",
    top: Spacing.xl,
    right: Spacing.xl,
    zIndex: 1,
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: Radius.pill,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
});
