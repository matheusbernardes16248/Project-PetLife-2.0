import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosResponse,
  type InternalAxiosRequestConfig,
} from "axios";
import { Platform } from "react-native";
import Constants from "expo-constants";
import { clearAuth, getToken, type AuthUser } from "./authStorage";
import { mergeProfileUser } from "./userRole";

const DEFAULT_PORT = 5210;

function lanHostFromUri(uri: string | null | undefined): string | null {
  const host = uri?.split(":")[0]?.trim();
  if (!host || host === "localhost" || host === "127.0.0.1") {
    return null;
  }
  return host;
}

function getExpoLanHost(): string | null {
  return (
    lanHostFromUri(Constants.expoConfig?.hostUri) ??
    lanHostFromUri(Constants.expoGoConfig?.debuggerHost)
  );
}

export function getApiBaseUrl(): string {
  if (Platform.OS === "web") {
    return `http://localhost:${DEFAULT_PORT}`;
  }

  // Expo Go no celular: usa o mesmo host LAN do Metro, mesmo se o .env
  // ainda apontar para um IP antigo.
  const lanHost = getExpoLanHost();
  if (lanHost) {
    return `http://${lanHost}:${DEFAULT_PORT}`;
  }

  const fromEnv = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (fromEnv) {
    return fromEnv.replace(/\/$/, "");
  }

  if (Platform.OS === "android") {
    return `http://10.0.2.2:${DEFAULT_PORT}`;
  }
  return `http://localhost:${DEFAULT_PORT}`;
}

let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

export const api: AxiosInstance = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

function isFormDataBody(data: unknown): boolean {
  return typeof FormData !== "undefined" && data instanceof FormData;
}

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (isFormDataBody(config.data)) {
      // Sem boundary, o axios trata FormData como JSON e o ASP.NET não lê [FromForm].
      if (typeof config.headers.delete === "function") {
        config.headers.delete("Content-Type");
      } else {
        delete config.headers["Content-Type"];
      }
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const responseBody = error.response?.data;
    const responseMessage =
      typeof responseBody === "object" && responseBody !== null
        ? (responseBody as Record<string, unknown>).message ??
          (responseBody as Record<string, unknown>).Message
        : undefined;
    const isIncorrectCurrentPassword =
      error.config?.url?.endsWith("/api/users/changepassword") &&
      responseMessage === "Senha atual incorreta.";

    if (error.response?.status === 401 && !isIncorrectCurrentPassword) {
      await clearAuth();
      onUnauthorized?.();
    }
    return Promise.reject(error);
  },
);

export function readAccessToken(
  headers: AxiosResponse["headers"],
): string | undefined {
  const value = headers["x-access-token"];
  if (Array.isArray(value)) {
    const first = value[0];
    return typeof first === "string" && first.trim() ? first.trim() : undefined;
  }
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export async function persistUserFromResponse(
  current: AuthUser,
  response: AxiosResponse<AuthUser>,
  updateUser: (user: AuthUser) => void,
  signIn: (token: string, user: AuthUser) => Promise<void>,
): Promise<AuthUser> {
  const merged = mergeProfileUser(current, response.data);
  const token = readAccessToken(response.headers);
  if (token) {
    await signIn(token, merged);
  } else {
    updateUser(merged);
  }
  return merged;
}

export default api;
