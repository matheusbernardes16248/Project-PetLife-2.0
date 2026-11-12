import { Platform } from "react-native";

const DEFAULT_PORT = 3000;

/**
 * Base URL do json-server conforme a plataforma.
 * - `EXPO_PUBLIC_JSON_SERVER_URL`: override (ex.: `http://192.168.1.10:3000` em dispositivo físico).
 * - Android emulador: `10.0.2.2` aponta para o host.
 * - Web e iOS simulator: `localhost`.
 */
export function getJsonServerBaseUrl(): string {
  const fromEnv = process.env.EXPO_PUBLIC_JSON_SERVER_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, "");
  }
  if (Platform.OS === "android") {
    return `http://10.0.2.2:${DEFAULT_PORT}`;
  }
  return `http://localhost:${DEFAULT_PORT}`;
}
