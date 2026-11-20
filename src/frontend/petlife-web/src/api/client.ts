import axios, { type AxiosResponse } from "axios";

// URL base da API do backend. Pode ser sobrescrita pela variável de ambiente
// VITE_API_URL (arquivo .env). Sem .env, usa a API local HTTP (perfil "http"
// do backend, porta 5210), que é como o time roda em desenvolvimento.
export const baseURL = import.meta.env.VITE_API_URL ?? "http://localhost:5210";
// const token = localStorage.getItem("petlife_token");
export const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
    // ...(token && { Authorization: `Bearer ${token}` }),
  },
});

// Interceptor de requisição: anexa o token JWT (quando existir) em toda chamada.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("petlife_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export function applyAccessToken(headers: AxiosResponse["headers"]): void {
  const value = headers["x-access-token"];
  const token = Array.isArray(value) ? value[0] : value;
  if (typeof token === "string" && token.trim()) {
    localStorage.setItem("petlife_token", token.trim());
  }
}

export default api;
