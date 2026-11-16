import { Platform } from "react-native";
import Constants from "expo-constants";

const DEFAULT_PORT = 3000;

/**
 * Base URL do json-server conforme a plataforma.
 * - `EXPO_PUBLIC_JSON_SERVER_URL`: override (ex.: `http://192.168.1.10:3000` em dispositivo físico).
 * - Expo Go em dispositivo físico: detecta o IP do host via hostUri.
 * - Android emulador: `10.0.2.2` aponta para o host.
 * - Web e iOS simulator: `localhost`.
 */
export function getJsonServerBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_JSON_SERVER_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, "");
  }

  const hostUri = Constants.expoConfig?.hostUri;
  const hostIp = hostUri ? hostUri.split(":")[0] : null;
  if (hostIp && hostIp !== "localhost" && hostIp !== "127.0.0.1") {
    return `http://${hostIp}:${DEFAULT_PORT}`;
  }

  if (Platform.OS === "android") {
    return `http://10.0.2.2:${DEFAULT_PORT}`;
  }
  return `http://localhost:${DEFAULT_PORT}`;
}
