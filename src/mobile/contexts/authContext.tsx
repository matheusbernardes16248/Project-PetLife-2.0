import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { router } from "expo-router";
import { setUnauthorizedHandler } from "@/lib/api";
import {
  clearAuth,
  saveToken,
  type AuthUser,
} from "@/lib/authStorage";

interface AuthContextType {
  user: AuthUser | null;
  signIn: (token: string, user: AuthUser) => Promise<void>;
  updateUser: (user: AuthUser) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
 
  const signOut = useCallback(async () => {
    setUser(null);
    await clearAuth();
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUser(null);
      void clearAuth();
      router.replace("/login");
    });
    return () => setUnauthorizedHandler(null);
  }, []);

  const signIn = useCallback(async (newToken: string, newUser: AuthUser) => {
    setUser(newUser);
    await saveToken(newToken);
  }, []);

  const updateUser = useCallback(
    (updatedUser: AuthUser) => {
      setUser(updatedUser);
    },
    [],
  );

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      signIn,
      updateUser,
      signOut,
    }),
    [user, signIn, updateUser, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth deve ser usado dentro de <AuthProvider>");
  }
  return ctx;
}
