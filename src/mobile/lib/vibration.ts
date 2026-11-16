import { Platform, Vibration } from "react-native";
import * as Haptics from "expo-haptics";

/**
 * Padrão de vibração para notificações no Android:
 * [espera inicial (ms), vibração (ms), pausa (ms), vibração (ms)]
 * Gera um duplo pulso clássico característico de notificações móveis.
 */
export const NOTIFICATION_VIBRATION_PATTERN = [0, 350, 150, 350];

// Limita vibrações consecutivas para evitar repetições indesejadas em chamadas simultâneas
let lastVibrationAt = 0;
const DEBOUNCE_DELAY_MS = 1200;

/**
 * Aciona o hardware de vibração do dispositivo ao receber uma notificação.
 * Utiliza o módulo nativo Vibration do React Native e complementa com expo-haptics
 * no iOS para disparar o motor háptico (Taptic Engine).
 */
export function triggerNotificationVibration(): void {
  const now = Date.now();
  if (now - lastVibrationAt < DEBOUNCE_DELAY_MS) {
    return;
  }
  lastVibrationAt = now;

  try {
    if (Platform.OS === "android") {
      Vibration.vibrate(NOTIFICATION_VIBRATION_PATTERN);
    } else if (Platform.OS === "ios") {
      Vibration.vibrate();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {},
      );
    } else {
      // Plataforma web ou outros ambientes com suporte à API do navegador
      Vibration.vibrate(350);
    }
  } catch (error) {
    console.warn("Não foi possível acionar a vibração do dispositivo:", error);
  }
}

/**
 * Cancela qualquer vibração em andamento no dispositivo.
 */
export function cancelNotificationVibration(): void {
  try {
    Vibration.cancel();
  } catch {
    // ignora em ambientes sem suporte
  }
}
