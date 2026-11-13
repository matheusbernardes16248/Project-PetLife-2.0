import AsyncStorage from "@react-native-async-storage/async-storage";

const TOKEN_KEY = "petlife_token";
const USER_KEY = "petlife_user";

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
  hasSelectedRole?: boolean;
}

export async function saveToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function getToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function saveUser(user: AuthUser): Promise<void> {
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function getUser(): Promise<AuthUser | null> {
  const raw = await AsyncStorage.getItem(USER_KEY);
  if (!raw) {
    return null;
  }
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export async function clearAuth(): Promise<void> {
  await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
}
