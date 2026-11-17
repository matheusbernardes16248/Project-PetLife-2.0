import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";
import { Platform } from "react-native";
import { clearAuth, getToken } from "./authStorage";

const DEFAULT_PORT = 5210;

export function getApiBaseUrl(): string {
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

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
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

export default api;
