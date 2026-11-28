import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "petlife_token";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  crmv?: string | null;
  telefone?: string | null;
  cpf?: string | null;
  endereço?: string | null;
  imagem?: string | null;
  crmv_documento?: string | null;
  hasSelectedRole?: boolean;
}

export async function saveToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function clearAuth(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
}
